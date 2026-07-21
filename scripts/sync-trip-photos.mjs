import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import {
  access,
  copyFile,
  mkdir,
  open,
  readFile,
  readdir,
  realpath,
  rename,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { basename, dirname, extname, isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

import exifr from "exifr";
import sharp from "sharp";
import ts from "typescript";

const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_ROOT = resolve(PROJECT_ROOT, "assets", "dalat-trip-originals");
const PUBLIC_ROOT = resolve(PROJECT_ROOT, "public");
const OPTIMIZED_ROOT = resolve(
  PROJECT_ROOT,
  "public",
  "images",
  "dalat-trip",
  "optimized",
);
const THUMBNAIL_ROOT = resolve(
  PROJECT_ROOT,
  "public",
  "images",
  "dalat-trip",
  "thumbnails",
);
const MANIFEST_PATH = resolve(
  PROJECT_ROOT,
  "src",
  "data",
  "generated",
  "trip-images.ts",
);
const OVERRIDES_PATH = resolve(
  PROJECT_ROOT,
  "src",
  "data",
  "trip-photo-overrides.ts",
);
const REPORT_PATH = resolve(PROJECT_ROOT, "PHOTO_IMPORT_REPORT.md");
const LOCK_PATH = resolve(PROJECT_ROOT, ".photos-sync.lock");

const MANIFEST_START = "/* TRIP_IMAGE_MANIFEST_START */";
const MANIFEST_END = "/* TRIP_IMAGE_MANIFEST_END */";
const PROCESSOR_VERSION = 1;
const FULL_IMAGE_MAX_EDGE = 1920;
const THUMBNAIL_MAX_EDGE = 640;
const HASH_CONCURRENCY = 3;
const METADATA_CONCURRENCY = 4;
const PROCESS_CONCURRENCY = 3;
const BROWSER_SAFE_PASSTHROUGH_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
]);
const SUPPORTED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".heic",
  ".heif",
]);
const CURRENT_COVERS = [
  "Hero — `/images/hero/imgFirst.jpg`",
  "Chương 01 · Đêm khởi hành — `/images/intro/night.png`",
  "Chương 02 · Ngày rực rỡ nhất — `/images/days/day-01/_DSF1565.JPG`",
  "Chương 03 · Khoảnh khắc đổi hướng — `/images/intro/_DSF1557.JPG`",
  "Chương 04 · Chuyến xe trở về — `/images/intro/_DSF1564.JPG`",
];

// Sharp's on-disk cache keeps recently inspected temp files open on Windows,
// which prevents an atomic rename with EBUSY. Memory/item caches remain active.
sharp.cache({ files: 0, items: 128, memory: 256 });
sharp.concurrency(4);

function normalizeRelativePath(value) {
  return value.replaceAll("\\", "/").normalize("NFC");
}

function compareText(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

function compareTimestamps(left, right) {
  const leftTime = Date.parse(left);
  const rightTime = Date.parse(right);
  if (Number.isFinite(leftTime) && Number.isFinite(rightTime)) {
    return leftTime - rightTime;
  }
  return compareText(left, right);
}

function isPathInside(root, target) {
  const candidate = relative(root, target);
  return candidate === "" || (!candidate.startsWith("..") && !isAbsolute(candidate));
}

function assertDerivativePath(target) {
  if (
    !isPathInside(OPTIMIZED_ROOT, target) &&
    !isPathInside(THUMBNAIL_ROOT, target)
  ) {
    throw new Error(`Từ chối ghi ngoài thư mục ảnh đã xử lý: ${target}`);
  }
}

function stableImageId(relativePath) {
  const pathHash = createHash("sha256")
    .update(relativePath.toLocaleLowerCase("en-US"))
    .digest("hex")
    .slice(0, 24);
  return `trip-${pathHash}`;
}

async function fileExists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function retryFileOperation(operation, attempts = 8) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (!["EBUSY", "EPERM", "EACCES"].includes(error?.code)) {
        throw error;
      }
      await delay(40 * 2 ** attempt);
    }
  }
  throw lastError;
}

async function removeFile(path) {
  await retryFileOperation(() => rm(path, { force: true }));
}

async function assertOutputRootsSafe() {
  const [publicRoot, optimizedRoot, thumbnailRoot, sourceRoot] =
    await Promise.all([
      realpath(PUBLIC_ROOT),
      realpath(OPTIMIZED_ROOT),
      realpath(THUMBNAIL_ROOT),
      realpath(SOURCE_ROOT),
    ]);

  for (const outputRoot of [optimizedRoot, thumbnailRoot]) {
    if (!isPathInside(publicRoot, outputRoot)) {
      throw new Error(
        `Từ chối ghi qua liên kết ra ngoài thư mục public: ${outputRoot}`,
      );
    }
    if (isPathInside(sourceRoot, outputRoot) || isPathInside(outputRoot, sourceRoot)) {
      throw new Error("Thư mục đầu ra và thư mục ảnh gốc không được chồng lấn.");
    }
  }
}

async function hashFile(path) {
  return await new Promise((resolveHash, reject) => {
    const hash = createHash("sha256");
    const stream = createReadStream(path);
    stream.on("error", reject);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("end", () => resolveHash(hash.digest("hex")));
  });
}

async function mapWithConcurrency(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;

  const runners = Array.from(
    { length: Math.min(concurrency, Math.max(1, items.length)) },
    async () => {
      while (nextIndex < items.length) {
        const currentIndex = nextIndex;
        nextIndex += 1;
        results[currentIndex] = await worker(items[currentIndex], currentIndex);
      }
    },
  );

  await Promise.all(runners);
  return results;
}

function reportProgress(label, completed, total) {
  if (completed === total || completed === 1 || completed % 25 === 0) {
    console.log(`[photos:sync] ${label}: ${completed}/${total}`);
  }
}

async function walkFiles(root) {
  const files = [];
  const skippedSymlinks = [];

  async function visit(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    entries.sort((left, right) => compareText(left.name, right.name));

    for (const entry of entries) {
      const absolutePath = resolve(directory, entry.name);
      if (entry.isSymbolicLink()) {
        skippedSymlinks.push(normalizeRelativePath(relative(root, absolutePath)));
      } else if (entry.isDirectory()) {
        await visit(absolutePath);
      } else if (entry.isFile()) {
        files.push(absolutePath);
      }
    }
  }

  await visit(root);
  files.sort((left, right) =>
    compareText(
      normalizeRelativePath(relative(root, left)),
      normalizeRelativePath(relative(root, right)),
    ),
  );
  return { files, skippedSymlinks };
}

function parseExifTimestamp(rawValue, offsetValue) {
  if (typeof rawValue !== "string") {
    return undefined;
  }

  const match = rawValue.match(
    /^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/,
  );
  if (!match) {
    return undefined;
  }

  const [, year, month, day, hour, minute, second] = match;
  const probe = new Date(
    Date.UTC(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second),
    ),
  );
  const isValid =
    probe.getUTCFullYear() === Number(year) &&
    probe.getUTCMonth() + 1 === Number(month) &&
    probe.getUTCDate() === Number(day) &&
    probe.getUTCHours() === Number(hour) &&
    probe.getUTCMinutes() === Number(minute) &&
    probe.getUTCSeconds() === Number(second);

  if (!isValid) {
    return undefined;
  }

  const offset =
    typeof offsetValue === "string" && /^[+-]\d{2}:\d{2}$/.test(offsetValue)
      ? offsetValue
      : "";
  return `${year}-${month}-${day}T${hour}:${minute}:${second}${offset}`;
}

function parseFilenameTimestamp(fileName) {
  const stem = fileName.slice(0, -extname(fileName).length);
  const dateTimeMatch = stem.match(
    /((?:19|20)\d{2})[-_]?([01]\d)[-_]?([0-3]\d)[ T_-]+([0-2]\d)[-_.:]?([0-5]\d)[-_.:]?([0-5]\d)/,
  );
  if (dateTimeMatch) {
    const [, year, month, day, hour, minute, second] = dateTimeMatch;
    return parseExifTimestamp(
      `${year}:${month}:${day} ${hour}:${minute}:${second}`,
      undefined,
    );
  }

  const dateMatch = stem.match(/((?:19|20)\d{2})[-_]([01]\d)[-_]([0-3]\d)/);
  if (!dateMatch) {
    return undefined;
  }

  const [, year, month, day] = dateMatch;
  const validated = parseExifTimestamp(
    `${year}:${month}:${day} 00:00:00`,
    undefined,
  );
  return validated?.slice(0, 10);
}

function classifyChapter(relativePath, capturedAt) {
  const normalizedPath = relativePath
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (/turning[-_ ]?point|doi[-_ ]?huong/.test(normalizedPath)) {
    return "turning-point";
  }
  if (/departure|khoi[-_ ]?hanh/.test(normalizedPath)) {
    return "departure";
  }
  if (/brightest[-_ ]?day|ngay[-_ ]?vui|day[-_ ]?07/.test(normalizedPath)) {
    return "brightest-day";
  }
  if (/early[-_ ]?return|tro[-_ ]?ve|return/.test(normalizedPath)) {
    return "early-return";
  }

  if (!capturedAt) {
    return "unassigned";
  }

  const date = capturedAt.slice(0, 10);
  const hourMatch = capturedAt.match(/T(\d{2}):/);
  const hour = hourMatch ? Number(hourMatch[1]) : undefined;

  if (date === "2026-07-06" && hour !== undefined && hour >= 18) {
    return "departure";
  }
  if (date === "2026-07-07") {
    return "brightest-day";
  }
  if (date === "2026-07-08" && hour !== undefined && hour < 12) {
    return "early-return";
  }
  return "unassigned";
}

function orientationFromDimensions(width, height) {
  if (width === height) {
    return "square";
  }
  return width > height ? "landscape" : "portrait";
}

function sanitizeError(error) {
  return String(error instanceof Error ? error.message : error)
    .replaceAll(PROJECT_ROOT, "<project>")
    .slice(0, 500);
}

async function inspectImage(record) {
  try {
    const metadata = await sharp(record.absolutePath, {
      failOn: "error",
    }).metadata();
    const rawWidth = metadata.width;
    const rawHeight = metadata.height;
    if (!rawWidth || !rawHeight) {
      throw new Error("Không đọc được chiều rộng hoặc chiều cao ảnh.");
    }

    const swapsDimensions = [5, 6, 7, 8].includes(metadata.orientation ?? 1);
    const originalWidth =
      metadata.autoOrient?.width ?? (swapsDimensions ? rawHeight : rawWidth);
    const originalHeight =
      metadata.autoOrient?.height ?? (swapsDimensions ? rawWidth : rawHeight);

    let exifData;
    let exifError;
    try {
      exifData = await exifr.parse(record.absolutePath, {
        exif: true,
        gps: false,
        ifd0: true,
        ifd1: false,
        iptc: false,
        makerNote: false,
        pick: [
          "DateTimeOriginal",
          "CreateDate",
          "ModifyDate",
          "OffsetTimeOriginal",
        ],
        reviveValues: false,
        silentErrors: false,
        translateValues: false,
        xmp: false,
      });
    } catch (error) {
      exifError = sanitizeError(error);
    }

    const exifTimestamp = parseExifTimestamp(
      exifData?.DateTimeOriginal ?? exifData?.CreateDate ?? exifData?.ModifyDate,
      exifData?.OffsetTimeOriginal,
    );
    const filenameTimestamp = exifTimestamp
      ? undefined
      : parseFilenameTimestamp(record.originalFileName);
    const capturedAt = exifTimestamp ?? filenameTimestamp;
    const capturedAtSource = exifTimestamp
      ? "exif"
      : filenameTimestamp
        ? "filename"
        : "modified";
    const sortTimestamp =
      capturedAt && capturedAt.length === 10
        ? `${capturedAt}T00:00:00`
        : (capturedAt ?? record.sourceModifiedAt);

    return {
      automaticChapter: classifyChapter(record.originalRelativePath, capturedAt),
      capturedAt,
      capturedAtSource,
      exifError,
      exifOrientation: metadata.orientation ?? 1,
      format: metadata.format ?? record.extension.slice(1),
      hasEmbeddedMetadata: Boolean(metadata.exif || metadata.iptc || metadata.xmp),
      hasExif: Boolean(metadata.exif),
      originalHeight,
      originalWidth,
      sortTimestamp,
    };
  } catch (error) {
    const isHeic = record.extension === ".heic" || record.extension === ".heif";
    return {
      automaticChapter: "unassigned",
      capturedAtSource: "unknown",
      exifOrientation: 1,
      format: record.extension.slice(1),
      hasEmbeddedMetadata: false,
      hasExif: false,
      inspectionError: sanitizeError(error),
      originalHeight: 0,
      originalWidth: 0,
      processingStatus: isHeic ? "unsupported" : "failed",
      sortTimestamp: record.sourceModifiedAt,
    };
  }
}

function derivativeBaseName(record, maxEdge) {
  return `${record.id}-${record.contentHash.slice(0, 12)}-v${PROCESSOR_VERSION}-${maxEdge}`;
}

async function validateDerivative(path, maxEdge) {
  const metadata = await sharp(path, { failOn: "error" }).metadata();
  if (!metadata.format || !metadata.width || !metadata.height) {
    throw new Error(`Ảnh đầu ra không hợp lệ: ${path}`);
  }
  if (Math.max(metadata.width, metadata.height) > maxEdge) {
    throw new Error(`Ảnh đầu ra vượt quá cạnh dài ${maxEdge}px: ${path}`);
  }
  const fileStat = await stat(path);
  return {
    format: metadata.format,
    height: metadata.height,
    size: fileStat.size,
    width: metadata.width,
  };
}

async function installTemporaryDerivative(temporaryPath, targetPath, maxEdge) {
  assertDerivativePath(targetPath);
  assertDerivativePath(temporaryPath);
  const candidate = await validateDerivative(temporaryPath, maxEdge);

  if (await fileExists(targetPath)) {
    try {
      const existing = await validateDerivative(targetPath, maxEdge);
      await removeFile(temporaryPath);
      return { ...existing, targetPath };
    } catch {
      await removeFile(targetPath);
    }
  }

  await retryFileOperation(() => rename(temporaryPath, targetPath));
  return { ...candidate, targetPath };
}

async function writeDerivative(record, outputRoot, maxEdge, quality) {
  const baseName = derivativeBaseName(record, maxEdge);
  const webpTarget = resolve(outputRoot, `${baseName}.webp`);
  assertDerivativePath(webpTarget);
  await mkdir(outputRoot, { recursive: true });

  for (const existingTarget of [
    webpTarget,
    resolve(outputRoot, `${baseName}${record.extension}`),
  ]) {
    if (!(await fileExists(existingTarget))) {
      continue;
    }
    try {
      const existing = await validateDerivative(existingTarget, maxEdge);
      return { ...existing, targetPath: existingTarget };
    } catch {
      await removeFile(existingTarget);
    }
  }

  const temporaryWebp = `${webpTarget}.tmp-${process.pid}-${Math.random()
    .toString(16)
    .slice(2)}`;
  let temporaryOriginal;
  assertDerivativePath(temporaryWebp);

  try {
    await sharp(record.absolutePath, { failOn: "error" })
      .autoOrient()
      .resize({
        fit: "inside",
        height: maxEdge,
        width: maxEdge,
        withoutEnlargement: true,
      })
      .webp({ effort: 4, quality, smartSubsample: true })
      .toFile(temporaryWebp);

    const webp = await validateDerivative(temporaryWebp, maxEdge);
    const canKeepSmallerOriginal =
      BROWSER_SAFE_PASSTHROUGH_EXTENSIONS.has(record.extension) &&
      record.hasEmbeddedMetadata === false &&
      Math.max(record.originalWidth, record.originalHeight) <= maxEdge &&
      record.fileSize < webp.size;

    if (canKeepSmallerOriginal) {
      await removeFile(temporaryWebp);
      const originalTarget = resolve(outputRoot, `${baseName}${record.extension}`);
      temporaryOriginal = `${originalTarget}.tmp-${process.pid}-${Math.random()
        .toString(16)
        .slice(2)}`;
      assertDerivativePath(originalTarget);
      assertDerivativePath(temporaryOriginal);
      await copyFile(record.absolutePath, temporaryOriginal);
      return await installTemporaryDerivative(
        temporaryOriginal,
        originalTarget,
        maxEdge,
      );
    }

    return await installTemporaryDerivative(temporaryWebp, webpTarget, maxEdge);
  } catch (error) {
    await removeFile(temporaryWebp).catch(() => undefined);
    if (temporaryOriginal) {
      await removeFile(temporaryOriginal).catch(() => undefined);
    }
    throw error;
  }
}

function publicSrcFromAbsolute(targetPath) {
  if (!isPathInside(PUBLIC_ROOT, targetPath)) {
    throw new Error(`Từ chối tạo URL ngoài public: ${targetPath}`);
  }
  return `/${normalizeRelativePath(relative(PUBLIC_ROOT, targetPath))}`;
}

function expectedDerivativePath(record, src, outputRoot, maxEdge) {
  if (typeof src !== "string" || !src.startsWith("/")) {
    return undefined;
  }
  const absolutePath = publicPathToAbsolute(src);
  const allowedExtension = BROWSER_SAFE_PASSTHROUGH_EXTENSIONS.has(
    extname(absolutePath).toLowerCase(),
  );
  if (
    !isPathInside(outputRoot, absolutePath) ||
    !allowedExtension ||
    !basename(absolutePath).startsWith(`${derivativeBaseName(record, maxEdge)}.`)
  ) {
    return undefined;
  }
  return absolutePath;
}

async function processImage(record, previousEntry) {
  if (record.processingStatus === "failed" || record.processingStatus === "unsupported") {
    return {
      ...record,
      height: 0,
      optimizedFileSize: 0,
      optimizedSrc: "",
      orientation: orientationFromDimensions(
        record.originalWidth,
        record.originalHeight,
      ),
      processingError: record.inspectionError,
      thumbnailFileSize: 0,
      thumbnailSrc: "",
      width: 0,
    };
  }

  const previousOptimizedPath = expectedDerivativePath(
    record,
    previousEntry?.optimizedSrc,
    OPTIMIZED_ROOT,
    FULL_IMAGE_MAX_EDGE,
  );
  const previousThumbnailPath = expectedDerivativePath(
    record,
    previousEntry?.thumbnailSrc,
    THUMBNAIL_ROOT,
    THUMBNAIL_MAX_EDGE,
  );

  const canReusePrevious =
    previousEntry?.processorVersion === PROCESSOR_VERSION &&
    previousEntry?.contentHash === record.contentHash &&
    previousEntry?.processingStatus === "processed" &&
    previousOptimizedPath &&
    previousThumbnailPath &&
    (await fileExists(previousOptimizedPath)) &&
    (await fileExists(previousThumbnailPath));

  try {
    let optimized;
    let thumbnail;
    if (canReusePrevious) {
      try {
        [optimized, thumbnail] = await Promise.all([
          validateDerivative(previousOptimizedPath, FULL_IMAGE_MAX_EDGE).then(
            (value) => ({ ...value, targetPath: previousOptimizedPath }),
          ),
          validateDerivative(previousThumbnailPath, THUMBNAIL_MAX_EDGE).then(
            (value) => ({ ...value, targetPath: previousThumbnailPath }),
          ),
        ]);
      } catch {
        optimized = undefined;
        thumbnail = undefined;
      }
    }
    if (!optimized || !thumbnail) {
      optimized = await writeDerivative(
        record,
        OPTIMIZED_ROOT,
        FULL_IMAGE_MAX_EDGE,
        84,
      );
      thumbnail = await writeDerivative(
        record,
        THUMBNAIL_ROOT,
        THUMBNAIL_MAX_EDGE,
        78,
      );
    }
    const optimizedSrc = publicSrcFromAbsolute(optimized.targetPath);
    const thumbnailSrc = publicSrcFromAbsolute(thumbnail.targetPath);

    return {
      ...record,
      aspectRatio: Number((optimized.width / optimized.height).toFixed(6)),
      height: optimized.height,
      optimizedFileSize: optimized.size,
      optimizedSrc,
      orientation: orientationFromDimensions(optimized.width, optimized.height),
      processingStatus: "processed",
      thumbnailFileSize: thumbnail.size,
      thumbnailSrc,
      width: optimized.width,
    };
  } catch (error) {
    const isHeic = record.extension === ".heic" || record.extension === ".heif";
    return {
      ...record,
      aspectRatio: 0,
      height: 0,
      optimizedFileSize: 0,
      optimizedSrc: "",
      orientation: orientationFromDimensions(
        record.originalWidth,
        record.originalHeight,
      ),
      processingError: sanitizeError(error),
      processingStatus: isHeic ? "unsupported" : "failed",
      thumbnailFileSize: 0,
      thumbnailSrc: "",
      width: 0,
    };
  }
}

async function readPreviousManifest() {
  try {
    const source = await readFile(MANIFEST_PATH, "utf8");
    const start = source.indexOf(MANIFEST_START);
    const end = source.indexOf(MANIFEST_END);
    if (start === -1 || end === -1 || end <= start) {
      return [];
    }
    const json = source.slice(start + MANIFEST_START.length, end).trim();
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function literalValue(node) {
  if (!node) {
    return undefined;
  }
  if (ts.isStringLiteralLike(node)) {
    return node.text;
  }
  if (ts.isNumericLiteral(node)) {
    return Number(node.text);
  }
  if (node.kind === ts.SyntaxKind.TrueKeyword) {
    return true;
  }
  if (node.kind === ts.SyntaxKind.FalseKeyword) {
    return false;
  }
  if (ts.isArrayLiteralExpression(node)) {
    return node.elements.map(literalValue).filter((value) => value !== undefined);
  }
  return undefined;
}

function unwrapExpression(node) {
  let current = node;
  while (
    current &&
    (ts.isAsExpression(current) ||
      ts.isSatisfiesExpression(current) ||
      ts.isParenthesizedExpression(current))
  ) {
    current = current.expression;
  }
  return current;
}

async function readLiteralOverrides() {
  try {
    const sourceText = await readFile(OVERRIDES_PATH, "utf8");
    const sourceFile = ts.createSourceFile(
      OVERRIDES_PATH,
      sourceText,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TS,
    );
    let arrayNode;

    for (const statement of sourceFile.statements) {
      if (!ts.isVariableStatement(statement)) {
        continue;
      }
      for (const declaration of statement.declarationList.declarations) {
        if (
          ts.isIdentifier(declaration.name) &&
          declaration.name.text === "tripPhotoOverrides" &&
          declaration.initializer
        ) {
          const initializer = unwrapExpression(declaration.initializer);
          if (initializer && ts.isArrayLiteralExpression(initializer)) {
            arrayNode = initializer;
          }
        }
      }
    }

    if (!arrayNode) {
      return [];
    }

    return arrayNode.elements
      .filter(ts.isObjectLiteralExpression)
      .map((element) => {
        const result = {};
        for (const property of element.properties) {
          if (!ts.isPropertyAssignment(property)) {
            continue;
          }
          const name = property.name.getText(sourceFile).replace(/^['"]|['"]$/g, "");
          result[name] = literalValue(property.initializer);
        }
        return result;
      })
      .filter((override) => typeof override.imageId === "string");
  } catch {
    return [];
  }
}

function publicPathToAbsolute(src) {
  return resolve(PROJECT_ROOT, "public", src.replace(/^\//, ""));
}

async function listStaleDerivatives(entries) {
  const expected = new Set(
    entries
      .flatMap((entry) => [entry.optimizedSrc, entry.thumbnailSrc])
      .filter(Boolean)
      .map(publicPathToAbsolute),
  );
  const stale = [];

  for (const root of [OPTIMIZED_ROOT, THUMBNAIL_ROOT]) {
    if (!(await fileExists(root))) {
      continue;
    }
    const { files } = await walkFiles(root);
    for (const file of files) {
      if (!expected.has(file)) {
        stale.push(normalizeRelativePath(relative(PROJECT_ROOT, file)));
      }
    }
  }
  return stale.sort(compareText);
}

async function recoverTemporaryDerivatives(root, maxEdge) {
  if (!(await fileExists(root))) {
    return 0;
  }

  const { files } = await walkFiles(root);
  let recovered = 0;
  for (const temporaryPath of files) {
    const match = temporaryPath.match(/\.tmp-\d+-[a-f0-9]+$/i);
    if (!match) {
      continue;
    }
    const targetPath = temporaryPath.slice(0, -match[0].length);
    assertDerivativePath(temporaryPath);
    assertDerivativePath(targetPath);
    try {
      await installTemporaryDerivative(temporaryPath, targetPath, maxEdge);
      recovered += 1;
    } catch {
      await removeFile(temporaryPath).catch(() => undefined);
    }
  }
  return recovered;
}

function buildManifestSource(entries, summary) {
  return `// File này được tạo tự động bởi scripts/sync-trip-photos.mjs.
// Không chỉnh sửa thủ công. Hãy dùng src/data/trip-photo-overrides.ts.

export type GeneratedTripImageOrientation = "landscape" | "portrait" | "square";
export type GeneratedTripImageStatus = "processed" | "unsupported" | "failed";
export type GeneratedTripImageChapter =
  | "departure"
  | "brightest-day"
  | "turning-point"
  | "early-return"
  | "unassigned";
export type GeneratedTripImageTimeSource =
  | "exif"
  | "filename"
  | "modified"
  | "unknown";

export type GeneratedTripImage = {
  id: string;
  originalFileName: string;
  originalRelativePath: string;
  optimizedSrc: string;
  thumbnailSrc: string;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  aspectRatio: number;
  orientation: GeneratedTripImageOrientation;
  capturedAt?: string;
  capturedAtSource: GeneratedTripImageTimeSource;
  sortTimestamp: string;
  fileSize: number;
  optimizedFileSize: number;
  thumbnailFileSize: number;
  contentHash: string;
  sourceModifiedAt: string;
  exifOrientation: number;
  hasEmbeddedMetadata: boolean;
  hasExif: boolean;
  automaticChapter: GeneratedTripImageChapter;
  duplicateOf?: string;
  processingStatus: GeneratedTripImageStatus;
  processingError?: string;
  processorVersion: number;
};

export const generatedTripImages: GeneratedTripImage[] = ${MANIFEST_START}
${JSON.stringify(entries, null, 2)}
${MANIFEST_END};

export const generatedTripImageSummary = ${JSON.stringify(summary, null, 2)} as const;
`;
}

function formatList(items, emptyMessage = "Không có.") {
  return items.length > 0
    ? items.map((item) => `- ${item}`).join("\n")
    : `- ${emptyMessage}`;
}

function buildReport({
  allFiles,
  entries,
  overrides,
  skippedSymlinks,
  sourceFingerprint,
  staleDerivatives,
  totalSourceBytes,
  unsupportedFiles,
}) {
  const processed = entries.filter((entry) => entry.processingStatus === "processed");
  const uniqueProcessed = processed.filter((entry) => !entry.duplicateOf);
  const failed = entries.filter((entry) => entry.processingStatus === "failed");
  const unsupportedEntries = entries.filter(
    (entry) => entry.processingStatus === "unsupported",
  );
  const duplicateGroups = new Map();
  for (const entry of entries) {
    const canonicalId = entry.duplicateOf ?? entry.id;
    const group = duplicateGroups.get(canonicalId) ?? [];
    group.push(entry.originalRelativePath);
    duplicateGroups.set(canonicalId, group);
  }
  const actualDuplicateGroups = [...duplicateGroups.values()].filter(
    (group) => group.length > 1,
  );
  const overrideMap = new Map(overrides.map((override) => [override.imageId, override]));
  const effectiveChapter = (entry) =>
    overrideMap.get(entry.id)?.chapter ?? entry.automaticChapter;
  const unassigned = uniqueProcessed.filter(
    (entry) =>
      effectiveChapter(entry) === "unassigned" &&
      overrideMap.get(entry.id)?.hidden !== true,
  );
  const featured = uniqueProcessed.filter(
    (entry) => overrideMap.get(entry.id)?.featured === true,
  );
  const extensionCounts = new Map();
  for (const file of allFiles) {
    const extension = extname(file).toLowerCase() || "<không có phần mở rộng>";
    extensionCounts.set(extension, (extensionCounts.get(extension) ?? 0) + 1);
  }
  const dateCount = (date) =>
    entries.filter((entry) => entry.capturedAt?.startsWith(date)).length;
  const unknownDateCount = entries.filter((entry) => !entry.capturedAt).length;
  return `# PHOTO IMPORT REPORT

> Báo cáo này được tạo tự động bởi \`npm run photos:sync\`. Không chứa tọa độ GPS hoặc metadata vị trí nhạy cảm.

## Tổng quan

- Tổng số file đã quét: **${allFiles.length}**
- Tổng số ảnh có phần mở rộng được hỗ trợ: **${entries.length}**
- Tổng dung lượng ảnh nguồn: **${totalSourceBytes} byte**
- Ảnh đọc được metadata: **${entries.filter((entry) => entry.originalWidth > 0).length}**
- Ảnh được tối ưu thành công: **${processed.length}**
- Ảnh tối ưu duy nhất sau khi bỏ bản trùng: **${uniqueProcessed.length}**
- Ảnh ngang: **${processed.filter((entry) => entry.orientation === "landscape").length}**
- Ảnh dọc: **${processed.filter((entry) => entry.orientation === "portrait").length}**
- Ảnh vuông: **${processed.filter((entry) => entry.orientation === "square").length}**
- Ảnh không có EXIF: **${entries.filter((entry) => !entry.hasExif).length}**
- File trùng hoàn toàn: **${entries.filter((entry) => entry.duplicateOf).length}**
- Nhóm file trùng: **${actualDuplicateGroups.length}**
- Ảnh lỗi: **${failed.length}**
- Ảnh/định dạng không được bộ xử lý hiện tại hỗ trợ: **${unsupportedFiles.length + unsupportedEntries.length}**
- Ảnh đang ở trạng thái \`unassigned\`: **${unassigned.length}**
- Dấu vân tay nội dung và metadata thư mục nguồn: \`${sourceFingerprint}\`

## Số file theo định dạng

${formatList(
  [...extensionCounts.entries()]
    .sort(([left], [right]) => compareText(left, right))
    .map(([extension, count]) => `\`${extension}\`: ${count}`),
)}

## Thống kê ngày chụp

- Ngày 06/07/2026: **${dateCount("2026-07-06")}**
- Ngày 07/07/2026: **${dateCount("2026-07-07")}**
- Ngày 08/07/2026: **${dateCount("2026-07-08")}**
- Không xác định được ngày chụp: **${unknownDateCount}**

Các ngày EXIF ngoài hành trình được giữ nguyên và không bị ép sang ngày 06–08/07/2026.

## Ảnh trùng hoàn toàn

${formatList(
  actualDuplicateGroups.map((group, index) =>
    `Nhóm ${index + 1}: ${group.map((path) => `\`${path}\``).join(", ")}`,
  ),
)}

Ảnh trùng không bị xóa khỏi thư mục gốc. Mặc định chỉ ảnh chuẩn của mỗi nhóm được hiển thị; có thể đặt \`hidden: false\` trong file override để bật lại.

## Ảnh lỗi

${formatList(
  failed.map(
    (entry) =>
      `\`${entry.originalRelativePath}\` — ${entry.processingError ?? "Không rõ lỗi"}`,
  ),
)}

## Định dạng không hỗ trợ

${formatList([
  ...unsupportedFiles.map((path) => `\`${path}\``),
  ...unsupportedEntries.map(
    (entry) =>
      `\`${entry.originalRelativePath}\` — ${entry.processingError ?? "Bộ giải mã hiện tại không hỗ trợ"}`,
  ),
])}

## Ảnh được đánh dấu featured / cover trong kho mới

${formatList(
  featured.map(
    (entry) => `\`${entry.id}\` — \`${entry.originalRelativePath}\``,
  ),
  "Chưa có ảnh kho mới nào được đánh dấu featured trong trip-photo-overrides.ts.",
)}

Các ảnh Hero và cover đang có trong \`src/data/trip.ts\` được giữ nguyên; pipeline không tự thay ảnh đại diện.

## Ảnh Hero và cover hiện đang được sử dụng

${formatList(CURRENT_COVERS)}

## File cần phân loại thủ công

- Ảnh chưa gán chương: **${unassigned.length}**
- Sửa caption, alt, địa điểm, chương hoặc thứ tự tại \`src/data/trip-photo-overrides.ts\`.
- Không gán ảnh vào chương \`turning-point\` nếu chưa có thông tin thủ công rõ ràng.

${formatList(
  unassigned.slice(0, 100).map((entry) =>
    `\`${entry.id}\` — \`${entry.originalRelativePath}\``,
  ),
  "Không có ảnh chưa phân loại.",
)}
${unassigned.length > 100 ? `\n- … và ${unassigned.length - 100} ảnh khác. Xem đầy đủ ID trong manifest.` : ""}

## File đầu ra cũ không còn được tham chiếu

Pipeline không tự xóa file đầu ra cũ.

${formatList(staleDerivatives.map((path) => `\`${path}\``))}

## Liên kết tượng trưng bị bỏ qua

${formatList(skippedSymlinks.map((path) => `\`${path}\``))}
`;
}

async function writeIfChanged(path, content) {
  let previous;
  try {
    previous = await readFile(path, "utf8");
  } catch {
    previous = undefined;
  }
  if (previous === content) {
    return false;
  }

  await mkdir(dirname(path), { recursive: true });
  const temporaryPath = `${path}.tmp-${process.pid}`;
  const backupPath = `${path}.backup-${process.pid}`;
  let backupCreated = false;
  let replacementInstalled = false;
  await removeFile(temporaryPath).catch(() => undefined);
  await writeFile(temporaryPath, content, "utf8");

  try {
    try {
      await rename(temporaryPath, path);
    } catch (error) {
      if (!["EEXIST", "EPERM", "EBUSY", "EACCES"].includes(error?.code)) {
        throw error;
      }

      // Windows không luôn cho phép rename đè lên file đích. Di chuyển bản cũ
      // sang backup trước, và khôi phục nếu bước cài bản mới vẫn thất bại.
      await removeFile(backupPath).catch(() => undefined);
      await retryFileOperation(() => rename(path, backupPath));
      backupCreated = true;
      try {
        await retryFileOperation(() => rename(temporaryPath, path));
        replacementInstalled = true;
      } catch (replacementError) {
        try {
          await retryFileOperation(() => rename(backupPath, path));
          backupCreated = false;
        } catch (restoreError) {
          throw new AggregateError(
            [replacementError, restoreError],
            `Không thể cập nhật hoặc khôi phục ${path}; bản cũ còn tại ${backupPath}`,
          );
        }
        throw replacementError;
      }
      await removeFile(backupPath).catch(() => undefined);
      backupCreated = await fileExists(backupPath);
    }
    return true;
  } finally {
    await removeFile(temporaryPath).catch(() => undefined);
    if (backupCreated && replacementInstalled) {
      await removeFile(backupPath).catch(() => undefined);
    }
  }
}

function manifestEntry(record) {
  const entry = {
    id: record.id,
    originalFileName: record.originalFileName,
    originalRelativePath: record.originalRelativePath,
    optimizedSrc: record.optimizedSrc,
    thumbnailSrc: record.thumbnailSrc,
    width: record.width,
    height: record.height,
    originalWidth: record.originalWidth,
    originalHeight: record.originalHeight,
    aspectRatio: record.aspectRatio ?? 0,
    orientation: record.orientation,
    capturedAt: record.capturedAt,
    capturedAtSource: record.capturedAtSource,
    sortTimestamp: record.sortTimestamp,
    fileSize: record.fileSize,
    optimizedFileSize: record.optimizedFileSize,
    thumbnailFileSize: record.thumbnailFileSize,
    contentHash: record.contentHash,
    sourceModifiedAt: record.sourceModifiedAt,
    exifOrientation: record.exifOrientation,
    hasEmbeddedMetadata: record.hasEmbeddedMetadata,
    hasExif: record.hasExif,
    automaticChapter: record.automaticChapter,
    duplicateOf: record.duplicateOf,
    processingStatus: record.processingStatus,
    processingError: record.processingError ?? record.exifError,
    processorVersion: PROCESSOR_VERSION,
  };

  return Object.fromEntries(
    Object.entries(entry).filter(([, value]) => value !== undefined),
  );
}

async function assertSourceUnchanged(records) {
  for (const record of records) {
    const latest = await stat(record.absolutePath);
    if (
      latest.size !== record.fileSize ||
      latest.mtime.toISOString() !== record.sourceModifiedAt
    ) {
      throw new Error(
        `Ảnh nguồn đã thay đổi trong lúc đồng bộ: ${record.originalRelativePath}`,
      );
    }
  }
}

async function main() {
  await mkdir(SOURCE_ROOT, { recursive: true });
  await mkdir(OPTIMIZED_ROOT, { recursive: true });
  await mkdir(THUMBNAIL_ROOT, { recursive: true });
  await assertOutputRootsSafe();

  let lockHandle;
  try {
    lockHandle = await open(LOCK_PATH, "wx");
  } catch (error) {
    if (error?.code === "EEXIST") {
      throw new Error(
        "Đang có một tiến trình photos:sync khác hoặc lock cũ chưa được dọn (.photos-sync.lock).",
      );
    }
    throw error;
  }

  try {
    const [recoveredOptimized, recoveredThumbnails] = await Promise.all([
      recoverTemporaryDerivatives(OPTIMIZED_ROOT, FULL_IMAGE_MAX_EDGE),
      recoverTemporaryDerivatives(THUMBNAIL_ROOT, THUMBNAIL_MAX_EDGE),
    ]);
    if (recoveredOptimized + recoveredThumbnails > 0) {
      console.log(
        `[photos:sync] Đã phục hồi ${recoveredOptimized} ảnh lớn và ${recoveredThumbnails} thumbnail từ lần chạy bị gián đoạn.`,
      );
    }

    const [{ files: allFiles, skippedSymlinks }, previousEntries, overrides] =
      await Promise.all([
        walkFiles(SOURCE_ROOT),
        readPreviousManifest(),
        readLiteralOverrides(),
      ]);
    const previousByPath = new Map(
      previousEntries.map((entry) => [entry.originalRelativePath, entry]),
    );
    if (allFiles.length === 0 && previousEntries.length > 0) {
      throw new Error(
        "Thư mục ảnh gốc đang trống; từ chối ghi đè manifest không rỗng hiện tại.",
      );
    }

    const allFileRecords = await mapWithConcurrency(
      allFiles,
      METADATA_CONCURRENCY,
      async (absolutePath) => {
        const fileStat = await stat(absolutePath);
        return {
          absolutePath,
          fileSize: fileStat.size,
          sourceModifiedAt: fileStat.mtime.toISOString(),
        };
      },
    );
    const totalSourceBytes = allFileRecords.reduce(
      (total, record) => total + record.fileSize,
      0,
    );
    const unsupportedFiles = [];
    const imageFiles = [];

    for (const fileRecord of allFileRecords) {
      const { absolutePath } = fileRecord;
      const originalRelativePath = normalizeRelativePath(
        relative(SOURCE_ROOT, absolutePath),
      );
      const extension = extname(absolutePath).toLowerCase();
      if (SUPPORTED_EXTENSIONS.has(extension)) {
        imageFiles.push({ ...fileRecord, extension, originalRelativePath });
      } else {
        unsupportedFiles.push(originalRelativePath);
      }
    }

    console.log(
      `[photos:sync] Đã quét ${allFiles.length} file; ${imageFiles.length} ảnh có định dạng được hỗ trợ.`,
    );

    let hashProgress = 0;
    const records = await mapWithConcurrency(
      imageFiles,
      HASH_CONCURRENCY,
      async ({
        absolutePath,
        extension,
        fileSize,
        originalRelativePath,
        sourceModifiedAt,
      }) => {
        const contentHash = await hashFile(absolutePath);
        hashProgress += 1;
        reportProgress("Băm nội dung", hashProgress, imageFiles.length);
        return {
          absolutePath,
          contentHash,
          extension,
          fileSize,
          id: stableImageId(originalRelativePath),
          originalFileName: basename(absolutePath),
          originalRelativePath,
          sourceModifiedAt,
        };
      },
    );

    const pathsById = new Map();
    for (const record of records) {
      const existingPath = pathsById.get(record.id);
      if (existingPath) {
        throw new Error(
          `ID ảnh bị trùng giữa ${existingPath} và ${record.originalRelativePath}.`,
        );
      }
      pathsById.set(record.id, record.originalRelativePath);
    }

    const hashGroups = new Map();
    for (const record of records) {
      const group = hashGroups.get(record.contentHash) ?? [];
      group.push(record);
      hashGroups.set(record.contentHash, group);
    }
    for (const group of hashGroups.values()) {
      group.sort((left, right) =>
        compareText(left.originalRelativePath, right.originalRelativePath),
      );
      for (let index = 1; index < group.length; index += 1) {
        group[index].duplicateOf = group[0].id;
      }
    }

    let metadataProgress = 0;
    const inspectedRecords = await mapWithConcurrency(
      records,
      METADATA_CONCURRENCY,
      async (record) => {
        const previousEntry = previousByPath.get(record.originalRelativePath);
        const canReuseMetadata =
          previousEntry?.processorVersion === PROCESSOR_VERSION &&
          previousEntry?.fileSize === record.fileSize &&
          previousEntry?.sourceModifiedAt === record.sourceModifiedAt &&
          previousEntry?.contentHash === record.contentHash &&
          typeof previousEntry?.originalWidth === "number" &&
          typeof previousEntry?.hasEmbeddedMetadata === "boolean";
        const previousInspectionFailed =
          (previousEntry?.originalWidth ?? 0) <= 0 ||
          (previousEntry?.originalHeight ?? 0) <= 0;
        const inspection = canReuseMetadata
          ? {
              automaticChapter: previousEntry.automaticChapter,
              capturedAt: previousEntry.capturedAt,
              capturedAtSource: previousEntry.capturedAtSource,
              exifOrientation: previousEntry.exifOrientation,
              format: record.extension.slice(1),
              hasEmbeddedMetadata: previousEntry.hasEmbeddedMetadata ?? true,
              hasExif: previousEntry.hasExif,
              inspectionError:
                previousInspectionFailed
                  ? previousEntry.processingError
                  : undefined,
              originalHeight: previousEntry.originalHeight,
              originalWidth: previousEntry.originalWidth,
              processingStatus:
                previousInspectionFailed
                  ? previousEntry.processingStatus
                  : undefined,
              sortTimestamp: previousEntry.sortTimestamp,
            }
          : await inspectImage(record);
        metadataProgress += 1;
        reportProgress("Đọc metadata", metadataProgress, records.length);
        return { ...record, ...inspection };
      },
    );

    const canonicalRecords = inspectedRecords.filter((record) => !record.duplicateOf);
    let processProgress = 0;
    const processedCanonical = await mapWithConcurrency(
      canonicalRecords,
      PROCESS_CONCURRENCY,
      async (record) => {
        const result = await processImage(
          record,
          previousByPath.get(record.originalRelativePath),
        );
        processProgress += 1;
        reportProgress("Tối ưu ảnh", processProgress, canonicalRecords.length);
        return result;
      },
    );
    const canonicalById = new Map(processedCanonical.map((record) => [record.id, record]));

    const processedRecords = inspectedRecords.map((record) => {
      if (!record.duplicateOf) {
        return canonicalById.get(record.id);
      }
      const canonical = canonicalById.get(record.duplicateOf);
      return {
        ...record,
        aspectRatio: canonical.aspectRatio,
        height: canonical.height,
        optimizedFileSize: canonical.optimizedFileSize,
        optimizedSrc: canonical.optimizedSrc,
        orientation: canonical.orientation,
        processingError: canonical.processingError,
        processingStatus: canonical.processingStatus,
        thumbnailFileSize: canonical.thumbnailFileSize,
        thumbnailSrc: canonical.thumbnailSrc,
        width: canonical.width,
      };
    });

    processedRecords.sort((left, right) => {
      const byTime = compareTimestamps(left.sortTimestamp, right.sortTimestamp);
      return byTime || compareText(left.originalRelativePath, right.originalRelativePath);
    });
    await assertSourceUnchanged(processedRecords);

    const entries = processedRecords.map(manifestEntry);
    const sourceFingerprint = createHash("sha256")
      .update(
        records
          .map(
            (record) =>
              `${record.originalRelativePath}|${record.fileSize}|${record.sourceModifiedAt}|${record.contentHash}`,
          )
          .join("\n"),
      )
      .digest("hex");
    const summary = {
      failedFiles: entries.filter((entry) => entry.processingStatus === "failed")
        .length,
      processedFiles: entries.filter(
        (entry) => entry.processingStatus === "processed",
      ).length,
      sourceFiles: entries.length,
      uniqueProcessedFiles: entries.filter(
        (entry) => entry.processingStatus === "processed" && !entry.duplicateOf,
      ).length,
      unsupportedFiles:
        unsupportedFiles.length +
        entries.filter((entry) => entry.processingStatus === "unsupported").length,
    };
    const staleDerivatives = await listStaleDerivatives(entries);
    const report = buildReport({
      allFiles,
      entries,
      overrides,
      skippedSymlinks,
      sourceFingerprint,
      staleDerivatives,
      totalSourceBytes,
      unsupportedFiles,
    });
    const manifestChanged = await writeIfChanged(
      MANIFEST_PATH,
      buildManifestSource(entries, summary),
    );
    const reportChanged = await writeIfChanged(REPORT_PATH, report);

    console.log(
      `[photos:sync] Hoàn tất: ${summary.uniqueProcessedFiles} ảnh duy nhất, ${summary.failedFiles} lỗi, ${summary.unsupportedFiles} không hỗ trợ.`,
    );
    console.log(
      `[photos:sync] Manifest ${manifestChanged ? "đã cập nhật" : "không đổi"}; báo cáo ${reportChanged ? "đã cập nhật" : "không đổi"}.`,
    );
  } finally {
    await lockHandle?.close().catch(() => undefined);
    await rm(LOCK_PATH, { force: true }).catch(() => undefined);
  }
}

main().catch((error) => {
  console.error(`[photos:sync] Thất bại: ${sanitizeError(error)}`);
  process.exitCode = 1;
});

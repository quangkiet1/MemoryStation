/**
 * scripts/upload-trip-photos.mjs
 *
 * Script upload ảnh chuyến đi Đà Lạt lên Cloudinary CDN.
 *
 * Sử dụng: npm run photos:upload
 *
 * Yêu cầu các biến môi trường trong .env.local:
 *   CLOUDINARY_CLOUD_NAME=...
 *   CLOUDINARY_API_KEY=...
 *   CLOUDINARY_API_SECRET=...
 *   TRIP_PHOTOS_SOURCE=E:\dalat-trip-originals
 *
 * Script này:
 * - Không bao giờ chạy cùng npm run dev
 * - Không xóa ảnh gốc
 * - Không xóa asset trên Cloudinary
 * - Không ghi API secret vào bất kỳ file nào
 * - Không crash khi gặp ảnh lỗi — bỏ qua và ghi báo cáo
 * - Không upload lại ảnh không thay đổi
 */

import { createHash } from "node:crypto";
import {
  access,
  mkdir,
  readFile,
  readdir,
  stat,
  writeFile,
} from "node:fs/promises";
import {
  basename,
  extname,
  isAbsolute,
  join,
  relative,
  resolve,
} from "node:path";
import { fileURLToPath } from "node:url";

// ─── Load .env.local ─────────────────────────────────────────────────────────

const PROJECT_ROOT = resolve(dirname(import.meta.url), "..");

async function loadEnv() {
  const envPath = join(PROJECT_ROOT, ".env.local");
  try {
    const content = await readFile(envPath, "utf-8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        continue;
      }
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex === -1) {
        continue;
      }
      const key = trimmed.slice(0, eqIndex).trim();
      const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
      if (key && !process.env[key]) {
        process.env[key] = value;
      }
    }
  } catch {
    // .env.local không tồn tại — dùng env hệ thống nếu có
  }
}

function dirname(importMetaUrl) {
  return resolve(fileURLToPath(importMetaUrl), "..");
}

// ─── Constants ───────────────────────────────────────────────────────────────

const SUPPORTED_EXTENSIONS = new Set([
  ".jpg", ".jpeg", ".png", ".webp", ".avif",
]);
const HEIC_EXTENSIONS = new Set([".heic", ".heif"]);
const ALL_IMAGE_EXTENSIONS = new Set([
  ...SUPPORTED_EXTENSIONS,
  ...HEIC_EXTENSIONS,
]);

const MANIFEST_VERSION = 1;
const CLOUDINARY_FOLDER = "dalat-trip";
const UPLOAD_CONCURRENCY = 3;
const HASH_CONCURRENCY = 5;

const MANIFEST_OUTPUT = join(PROJECT_ROOT, "public", "data", "trip-images.json");
const REPORT_OUTPUT = join(PROJECT_ROOT, "CLOUDINARY_UPLOAD_REPORT.md");
const LOCK_PATH = join(PROJECT_ROOT, ".photos-upload.lock");
const OVERRIDES_PATH = join(PROJECT_ROOT, "src", "data", "trip-photo-overrides.ts");

// ─── Validation ───────────────────────────────────────────────────────────────

async function validateEnvironment() {
  const missing = [];
  const required = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];

  for (const key of required) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    console.error("\n❌ Thiếu biến môi trường bắt buộc:");
    for (const key of missing) {
      console.error(`   - ${key}`);
    }
    console.error("\nHãy tạo file .env.local với nội dung:");
    console.error("   CLOUDINARY_CLOUD_NAME=your-cloud-name");
    console.error("   CLOUDINARY_API_KEY=your-api-key");
    console.error("   CLOUDINARY_API_SECRET=your-api-secret");
    console.error("   TRIP_PHOTOS_SOURCE=E:\\dalat-trip-originals");
    console.error("\nXem hướng dẫn: docs/CLOUDINARY_PHOTO_GUIDE.md\n");
    process.exit(1);
  }

  const sourceDir = process.env.TRIP_PHOTOS_SOURCE;
  if (!sourceDir) {
    console.error("\n❌ Chưa khai báo TRIP_PHOTOS_SOURCE trong .env.local");
    console.error("   Ví dụ: TRIP_PHOTOS_SOURCE=E:\\dalat-trip-originals\n");
    process.exit(1);
  }

  const resolvedSource = resolve(sourceDir);
  const relativeToProject = relative(PROJECT_ROOT, resolvedSource);
  if (
    relativeToProject === "" ||
    (!relativeToProject.startsWith("..") && !isAbsolute(relativeToProject))
  ) {
    console.error("\n❌ TRIP_PHOTOS_SOURCE phải nằm ngoài project Next.js.");
    console.error(`   Project: ${PROJECT_ROOT}`);
    console.error(`   Nguồn đã khai báo: ${resolvedSource}\n`);
    process.exit(1);
  }

  try {
    await access(resolvedSource);
    const sourceStat = await stat(resolvedSource);
    if (!sourceStat.isDirectory()) {
      throw new Error("Đường dẫn không phải là thư mục");
    }
  } catch {
    console.error(`\n❌ Thư mục nguồn không tồn tại hoặc không đọc được: ${resolvedSource}`);
    console.error("   Kiểm tra lại TRIP_PHOTOS_SOURCE trong .env.local");
    console.error("   Thư mục này phải đặt NGOÀI project Next.js\n");
    process.exit(1);
  }

  return resolvedSource;
}

// ─── File scanning ────────────────────────────────────────────────────────────

async function scanDirectory(dir) {
  const files = [];

  async function walk(currentDir) {
    let entries;
    try {
      entries = await readdir(currentDir, { withFileTypes: true });
    } catch (error) {
      console.warn(`⚠ Không đọc được thư mục: ${currentDir} — ${error.message}`);
      return;
    }

    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const fullPath = join(currentDir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.isFile()) {
        const ext = extname(entry.name).toLowerCase();
        if (ALL_IMAGE_EXTENSIONS.has(ext)) {
          files.push(fullPath);
        }
      }
    }
  }

  await walk(dir);
  return files;
}

// ─── Hashing ─────────────────────────────────────────────────────────────────

async function hashFile(filePath) {
  const { createReadStream } = await import("node:fs");
  return new Promise((resolve, reject) => {
    const hash = createHash("sha256");
    const stream = createReadStream(filePath);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("end", () => resolve(hash.digest("hex")));
    stream.on("error", reject);
  });
}

async function processInBatches(items, fn, concurrency) {
  const results = [];
  for (let i = 0; i < items.length; i += concurrency) {
    const batch = items.slice(i, i + concurrency);
    const batchResults = await Promise.all(batch.map(fn));
    results.push(...batchResults);
  }
  return results;
}

// ─── Public ID generation ─────────────────────────────────────────────────────

function safeName(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function makePublicId(relativePath, contentHash) {
  const ext = extname(relativePath);
  const nameWithoutExt = basename(relativePath, ext);
  const dir = relative(".", relativePath).replace(/\\/g, "/");
  const dirPart = dir.includes("/")
    ? safeName(dir.slice(0, dir.lastIndexOf("/")))
    : "";
  const namePart = safeName(nameWithoutExt);
  const shortHash = contentHash.slice(0, 8);
  const parts = [CLOUDINARY_FOLDER];
  if (dirPart) {
    parts.push(dirPart);
  }
  parts.push(`${namePart}-${shortHash}`);
  return parts.join("/");
}

function makeStableId(relativePath) {
  const hash = createHash("sha256");
  // ID gắn với đường dẫn tương đối, không gắn với thứ tự hay nội dung file.
  // Cách này tương thích manifest local cũ và giữ nguyên mọi override thủ công.
  hash.update(
    relativePath
      .replace(/\\/g, "/")
      .normalize("NFC")
      .toLocaleLowerCase("en-US"),
  );
  return "trip-" + hash.digest("hex").slice(0, 24);
}

// ─── EXIF & metadata ──────────────────────────────────────────────────────────

async function getImageMetadata(filePath) {
  let exifr;
  try {
    const mod = await import("exifr");
    exifr = mod.default;
  } catch {
    return { capturedAt: null, capturedAtSource: "unknown", exifOrientation: 1 };
  }

  try {
    const exif = await exifr.parse(filePath, {
      tiff: true,
      exif: true,
      gps: false, // Không đọc GPS — bảo mật
      iptc: false,
      xmp: false,
    });

    const capturedAt = exif?.DateTimeOriginal ?? exif?.DateTime ?? null;
    const orientation = exif?.Orientation ?? 1;
    return {
      capturedAt: capturedAt ? new Date(capturedAt).toISOString() : null,
      capturedAtSource: capturedAt ? "exif" : "unknown",
      exifOrientation: orientation,
    };
  } catch {
    return { capturedAt: null, capturedAtSource: "unknown", exifOrientation: 1 };
  }
}

// ─── Chapter inference ────────────────────────────────────────────────────────

function inferChapter(capturedAt, relativePath) {
  const relLower = relativePath.toLowerCase().replace(/\\/g, "/");

  // Từ tên thư mục
  if (relLower.includes("departure") || relLower.includes("khoi-hanh")) {
    return "departure";
  }
  if (relLower.includes("brightest") || relLower.includes("ngay-07") || relLower.includes("day-01")) {
    return "brightest-day";
  }
  if (relLower.includes("early-return") || relLower.includes("ve-som") || relLower.includes("ngay-08")) {
    return "early-return";
  }

  if (!capturedAt) {
    return "unassigned";
  }

  // Từ ngày chụp (hành trình 06-08/07/2026)
  const date = new Date(capturedAt);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();

  if (month !== 7) {
    return "unassigned";
  }

  if (day === 6 && hour >= 23) {
    return "departure";
  }
  if (day === 7) {
    return "brightest-day";
  }
  if (day === 8) {
    return "early-return";
  }

  return "unassigned";
}

// ─── Orientation ──────────────────────────────────────────────────────────────

function inferOrientation(width, height) {
  if (width > height) {
    return "landscape";
  }
  if (height > width) {
    return "portrait";
  }
  return "square";
}

// ─── Cloudinary upload ────────────────────────────────────────────────────────

async function initCloudinary() {
  const { v2: cloudinary } = await import("cloudinary");
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

async function checkAssetExists(cloudinary, publicId) {
  try {
    const result = await cloudinary.api.resource(publicId, {
      resource_type: "image",
    });
    return {
      exists: true,
      width: result.width,
      height: result.height,
      bytes: result.bytes,
      secureUrl: result.secure_url,
    };
  } catch (error) {
    if (error?.error?.http_code === 404) {
      return { exists: false };
    }
    throw error;
  }
}

async function uploadImage(cloudinary, filePath, publicId, metadata) {
  const result = await cloudinary.uploader.upload(filePath, {
    public_id: publicId,
    overwrite: false, // Không ghi đè nếu đã tồn tại
    resource_type: "image",
    folder: "", // public_id đã bao gồm folder
    context: {
      original_file: metadata.originalFileName,
      captured_at: metadata.capturedAt ?? "",
    },
    // Tự động sửa orientation từ EXIF
    exif: true,
    image_metadata: false,
    // Không crop — giữ nguyên tỷ lệ
    transformation: [],
  });

  return {
    secureUrl: result.secure_url,
    width: result.width,
    height: result.height,
    cloudinaryBytes: result.bytes,
  };
}

// ─── Existing manifest ────────────────────────────────────────────────────────

async function loadExistingManifest() {
  try {
    const raw = await readFile(MANIFEST_OUTPUT, "utf-8");
    const parsed = JSON.parse(raw);
    if (parsed._notice || parsed.totalImages === 0) {
      return null; // Placeholder rỗng
    }
    return parsed;
  } catch {
    return null;
  }
}

// ─── Overrides reader ─────────────────────────────────────────────────────────

async function loadOverrides() {
  try {
    const content = await readFile(OVERRIDES_PATH, "utf-8");
    // Parse đơn giản để lấy imageId — không thực thi TypeScript
    const overrideMap = new Map();
    const matches = content.matchAll(
      /imageId:\s*["']([^"']+)["'][^}]*chapter:\s*["']([^"']+)["']/gs
    );
    for (const match of matches) {
      overrideMap.set(match[1], { chapter: match[2] });
    }
    return overrideMap;
  } catch {
    return new Map();
  }
}

// ─── Lock file ────────────────────────────────────────────────────────────────

async function acquireLock() {
  try {
    await access(LOCK_PATH);
    console.error("\n❌ Script upload đang chạy hoặc bị gián đoạn trước đó.");
    console.error(`   Xóa file lock rồi thử lại: ${LOCK_PATH}\n`);
    process.exit(1);
  } catch {
    // Lock chưa tồn tại — tạo mới
    await writeFile(LOCK_PATH, String(process.pid));
  }
}

async function releaseLock() {
  try {
    const { unlink } = await import("node:fs/promises");
    await unlink(LOCK_PATH);
  } catch {
    // Bỏ qua nếu không xóa được
  }
}

// ─── Progress display ─────────────────────────────────────────────────────────

function progress(current, total, label) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  const bar = "█".repeat(Math.floor(pct / 5)) + "░".repeat(20 - Math.floor(pct / 5));
  process.stdout.write(`\r  [${bar}] ${pct}% (${current}/${total}) ${label}      `);
}

// ─── Report generation ────────────────────────────────────────────────────────

function generateReport(stats, resultImages, sourceDir) {
  const now = new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

  const duplicateGroups = Object.entries(
    resultImages
      .filter((img) => img.status === "duplicate")
      .reduce((acc, img) => {
        const key = img.duplicateOf ?? "unknown";
        acc[key] = acc[key] ?? [];
        acc[key].push(img.originalFileName);
        return acc;
      }, {})
  );

  const failures = resultImages.filter((img) => img.status === "failed");
  const unsupported = resultImages.filter((img) => img.status === "unsupported");

  const chapterCounts = resultImages
    .filter((img) => img.status === "uploaded" || img.status === "skipped")
    .reduce((acc, img) => {
      acc[img.automaticChapter] = (acc[img.automaticChapter] ?? 0) + 1;
      return acc;
    }, {});

  const lines = [
    "# Báo cáo Upload Cloudinary",
    "",
    `**Thời gian:** ${now}`,
    `**Nguồn ảnh:** ${sourceDir.replace(/\\/g, "\\\\")} _(không public)_`,
    `**Cloud:** ${process.env.CLOUDINARY_CLOUD_NAME}`,
    "",
    "## Tổng quan",
    "",
    `| Hạng mục | Số lượng |`,
    `|----------|----------|`,
    `| Tổng file quét được | ${stats.totalScanned} |`,
    `| Ảnh hợp lệ (định dạng hỗ trợ) | ${stats.totalSupported} |`,
    `| HEIC/HEIF (chưa hỗ trợ trực tiếp) | ${stats.totalHeic} |`,
    `| Upload thành công | ${stats.uploaded} |`,
    `| Đã tồn tại — bỏ qua | ${stats.skipped} |`,
    `| Ảnh trùng | ${stats.duplicates} |`,
    `| Ảnh lỗi | ${stats.failed} |`,
    `| Tổng ảnh trong manifest | ${stats.totalInManifest} |`,
    "",
    "## Phân loại theo chương",
    "",
    `| Chương | Số ảnh |`,
    `|--------|--------|`,
    ...Object.entries(chapterCounts).map(
      ([ch, count]) => `| ${ch} | ${count} |`
    ),
    "",
  ];

  if (duplicateGroups.length > 0) {
    lines.push("## Ảnh trùng lặp", "");
    for (const [original, dupes] of duplicateGroups) {
      lines.push(`**Gốc:** \`${original}\``);
      lines.push(`Trùng: ${dupes.map((d) => `\`${d}\``).join(", ")}`);
      lines.push("");
    }
  }

  if (failures.length > 0) {
    lines.push("## Ảnh gặp lỗi khi upload", "");
    for (const img of failures) {
      lines.push(`- \`${img.relativePath}\`: ${img._error ?? "Lỗi không xác định"}`);
    }
    lines.push("");
  }

  if (unsupported.length > 0) {
    lines.push("## Ảnh HEIC/HEIF chưa xử lý được", "");
    lines.push(
      "> Để chuyển đổi HEIC sang JPG trên Windows, dùng iMazing HEIC Converter hoặc ImageMagick, rồi chạy lại photos:upload."
    );
    lines.push("");
    for (const img of unsupported) {
      lines.push(`- \`${img.relativePath}\``);
    }
    lines.push("");
  }

  lines.push("## Xác nhận bảo mật", "");
  lines.push("- ✅ Không có ảnh gốc nào bị xóa");
  lines.push("- ✅ Không có API secret nào được ghi vào source code");
  lines.push("- ✅ Không có GPS hay thông tin nhạy cảm trong manifest");
  lines.push("- ✅ Đường dẫn tuyệt đối của máy không xuất hiện trong manifest");
  lines.push("");

  return lines.join("\n");
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("\n🌄 Upload ảnh chuyến đi Đà Lạt lên Cloudinary\n");

  await loadEnv();
  const sourceDir = await validateEnvironment();
  await acquireLock();

  process.on("SIGINT", async () => {
    await releaseLock();
    console.log("\n\n⚠ Đã hủy. Lock file đã được giải phóng.\n");
    process.exit(0);
  });

  try {
    // 1. Quét ảnh
    console.log(`📁 Đang quét thư mục: ${sourceDir}`);
    const allFiles = await scanDirectory(sourceDir);
    console.log(`   Tìm thấy ${allFiles.length} file ảnh\n`);

    const supportedFiles = allFiles.filter((f) => {
      const ext = extname(f).toLowerCase();
      return SUPPORTED_EXTENSIONS.has(ext);
    });
    const heicFiles = allFiles.filter((f) => {
      const ext = extname(f).toLowerCase();
      return HEIC_EXTENSIONS.has(ext);
    });

    if (supportedFiles.length === 0 && heicFiles.length === 0) {
      console.log("ℹ️  Không tìm thấy ảnh nào. Kiểm tra lại TRIP_PHOTOS_SOURCE.\n");
      await releaseLock();
      return;
    }

    console.log(`   Hỗ trợ: ${supportedFiles.length} file`);
    if (heicFiles.length > 0) {
      console.log(`   HEIC/HEIF (chưa hỗ trợ trực tiếp): ${heicFiles.length} file`);
    }
    console.log();

    // 2. Tính hash
    console.log("🔐 Đang tính hash để phát hiện file trùng...");
    let hashCount = 0;
    const fileInfos = await processInBatches(
      supportedFiles,
      async (filePath) => {
        const contentHash = await hashFile(filePath);
        const fileStat = await stat(filePath);
        hashCount++;
        progress(hashCount, supportedFiles.length, basename(filePath));
        return {
          filePath,
          contentHash,
          size: fileStat.size,
          relativePath: relative(sourceDir, filePath).replace(/\\/g, "/"),
        };
      },
      HASH_CONCURRENCY,
    );
    console.log("\n   Hoàn thành.\n");

    // 3. Phát hiện ảnh trùng
    const hashToFirst = new Map();
    const duplicateMap = new Map();
    for (const info of fileInfos) {
      if (hashToFirst.has(info.contentHash)) {
        duplicateMap.set(info.filePath, hashToFirst.get(info.contentHash));
      } else {
        hashToFirst.set(info.contentHash, info.filePath);
      }
    }
    if (duplicateMap.size > 0) {
      console.log(`⚠ Phát hiện ${duplicateMap.size} ảnh trùng lặp (sẽ ghi vào báo cáo)\n`);
    }

    // 4. Khởi tạo Cloudinary
    console.log("☁️  Đang kết nối Cloudinary...");
    const cloudinary = await initCloudinary();
    try {
      await cloudinary.api.ping();
      console.log("   Kết nối thành công.\n");
    } catch {
      console.error("❌ Không kết nối được Cloudinary. Kiểm tra API credentials.\n");
      await releaseLock();
      process.exit(1);
    }

    // 5. Đọc overrides
    const overrides = await loadOverrides();

    // 6. Đọc manifest hiện tại để biết ảnh nào đã upload
    const existingManifest = await loadExistingManifest();
    const existingById = new Map(
      (existingManifest?.images ?? []).map((img) => [img.id, img])
    );

    // 7. Upload
    console.log(`📤 Đang upload ${supportedFiles.length} ảnh lên Cloudinary...\n`);

    const stats = {
      totalScanned: allFiles.length,
      totalSupported: supportedFiles.length,
      totalHeic: heicFiles.length,
      uploaded: 0,
      skipped: 0,
      duplicates: 0,
      failed: 0,
      totalInManifest: 0,
    };

    const resultImages = [];
    let uploadCount = 0;

    // Xử lý HEIC (không upload, chỉ ghi báo cáo)
    for (const filePath of heicFiles) {
      resultImages.push({
        id: "heic-" + createHash("sha256").update(filePath).digest("hex").slice(0, 24),
        publicId: "",
        secureUrl: "",
        width: 0,
        height: 0,
        aspectRatio: 1,
        orientation: "landscape",
        capturedAt: null,
        capturedAtSource: "unknown",
        originalFileName: basename(filePath),
        relativePath: relative(sourceDir, filePath).replace(/\\/g, "/"),
        bytes: 0,
        cloudinaryBytes: 0,
        automaticChapter: "unassigned",
        status: "unsupported",
        duplicateOf: null,
      });
    }

    // Upload ảnh hợp lệ
    await processInBatches(
      fileInfos,
      async (info) => {
        const { filePath, contentHash, size, relativePath } = info;
        const originalFileName = basename(filePath);
        uploadCount++;

        const isDuplicate = duplicateMap.has(filePath);
        const duplicateOriginalPath = isDuplicate ? duplicateMap.get(filePath) : null;
        const duplicateOriginalRelative = duplicateOriginalPath
          ? relative(sourceDir, duplicateOriginalPath).replace(/\\/g, "/")
          : null;

        const publicId = makePublicId(relativePath, contentHash);
        const stableId = makeStableId(relativePath);

        progress(uploadCount, supportedFiles.length, originalFileName);

        // Kiểm tra xem đã có trong manifest cũ chưa
        const existing = existingById.get(stableId);

        if (isDuplicate) {
          // Ảnh trùng — không upload, ghi vào manifest với duplicateOf
          const originalId = makeStableId(duplicateOriginalRelative);
          stats.duplicates++;
          const entry = {
            id: stableId,
            publicId: makePublicId(duplicateOriginalRelative ?? relativePath, contentHash),
            secureUrl: existing?.secureUrl ?? "",
            width: existing?.width ?? 0,
            height: existing?.height ?? 0,
            aspectRatio: existing?.aspectRatio ?? 1,
            orientation: existing?.orientation ?? "landscape",
            capturedAt: existing?.capturedAt ?? null,
            capturedAtSource: existing?.capturedAtSource ?? "unknown",
            originalFileName,
            relativePath,
            bytes: size,
            cloudinaryBytes: existing?.cloudinaryBytes ?? 0,
            automaticChapter: existing?.automaticChapter ?? "unassigned",
            status: "duplicate",
            duplicateOf: originalId,
          };
          resultImages.push(entry);
          return;
        }

        // Đọc metadata EXIF
        const metadata = await getImageMetadata(filePath);
        const chapter = overrides.get(stableId)?.chapter
          ?? inferChapter(metadata.capturedAt, relativePath);

        // Kiểm tra tồn tại trên Cloudinary
        let cloudinaryInfo = null;
        try {
          cloudinaryInfo = await checkAssetExists(cloudinary, publicId);
        } catch (error) {
          console.warn(`\n⚠ Không kiểm tra được ${originalFileName}: ${error.message}`);
        }

        if (cloudinaryInfo?.exists) {
          stats.skipped++;
          const aspectRatio = cloudinaryInfo.height > 0
            ? Math.round((cloudinaryInfo.width / cloudinaryInfo.height) * 1000000) / 1000000
            : 1;
          resultImages.push({
            id: stableId,
            publicId,
            secureUrl: cloudinaryInfo.secureUrl,
            width: cloudinaryInfo.width,
            height: cloudinaryInfo.height,
            aspectRatio,
            orientation: inferOrientation(cloudinaryInfo.width, cloudinaryInfo.height),
            capturedAt: metadata.capturedAt,
            capturedAtSource: metadata.capturedAtSource,
            originalFileName,
            relativePath,
            bytes: size,
            cloudinaryBytes: cloudinaryInfo.bytes,
            automaticChapter: chapter,
            status: "skipped",
            duplicateOf: null,
          });
          return;
        }

        // Upload lên Cloudinary
        try {
          const uploadResult = await uploadImage(cloudinary, filePath, publicId, {
            originalFileName,
            capturedAt: metadata.capturedAt,
          });
          stats.uploaded++;
          const aspectRatio = uploadResult.height > 0
            ? Math.round((uploadResult.width / uploadResult.height) * 1000000) / 1000000
            : 1;
          resultImages.push({
            id: stableId,
            publicId,
            secureUrl: uploadResult.secureUrl,
            width: uploadResult.width,
            height: uploadResult.height,
            aspectRatio,
            orientation: inferOrientation(uploadResult.width, uploadResult.height),
            capturedAt: metadata.capturedAt,
            capturedAtSource: metadata.capturedAtSource,
            originalFileName,
            relativePath,
            bytes: size,
            cloudinaryBytes: uploadResult.cloudinaryBytes,
            automaticChapter: chapter,
            status: "uploaded",
            duplicateOf: null,
          });
        } catch (error) {
          stats.failed++;
          console.warn(`\n⚠ Upload thất bại: ${originalFileName} — ${error.message}`);
          resultImages.push({
            id: stableId,
            publicId,
            secureUrl: "",
            width: 0,
            height: 0,
            aspectRatio: 1,
            orientation: "landscape",
            capturedAt: metadata.capturedAt,
            capturedAtSource: metadata.capturedAtSource,
            originalFileName,
            relativePath,
            bytes: size,
            cloudinaryBytes: 0,
            automaticChapter: chapter,
            status: "failed",
            duplicateOf: null,
            _error: error.message,
          });
        }
      },
      UPLOAD_CONCURRENCY,
    );

    console.log("\n");

    // 8. Tạo manifest
    // Hoàn thiện metadata của bản trùng từ asset gốc sau khi toàn bộ batch đã
    // upload xong. Điều này tránh race condition khi hai file trùng cùng batch.
    const resultById = new Map(resultImages.map((image) => [image.id, image]));
    for (const image of resultImages) {
      if (image.status !== "duplicate" || !image.duplicateOf) continue;
      const original = resultById.get(image.duplicateOf);
      if (!original?.secureUrl) continue;
      image.publicId = original.publicId;
      image.secureUrl = original.secureUrl;
      image.width = original.width;
      image.height = original.height;
      image.aspectRatio = original.aspectRatio;
      image.orientation = original.orientation;
      image.cloudinaryBytes = original.cloudinaryBytes;
      image.capturedAt = image.capturedAt ?? original.capturedAt;
      image.capturedAtSource =
        image.capturedAtSource === "unknown"
          ? original.capturedAtSource
          : image.capturedAtSource;
    }

    const manifestImages = resultImages
      .filter(
        (img) =>
          img.status !== "failed" &&
          img.status !== "unsupported" &&
          Boolean(img.secureUrl),
      )
      .map((img) => {
        // Loại bỏ field nội bộ _error trước khi đưa vào manifest public
        if ("_error" in img) {
          const clean = { ...img };
          delete clean._error;
          return clean;
        }
        return img;
      });

    // Không loại asset khỏi manifest chỉ vì file local tạm thời vắng mặt.
    // Script này không triển khai đồng bộ xóa.
    const currentIds = new Set(manifestImages.map((image) => image.id));
    for (const previous of existingManifest?.images ?? []) {
      if (!currentIds.has(previous.id) && previous.secureUrl) {
        manifestImages.push(previous);
      }
    }

    if (
      supportedFiles.length > 0 &&
      manifestImages.length === 0 &&
      (existingManifest?.images.length ?? 0) > 0
    ) {
      throw new Error(
        "Không có ảnh hợp lệ sau upload; từ chối ghi đè manifest đang có.",
      );
    }

    stats.totalInManifest = manifestImages.length;

    const manifest = {
      version: MANIFEST_VERSION,
      generatedAt: new Date().toISOString(),
      totalImages: manifestImages.length,
      images: manifestImages,
    };

    // Đảm bảo thư mục output tồn tại
    await mkdir(resolve(MANIFEST_OUTPUT, ".."), { recursive: true });
    await writeFile(MANIFEST_OUTPUT, JSON.stringify(manifest, null, 2), "utf-8");
    console.log(`✅ Đã tạo manifest: public/data/trip-images.json (${manifestImages.length} ảnh)`);

    // 9. Tạo báo cáo
    const report = generateReport(stats, resultImages, sourceDir);
    await writeFile(REPORT_OUTPUT, report, "utf-8");
    console.log("✅ Đã tạo báo cáo: CLOUDINARY_UPLOAD_REPORT.md");

    // 10. Tóm tắt
    console.log("\n📊 Tóm tắt:");
    console.log(`   Upload thành công: ${stats.uploaded}`);
    console.log(`   Đã tồn tại (bỏ qua): ${stats.skipped}`);
    console.log(`   Ảnh trùng: ${stats.duplicates}`);
    console.log(`   Ảnh lỗi: ${stats.failed}`);
    if (stats.totalHeic > 0) {
      console.log(`   HEIC/HEIF (cần chuyển đổi thủ công): ${stats.totalHeic}`);
    }
    console.log(`   Tổng trong manifest: ${stats.totalInManifest}`);
    console.log();

    if (stats.failed > 0) {
      console.log(`⚠ ${stats.failed} ảnh gặp lỗi. Xem chi tiết trong CLOUDINARY_UPLOAD_REPORT.md`);
    } else {
      console.log("🎉 Hoàn thành! Chạy npm run dev để kiểm tra gallery.\n");
    }

  } finally {
    await releaseLock();
  }
}

main().catch(async (error) => {
  await releaseLock().catch(() => {});
  console.error("\n❌ Lỗi nghiêm trọng:", error.message);
  process.exit(1);
});

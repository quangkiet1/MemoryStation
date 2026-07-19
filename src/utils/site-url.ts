export function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelHost = (
    process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL
  )?.trim();
  const vercelUrl = vercelHost
    ? /^https?:\/\//i.test(vercelHost)
      ? vercelHost
      : `https://${vercelHost}`
    : undefined;
  const siteUrl = configuredUrl || vercelUrl || "http://localhost:3000";

  return siteUrl.replace(/\/+$/, "");
}

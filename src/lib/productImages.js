const allowedProductImageHosts = new Set([
  "images.unsplash.com",
  "plus.unsplash.com",
  "cdn.pixabay.com",
  "images.pexels.com",
]);

export function isAllowedProductImageUrl(value) {
  if (typeof value !== "string" || !value.trim()) return false;

  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    if (allowedProductImageHosts.has(url.hostname)) return true;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl) {
      const configuredUrl = new URL(supabaseUrl);
      return (
        url.hostname === configuredUrl.hostname &&
        url.pathname.startsWith("/storage/v1/object/public/products-image/")
      );
    }
    return false;
  } catch {
    return false;
  }
}

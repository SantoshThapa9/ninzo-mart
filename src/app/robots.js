export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: "https://geer.vercel.app/sitemap.xml",
    host: "https://geer.vercel.app",
  };
}

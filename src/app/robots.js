export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: "https://ninzomart.vercel.app/sitemap.xml",
    host: "https://ninzomart.vercel.app",
  };
}

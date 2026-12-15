export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/products/",
          "/products$",
          "/contact",
          "/seller/apply",
        ],
        disallow: [
          "/api/",
          "/account/",
          "/addresses/",
          "/admin/",
          "/cart",
          "/checkout/",
          "/login",
          "/orders/",
          "/profile/",
          "/reset-password/",
          "/seller/",
          "/wishlist",
          "/auth/",
        ],
      },
    ],
    sitemap: "https://ninzomart.vercel.app/sitemap.xml",
    host: "https://ninzomart.vercel.app",
  };
}

import connectDB from "@/lib/mongoose";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";

const siteUrl = "https://geer.vercel.app";

function absoluteImageUrl(image) {
  try {
    return new URL(image, siteUrl).toString();
  } catch (error) {
    console.warn("[sitemap] Skipping invalid product image URL", error);
    return null;
  }
}

export default async function sitemap() {
  await connectDB();
  const products = await Product.find(
    {},
    { slug: 1, updatedAt: 1, imageUrl: 1, image: 1 },
  ).lean();

  const productUrls = products.map((product) => {
    const identifier = product.slug || product._id.toString();
    const images = [product.imageUrl, product.image]
      .filter(Boolean)
      .map(absoluteImageUrl)
      .filter(Boolean);

    return {
      url: `${siteUrl}/products/${encodeURIComponent(identifier)}`,
      ...(product.updatedAt ? { lastModified: product.updatedAt } : {}),
      changeFrequency: "weekly",
      priority: 0.7,
      ...(images.length ? { images: [...new Set(images)] } : {}),
    };
  });

  return [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/products`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/contact`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    ...productUrls,
  ];
}

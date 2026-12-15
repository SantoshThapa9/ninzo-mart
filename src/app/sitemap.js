import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const siteUrl = "https://ninzomart.vercel.app";

function absoluteImageUrl(image) {
  try {
    return new URL(image, siteUrl).toString();
  } catch (error) {
    console.warn("[sitemap] Skipping invalid product image URL", error);
    return null;
  }
}

export default async function sitemap() {
  const supabase = await createClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("id,slug,updated_at,image_url,image");
  if (error) throw error;

  const productUrls = (products || []).map((product) => {
    const identifier = product.slug || product.id;
    const images = [product.image_url, product.image]
      .filter(Boolean)
      .map(absoluteImageUrl)
      .filter(Boolean);

    return {
      url: `${siteUrl}/products/${encodeURIComponent(identifier)}`,
      ...(product.updated_at ? { lastModified: product.updated_at } : {}),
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
    ...[
      "clothing",
      "electronics",
      "jewelry",
      "footwear",
      "kitchen",
      "beauty",
    ].map((category) => ({
      url: `${siteUrl}/products/${category}`,
      changeFrequency: "daily",
      priority: 0.8,
    })),
    {
      url: `${siteUrl}/contact`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${siteUrl}/seller/apply`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    ...productUrls,
  ];
}

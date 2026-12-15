import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

export function getDemoProductUuid(productId) {
  const hex = createHash("sha256").update(`ninzo-demo:${productId}`).digest("hex");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `4${hex.slice(13, 16)}`,
    `${((parseInt(hex.slice(16, 18), 16) & 0x3f) | 0x80).toString(16).padStart(2, "0")}${hex.slice(18, 20)}`,
    hex.slice(20, 32),
  ].join("-");
}

export async function ensureDemoProductInDatabase(demoProduct) {
  const admin = createAdminClient();

  const { data: seller, error: sellerError } = await admin
    .from("profiles")
    .select("id")
    .eq("account_type", "seller")
    .eq("is_suspended", false)
    .limit(1)
    .maybeSingle();
  if (sellerError) throw sellerError;

  let sellerId = seller?.id;
  if (!sellerId) {
    const { data: fallbackProfile, error: profileError } = await admin
      .from("profiles")
      .select("id")
      .limit(1)
      .maybeSingle();
    if (profileError) throw profileError;
    sellerId = fallbackProfile?.id;
  }
  if (!sellerId) {
    throw new Error("A seller or customer profile is required before saving demo products.");
  }

  const id = getDemoProductUuid(demoProduct.id);
  const primaryImage =
    demoProduct.imageUrl || demoProduct.image || demoProduct.images?.[0] || "";
  const images = [...new Set(
    [primaryImage, ...(demoProduct.images || [])].filter(Boolean),
  )].slice(0, 8);

  const { data, error } = await admin
    .from("products")
    .upsert(
      {
        id,
        seller_id: sellerId,
        name: demoProduct.name,
        slug: `demo-${demoProduct.id}`,
        price: Number(demoProduct.price || demoProduct.mrp || 0),
        new_price:
          demoProduct.newPrice == null ? null : Number(demoProduct.newPrice),
        image_url: primaryImage,
        image: primaryImage,
        images,
        description: demoProduct.description || "",
        category: demoProduct.category || "All",
        series: demoProduct.series || "Everyday",
        collection: demoProduct.collection || demoProduct.series || "Classic",
        in_stock: true,
        rating: Number(demoProduct.rating || 0),
        review_count: Number(demoProduct.reviewCount || 0),
      },
      { onConflict: "id" },
    )
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

export const productColumns =
  "id,seller_id,seller:profiles!products_seller_id_fkey(id,name,image,store_name,store_description),slug,name,price,new_price,image_url,image,images,description,category,series,collection,in_stock,rating,review_count,created_at,updated_at";

export const productCategoryFilters = {
  Clothing: ["Clothing", "Clothes", "Apparel"],
  Electronics: ["Electronics", "Gadgets"],
  Jewelry: [
    "Jewelry",
    "Rings",
    "Earrings",
    "Earring",
    "Necklace",
    "Necklaces",
    "Bracelets",
    "Anklets",
    "Pendants",
    "Nose Pins",
    "Mangalsutra",
    "Chains",
    "Bangles",
  ],
  Footwear: ["Footwear", "Shoes", "Sneakers", "Sandals", "Boots"],
  Kitchen: ["Kitchen", "Kitchenware", "Cookware", "Tableware", "Utensils"],
  Beauty: ["Beauty", "Skincare", "Makeup", "Cosmetics", "Personal Care"],
};

export function normalizeProduct(product = {}) {
  const imageCandidates = [product.image_url, product.image]
    .concat(Array.isArray(product.images) ? product.images : [])
    .filter(Boolean);

  return {
    ...product,
    _id: product.id,
    sellerId: product.seller_id,
    seller: product.seller || null,
    newPrice: product.new_price == null ? undefined : Number(product.new_price),
    imageUrl: imageCandidates[0] || "",
    images: imageCandidates,
    category: product.category || "All",
    series: product.series || product.collection || "Classic",
    inStock: product.in_stock ?? true,
    stockQuantity: Number(product.stock_quantity ?? 1),
    reviewCount: Number(product.review_count ?? 0),
    createdAt: product.created_at,
    updatedAt: product.updated_at,
    price: Number(product.price ?? 0),
    rating: Number(product.rating ?? 0),
  };
}

const STORAGE_KEY = "ninzo.recently-viewed-products";
const MAX_RECENT_PRODUCTS = 12;

function getProductId(product) {
  return product?.id || product?._id || product?.slug;
}

function toProductSnapshot(product) {
  const id = getProductId(product);
  if (!id || !product?.name) return null;

  return {
    id: String(id),
    name: String(product.name),
    category: String(product.category || "Product"),
    imageUrl: String(product.imageUrl || product.image || ""),
    price: Number(product.price ?? product.mrp ?? 0),
    newPrice:
      product.newPrice == null && product.sellingPrice == null
        ? null
        : Number(product.newPrice ?? product.sellingPrice),
    viewedAt: Date.now(),
  };
}

export function getRecentlyViewedProducts() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const products = JSON.parse(stored);
    if (!Array.isArray(products)) {
      throw new Error("Recently viewed products are not a list");
    }

    return products
      .filter(
        (product) =>
          product &&
          typeof product.id === "string" &&
          typeof product.name === "string",
      )
      .slice(0, MAX_RECENT_PRODUCTS);
  } catch (error) {
    console.error("Could not read recently viewed products:", error);
    return [];
  }
}

export function rememberRecentlyViewedProduct(product) {
  const snapshot = toProductSnapshot(product);
  if (!snapshot) return;

  try {
    const products = getRecentlyViewedProducts().filter(
      (item) => item.id !== snapshot.id,
    );
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([snapshot, ...products].slice(0, MAX_RECENT_PRODUCTS)),
    );
  } catch (error) {
    console.error("Could not save recently viewed product:", error);
  }
}

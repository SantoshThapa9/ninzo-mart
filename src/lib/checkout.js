export class CheckoutInputError extends Error {}
import { demoProducts } from "@/lib/demoProducts";

export function getEffectivePrice(product) {
  const price = Number(product.price);
  const saleValue = product.newPrice ?? product.new_price;
  const salePrice = saleValue == null ? null : Number(saleValue);
  return salePrice !== null && salePrice < price ? salePrice : price;
}

const isUuid = (value) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );

export function normalizeCheckoutItems(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
    throw new CheckoutInputError("Cart must contain between 1 and 100 items");
  }

  const normalized = items.map((item) => {
    const productId = item?.productId || item?.id;
    const demoProduct = demoProducts.find(
      (product) =>
        product.id === productId ||
        product._id === productId ||
        product.slug === productId,
    );

    if (demoProduct || item?.isDemo) {
      const quantity = Number(item?.quantity ?? 1);
      return {
        productId: demoProduct?.id || productId,
        quantity,
        isDemo: true,
        name: demoProduct?.name || item?.name || "Project test product",
        price: demoProduct ? getEffectivePrice(demoProduct) : Number(item?.price || 0),
        imageUrl: demoProduct?.imageUrl || item?.imageUrl || "",
      };
    }

    return {
      productId,
      quantity: Number(item?.quantity ?? 1),
    };
  });
  if (
    normalized.some(
      (item) =>
        (!item.isDemo && !isUuid(item.productId)) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 1000,
    )
  ) {
    throw new CheckoutInputError("Cart contains invalid items");
  }
  return normalized;
}

export async function calculateCheckoutTotal(supabase, items) {
  const normalizedItems = normalizeCheckoutItems(items);
  const demoItems = normalizedItems.filter((item) => item.isDemo);
  const productIds = [
    ...new Set(
      normalizedItems
        .filter((item) => !item.isDemo)
        .map((item) => item.productId),
    ),
  ];

  if (demoItems.length === 0 && productIds.length === 0) {
    throw new CheckoutInputError("Cart contains invalid items");
  }

  let products = [];
  if (productIds.length > 0) {
    const { data: fetchedProducts, error } = await supabase
      .from("products")
      .select("id,price,new_price")
      .in("id", productIds);
    if (error) throw error;
    products = fetchedProducts || [];
  }

  const productsById = new Map((products || []).map((product) => [product.id, product]));
  if (
    productIds.some((id) => {
      const product = productsById.get(id);
      return !product;
    })
  ) {
    throw new CheckoutInputError("One or more products are unavailable");
  }

  const totalPaise =
    normalizedItems.reduce((sum, item) => {
      if (item.isDemo) {
        return sum + Math.round(Number(item.price) * 100) * item.quantity;
      }
      const product = productsById.get(item.productId);
      return sum + Math.round(getEffectivePrice(product) * 100) * item.quantity;
    }, 0);
  if (!Number.isSafeInteger(totalPaise)) {
    throw new CheckoutInputError("The order total is too large");
  }

  return {
    items: normalizedItems,
    total: totalPaise / 100,
    totalPaise,
  };
}

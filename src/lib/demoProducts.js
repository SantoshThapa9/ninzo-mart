import clothing from "@/data/demoCatalog/clothing.json";
import electronics from "@/data/demoCatalog/electronics.json";
import jewelry from "@/data/demoCatalog/jewelry.json";
import footwear from "@/data/demoCatalog/footwear.json";
import kitchen from "@/data/demoCatalog/kitchen.json";
import beauty from "@/data/demoCatalog/beauty.json";

function prepareDemoProducts(items) {
  return items.map((item) => {
    const id = item.id;
    const mrp = Number(item.mrp) || 0;
    const sellingPrice = Number(item.sellingPrice) || mrp;
    const boughtCount = Number(item.boughtCount) || 0;
    const reviewCount = Math.round(boughtCount * 0.6);
    const discountPercentage =
      mrp > 0 && sellingPrice < mrp
        ? Math.round(((mrp - sellingPrice) / mrp) * 100)
        : 0;

    return {
      ...item,
      id,
      _id: id,
      mrp,
      sellingPrice,
      price: mrp,
      description:
        item.description || `${item.name}, listed by ${item.sellerName}.`,
      sellerId: null,
      seller: {
        name: item.sellerName,
        store_name: `${item.sellerName}'s Finds`,
      },
      imageUrl: item.imageUrl,
      discountPercentage,
      newPrice: sellingPrice < mrp ? sellingPrice : null,
      series: "Everyday",
      rating: Number(item.averageRating) || 0,
      reviewCount,
      inStock: true,
      stockQuantity: Math.max(Number(item.stockQuantity) || 0, 1),
      isDemo: true,
    };
  });
}

export const demoProducts = [
  ...prepareDemoProducts(clothing),
  ...prepareDemoProducts(electronics),
  ...prepareDemoProducts(jewelry),
  ...prepareDemoProducts(footwear),
  ...prepareDemoProducts(kitchen),
  ...prepareDemoProducts(beauty),
];

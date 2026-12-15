import { redirect } from "next/navigation";
import ProductsCatalog from "./Catalog";

const categoryRoutes = {
  clothing: "/products/clothing",
  electronics: "/products/electronics",
  jewelry: "/products/jewelry",
  footwear: "/products/footwear",
  kitchen: "/products/kitchen",
  beauty: "/products/beauty",
};

export default async function ProductsIndexPage({ searchParams }) {
  const { category, maxPrice, minRating, sort } = searchParams
    ? await searchParams
    : {};
  const requestedCategory = Array.isArray(category) ? category[0] : category;
  const normalizedCategory =
    typeof requestedCategory === "string"
      ? requestedCategory.toLowerCase()
      : "";
  if (categoryRoutes[normalizedCategory]) {
    redirect(categoryRoutes[normalizedCategory]);
  }

  const requestedMaxPrice = Array.isArray(maxPrice) ? maxPrice[0] : maxPrice;
  const requestedMinRating = Array.isArray(minRating)
    ? minRating[0]
    : minRating;
  const requestedSort = Array.isArray(sort) ? sort[0] : sort;
  const priceRangesByMaximum = {
    99: "Under ₹99",
    499: "Under ₹499",
    999: "Under ₹999",
    4999: "Under ₹4,999",
  };
  const initialPriceRange =
    priceRangesByMaximum[requestedMaxPrice] || "Any price";
  const initialMinimumRating = ["2", "3", "4"].includes(requestedMinRating)
    ? requestedMinRating
    : "";
  const initialSortOrder =
    requestedSort === "topSales" ? requestedSort : "newest";

  return (
    <ProductsCatalog
      initialCategory="All"
      initialMinimumRating={initialMinimumRating}
      initialPriceRange={initialPriceRange}
      initialSortOrder={initialSortOrder}
    />
  );
}

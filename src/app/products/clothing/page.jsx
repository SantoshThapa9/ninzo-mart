import ProductsCatalog from "../Catalog";

export const metadata = {
  title: "Clothing",
  description: "Shop clothing from independent marketplace sellers.",
};

export default function ClothingProductsPage() {
  return <ProductsCatalog initialCategory="Clothing" />;
}

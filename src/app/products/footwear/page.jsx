import ProductsCatalog from "../Catalog";

export const metadata = {
  title: "Footwear",
  description: "Shop shoes, sneakers, and sandals from independent sellers.",
};

export default function FootwearProductsPage() {
  return <ProductsCatalog initialCategory="Footwear" />;
}

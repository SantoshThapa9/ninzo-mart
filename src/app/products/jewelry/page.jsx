import ProductsCatalog from "../Catalog";

export const metadata = {
  title: "Jewelry",
  description: "Shop jewelry from independent marketplace sellers.",
};

export default function JewelryProductsPage() {
  return <ProductsCatalog initialCategory="Jewelry" />;
}

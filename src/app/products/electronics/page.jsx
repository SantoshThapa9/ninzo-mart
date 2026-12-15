import ProductsCatalog from "../Catalog";

export const metadata = {
  title: "Electronics",
  description: "Shop electronics from independent marketplace sellers.",
};

export default function ElectronicsProductsPage() {
  return <ProductsCatalog initialCategory="Electronics" />;
}

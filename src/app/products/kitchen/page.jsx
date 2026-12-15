import ProductsCatalog from "../Catalog";

export const metadata = {
  title: "Kitchen",
  description: "Shop kitchenware and cookware from independent sellers.",
};

export default function KitchenProductsPage() {
  return <ProductsCatalog initialCategory="Kitchen" />;
}

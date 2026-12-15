import ProductsCatalog from "../Catalog";

export const metadata = {
  title: "Beauty",
  description: "Shop beauty and skincare products from independent sellers.",
};

export default function BeautyProductsPage() {
  return <ProductsCatalog initialCategory="Beauty" />;
}

import { createClient } from "@/lib/supabase/server";
import { normalizeProduct, productColumns } from "@/lib/products";
import { demoProducts } from "@/lib/demoProducts";

export async function generateMetadata({ params }) {
  const { id } = await params;
  let product =
    demoProducts.find(
      (item) => item.id === id || item._id === id || item.slug === id,
    ) || null;

  if (!product) {
    const supabase = await createClient();
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        id,
      );
    let result = isUuid
      ? await supabase
          .from("products")
          .select(productColumns)
          .eq("id", id)
          .maybeSingle()
      : await supabase
          .from("products")
          .select(productColumns)
          .eq("slug", id)
          .maybeSingle();
    if (result.error) throw result.error;
    if (!result.data && !isUuid) {
      result = await supabase
        .from("products")
        .select(productColumns)
        .eq("name", id)
        .limit(1)
        .maybeSingle();
      if (result.error) throw result.error;
    }
    product = result.data ? normalizeProduct(result.data) : null;
  }

  if (!product) {
    return {
      title: "Product Not Found",
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const identifier = product.slug || product._id;
  const description =
    product.description?.trim() ||
    `Shop ${product.name} from ${product.seller?.store_name || "an independent seller"} on Ninzo Mart, a multi-vendor marketplace.`;
  const image =
    product.imageUrl || product.image || product.images?.[0] || undefined;
  const title = `${product.name} | ${product.category || "Ninzo Mart"}`;
  const canonical = `/products/${encodeURIComponent(identifier)}`;

  return {
    title,
    description: description.slice(0, 160),
    alternates: {
      canonical,
    },
    openGraph: {
      type: "website",
      title,
      description: description.slice(0, 160),
      url: canonical,
      ...(image ? { images: [{ url: image, alt: product.name }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description: description.slice(0, 160),
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default function ProductLayout({ children }) {
  return children;
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProductImage from "@/app/components/ProductImage";
import { normalizeProduct, productColumns } from "@/lib/products";
import styles from "@/app/products/products.module.scss";

const isUuid = (value) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );

export default async function SellerStorePage({ params }) {
  const { sellerId } = await params;
  if (!isUuid(sellerId)) notFound();

  const supabase = await createClient();
  const { data: store, error: storeError } = await supabase
    .from("profiles")
    .select("id,name,store_name,store_description,image")
    .eq("id", sellerId)
    .eq("account_type", "seller")
    .maybeSingle();
  if (storeError) {
    console.error("Could not load seller storefront:", storeError);
    throw new Error("Could not load seller storefront");
  }
  if (!store) notFound();

  const { data: rows, error: productsError } = await supabase
    .from("products")
    .select(productColumns)
    .eq("seller_id", sellerId)
    .order("created_at", { ascending: false });
  if (productsError) {
    console.error("Could not load seller listings:", productsError);
    throw new Error("Could not load seller listings");
  }
  const products = (rows || []).map(normalizeProduct);

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <h1>{store.store_name || store.name}</h1>
        {store.store_description && <p>{store.store_description}</p>}
        <p>{products.length} marketplace listing{products.length === 1 ? "" : "s"}</p>
      </header>
      <section className={styles.productsGrid}>
        {products.map((product) => (
          <Link
            key={product._id}
            href={`/products/${product._id}`}
            className={styles.productCard}
          >
            <div className={styles.imageContainer}>
              <ProductImage
                src={product.imageUrl}
                alt={product.name}
                width={400}
                height={400}
              />
            </div>
            <div className={styles.productInfo}>
              <p className={styles.pName}>{product.name}</p>
              <p className={styles.detail}>{product.category}</p>
              <span className={styles.series}>{product.series}</span>
              <div className={styles.productPrice}>
                MRP: ₹{" "}
                {product.newPrice != null && product.newPrice < product.price
                  ? product.newPrice
                  : product.price}
              </div>
            </div>
          </Link>
        ))}
      </section>
      {products.length === 0 && <p>This store has no active listings.</p>}
    </main>
  );
}

import Link from "next/link";
import Image from "next/image";
import clsx from "clsx";
import connectDB from "@/lib/mongoose";
import Product from "@/models/Product";
import styles from "../page.module.scss";
import productStyles from "./productRow.module.scss";

const productFields =
  "_id slug name imageUrl image images price newPrice category series collection";

async function getProducts() {
  try {
    await connectDB();

    const [featured, newest] = await Promise.all([
      Product.find({})
        .select(productFields)
        .limit(6)
        .lean(),
      Product.find({})
        .select(productFields)
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    return {
      featured: featured.map(normalizeProduct),
      newest: newest.map(normalizeProduct),
    };
  } catch (error) {
    console.error("Failed to load homepage products:", error);
    return { featured: [], newest: [] };
  }
}

function normalizeProduct(product) {
  return {
    ...product,
    _id: product._id.toString(),
    imageUrl:
      product.imageUrl || product.image || product.images?.[0] || "",
    category: product.category || "All",
    series: product.series || product.collection || "Classic",
  };
}

export default async function HomepageProductSections() {
  const { featured, newest } = await getProducts();

  return (
    <>
      <div className={styles.productForHover}>
        <h3 className={styles.sectionTitle}>Featured Products</h3>
        <section className={productStyles.productRow}>
          {featured.map((product) => (
            <Link
              href={`/products/${product._id || product.slug || encodeURIComponent(product.name)}`}
              key={product._id}
              className={productStyles.productCard}
            >
              <div>
                <Image
                  src={product.imageUrl || "/image/imageFail.jpg"}
                  alt={product.name || "product"}
                  width={400}
                  height={400}
                  className={productStyles.productImage}
                />
              </div>
              <h4>{product.name}</h4>
              <span>{product.series}</span>
              <span className={productStyles.category}>{product.category}</span>
              <p>
                MRP: ₹{" "}
                {product.newPrice && product.newPrice < product.price
                  ? product.newPrice
                  : product.price}
              </p>
            </Link>
          ))}
        </section>
      </div>
      <div className={styles.productForHover}>
        <h3 className={styles.sectionTitle}>New Arrivals</h3>
        <section
          className={clsx(productStyles.featuredProducts99, styles.newArrivals)}
        >
          <div className={productStyles.productRow}>
            {newest.map((product) => (
              <div
                key={product._id}
                className={clsx(productStyles.productCard, styles.card)}
              >
                <Link href={`/products/${product._id}`}>
                  <div>
                    <Image
                      src={product.imageUrl || "/image/imageFail.jpg"}
                      alt={product.name}
                      width={400}
                      height={400}
                    />
                  </div>
                  <h4>{product.name}</h4>
                  <span>{product.category}</span>
                  <p>MRP: ₹{product.newPrice || product.price}.00</p>
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

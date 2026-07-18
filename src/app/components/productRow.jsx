import styles from "./productRow.module.scss";
import Link from "next/link";
import { useEffect, useState } from "react";
import Image from "next/image";
import axios from "axios";
const featuredProducts = () => {
  const [products, setProducts] = useState([]);

  const getProducts = async () => {
    try {
      const res = await axios.get("/api/products?limit=6");
      const data = await res.data;
      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch (error) {
      console.log(error);
      console.error(
        "Failed to load featured products:",
        error.message || error,
      );
    }
  };

  useEffect(() => {
    getProducts();
  }, []);

  return (
    <section className={styles.productRow}>
      {Array.isArray(products) &&
        products.map((p, idx) => (
          <Link
            href={`/products/${p._id || p.slug || encodeURIComponent(p.name)}`}
            key={idx}
            className={styles.productCard}
          >
            <div>
              <Image
                src={
                  p.imageUrl ||
                  p.image ||
                  p.images?.[0] ||
                  "/image/imageFail.jpg"
                }
                alt={p.name || "product"}
                width={400}
                height={400}
                className={styles.productImage}
              />
            </div>
            <h4>{p.name}</h4>
            <span>{p.series}</span>
            <span className={styles.category}>{p.category}</span>
            <p>
              MRP: ₹ {p.newPrice && p.newPrice < p.price ? p.newPrice : p.price}
            </p>
          </Link>
        ))}
    </section>
  );
};

export default featuredProducts;

import styles from "./productRow.module.scss";
import Link from "next/link";
import { useEffect, useState } from "react";
import Image from "next/image";

const featuredProducts = () => {
  const [products, setProducts] = useState([]);

  const getProducts = async () => {
    const res = await fetch("/api/products");
    const data = await res.json();
    setProducts(data);
  };
  useEffect(() => {
    getProducts();
  }, []);

  return (
    <section className={styles.productRow}>
      {products.map((p) => (
        <Link
          href={`/products/${p._id}`}
          key={p._id}
          className={styles.productCard}
        >
          <div>
            <Image
              src={
                p.imageUrl ||
                "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b"
              }
              alt={"product"}
              width={400}
              height={400}
              className={styles.productImage}
            />
          </div>
          <h4>{p.name}</h4>
          <span>{p.collection}</span>
          <span className={styles.category}>{p.category}</span>
          <p>MRP: ₹ {p.price}.00</p>
        </Link>
      ))}
    </section>
  );
};

export default featuredProducts;

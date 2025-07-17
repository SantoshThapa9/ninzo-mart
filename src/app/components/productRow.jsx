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
      {products.map((p, id) => (
        <Link
          href={`/products/${p.id}`}
          key={id}
          className={styles.productCard}
        >
          <div>
            <Image
              src={p.imageUrl}
              alt={p.name}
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

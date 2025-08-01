"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import styles from "./orders.module.scss";

const OrderPage = () => {
  const params = useParams();
  const orderId = params?.id;
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const orderData = JSON.parse(localStorage.getItem("latestOrder"));
    if (orderData && orderData.id === orderId) {
      setOrder(orderData);
    }
  }, [orderId]);

  if (!order) return <div>Loading order...</div>;

  return (
    <div className={styles.cartPage}>
      <h2>Order Tracking</h2>
      <p>
        <strong>Order ID:</strong> {order.id}
      </p>
      <p>
        <strong>Status:</strong> {order.status}
      </p>
      <div className={styles.cartGrid}>
        {order.items.map((item, idx) => (
          <div key={item.id || idx} className={styles.cardCtn}>
            <Link href={`/products/${item.id}`} className={styles.detailCtn}>
              <div className={styles.imageCtn}>
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  width={400}
                  height={400}
                />
              </div>
              <div className={styles.itemDetailCtn}>
                <div className={styles.detail}>
                  <h3>{item.name}</h3>
                  <span>{item.category}</span>
                  <em>{item.collection}</em>
                  <p>{item.description}</p>
                </div>
                <p className={styles.price}>MRP : ₹{item.price}.00</p>
                <p>Quantity: {item.quantity}</p>
              </div>
            </Link>
          </div>
        ))}
      </div>
      <div className={styles.cartSummary}>
        <h2>Total: ₹{order.total?.toLocaleString("en-IN")}</h2>
      </div>
      <h3>Tracking Info</h3>
      <p>{order.tracking}</p>
    </div>
  );
};

export default OrderPage;

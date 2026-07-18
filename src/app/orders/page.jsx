"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { useSession } from "next-auth/react";
import styles from "./orders.module.scss";
import Button from "@/app/components/button/button";
import { Home, Package } from "lucide-react";

export default function OrdersPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/orders");
    }
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.id) {
      return;
    }

    const fetchOrders = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get(
          `/api/orders?userId=${session.user.id}`,
        );
        setOrders(Array.isArray(res.data.orders) ? res.data.orders : []);
      } catch (err) {
        setError(err?.response?.data?.error || "Failed to load orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [status, session?.user?.id]);

  if (status === "loading" || loading) {
    return (
      <div className={styles.cartPage}>
        <p>Loading orders...</p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  return (
    <div className={styles.cartPage}>
      <nav className={styles.breadcrumb}>
        <Link href="/">
          <Home size={18} />
          Home
        </Link>
        <span>/</span>
        <span>My Orders</span>
      </nav>

      <h2>My Orders</h2>

      {error && <p className={styles.errorText}>{error}</p>}

      {!error && orders.length === 0 && (
        <div className={styles.noOrderContainer}>
          <Package size={48} />
          <h2>No Orders Yet</h2>
          <p>When you place an order, it will appear here.</p>
          <div className={styles.noOrderActions}>
            <Link href="/products">
              <Button>Browse Products</Button>
            </Link>
          </div>
        </div>
      )}

      {orders.length > 0 && (
        <div className={styles.ordersList}>
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className={styles.orderListItem}
            >
              <div>
                <strong>Order #{order.id.slice(-8).toUpperCase()}</strong>
                <p>
                  {order.itemCount} item{order.itemCount !== 1 ? "s" : ""} · ₹
                  {order.total?.toLocaleString("en-IN")}
                </p>
                {order.paymentId && (
                  <p className={styles.paymentMeta}>
                    Payment ID: {order.paymentId}
                  </p>
                )}
              </div>
              <div className={styles.orderListMeta}>
                <span className={styles.statusBadge}>{order.status}</span>
                <span>
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString("en-IN")
                    : ""}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

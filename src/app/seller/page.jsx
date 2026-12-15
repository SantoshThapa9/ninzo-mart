"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeIndianRupee,
  ClipboardList,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import Swal from "sweetalert2";
import { useSupabaseAuth } from "@/lib/supabase/AuthProvider";
import ProductImage from "@/app/components/ProductImage";
import styles from "./dashboard.module.scss";

const currency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function getMonthlySales(items) {
  const months = [];
  const now = new Date();
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    months.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: date.toLocaleDateString("en-IN", { month: "short" }),
      total: 0,
    });
  }

  const totalsByMonth = new Map(months.map((month) => [month.key, 0]));
  items.forEach((item) => {
    const createdAt = item.order?.created_at;
    if (!createdAt || ["cancelled", "canceled", "refunded"].includes(item.order?.status?.toLowerCase())) {
      return;
    }
    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime())) return;
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    if (totalsByMonth.has(key)) {
      totalsByMonth.set(key, totalsByMonth.get(key) + item.price * item.quantity);
    }
  });

  return months.map((month) => ({
    ...month,
    total: totalsByMonth.get(month.key) || 0,
  }));
}

function SalesChart({ data }) {
  const max = Math.max(...data.map((month) => month.total), 1);
  const points = data
    .map((month, index) => {
      const x = 28 + (index * 544) / Math.max(data.length - 1, 1);
      const y = 154 - (month.total / max) * 112;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className={styles.chartWrap}>
      <svg
        className={styles.chart}
        viewBox="0 0 600 200"
        role="img"
        aria-label="Gross sales over the last six months"
      >
        {[42, 98, 154].map((y) => (
          <line
            key={y}
            x1="20"
            x2="580"
            y1={y}
            y2={y}
            className={styles.gridLine}
          />
        ))}
        <polyline points={points} className={styles.chartLine} />
        {data.map((month, index) => {
          const x = 28 + (index * 544) / Math.max(data.length - 1, 1);
          const y = 154 - (month.total / max) * 112;
          return (
            <g key={month.key}>
              <circle cx={x} cy={y} r="5" className={styles.chartPoint} />
              <text x={x} y="187" textAnchor="middle" className={styles.chartLabel}>
                {month.label}
              </text>
            </g>
          );
        })}
      </svg>
      {!data.some((month) => month.total > 0) && (
        <p className={styles.chartEmpty}>Your sales will appear here as orders come in.</p>
      )}
    </div>
  );
}

export default function SellerPage() {
  const router = useRouter();
  const { user, accountType, status } = useSupabaseAuth();
  const [products, setProducts] = useState([]);
  const [productTotal, setProductTotal] = useState(0);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingProductId, setRemovingProductId] = useState(null);

  const loadDashboard = useCallback(async () => {
    if (!user || accountType !== "seller") return;
    setLoading(true);
    setError("");
    try {
      const [productsResponse, ordersResponse] = await Promise.all([
        fetch(`/api/products?sellerId=${encodeURIComponent(user.id)}&limit=100`),
        fetch("/api/seller/orders"),
      ]);
      const [productsResult, ordersResult] = await Promise.all([
        productsResponse.json(),
        ordersResponse.json(),
      ]);
      if (!productsResponse.ok) {
        throw new Error(productsResult.error || "Failed to load listings");
      }
      if (!ordersResponse.ok) {
        throw new Error(ordersResult.error || "Failed to load seller orders");
      }
      setProducts(productsResult.products || []);
      setProductTotal(productsResult.total || 0);
      setOrders(ordersResult.items || []);
    } catch (loadError) {
      setError(loadError.message || "Dashboard could not load. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [accountType, user]);

  const removeProduct = async (product) => {
    const confirmation = await Swal.fire({
      icon: "warning",
      title: "Remove this listing?",
      text: product.name,
      showCancelButton: true,
      confirmButtonText: "Remove listing",
      confirmButtonColor: "#b42318",
    });
    if (!confirmation.isConfirmed) return;

    setRemovingProductId(product._id);
    try {
      const response = await fetch(`/api/products/${product._id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to remove listing");
      setProducts((current) => current.filter((item) => item._id !== product._id));
      setProductTotal((current) => Math.max(current - 1, 0));
    } catch (removeError) {
      await Swal.fire({
        icon: "error",
        title: "Could not remove listing",
        text: removeError.message || "Please try again.",
      });
    } finally {
      setRemovingProductId(null);
    }
  };

  useEffect(() => {
    if (status === "loading" || (status === "authenticated" && !accountType)) return;
    if (status !== "authenticated" || accountType !== "seller") {
      router.replace("/products");
      return;
    }
    loadDashboard();
  }, [accountType, loadDashboard, router, status]);

  const metrics = useMemo(() => {
    const completedItems = orders.filter(
      (item) =>
        !["cancelled", "canceled", "refunded"].includes(
          item.order?.status?.toLowerCase(),
        ),
    );
    const orderIds = new Set(completedItems.map((item) => item.orderId));
    const earnings = completedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    return {
      earnings,
      orders: orderIds.size,
      units: completedItems.reduce((sum, item) => sum + item.quantity, 0),
    };
  }, [orders]);

  const monthlySales = useMemo(() => getMonthlySales(orders), [orders]);
  const recentOrders = useMemo(() => {
    const grouped = new Map();
    orders.forEach((item) => {
      const current = grouped.get(item.orderId) || {
        id: item.orderId,
        createdAt: item.order?.created_at,
        status: item.order?.status || "Processing",
        units: 0,
        total: 0,
      };
      current.units += item.quantity;
      current.total += item.price * item.quantity;
      grouped.set(item.orderId, current);
    });
    return [...grouped.values()]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5);
  }, [orders]);

  if (
    status === "loading" ||
    (status === "authenticated" && !accountType) ||
    status !== "authenticated" ||
    accountType !== "seller"
  ) {
    return null;
  }

  return (
    <main className={styles.dashboard}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>SELLER CENTER</span>
          <h1>Good to see you back</h1>
          <p>Here’s how your store is performing.</p>
        </div>
        <Link href="/seller/products/new" className={styles.primaryButton}>
          <Plus size={18} />
          Add product
        </Link>
      </header>

      {error && <div className={styles.error}>{error}</div>}

      <section className={styles.metrics} aria-label="Store overview">
        <article className={styles.metricCard}>
          <span className={styles.metricIcon}><Package size={19} /></span>
          <span className={styles.metricLabel}>Active products</span>
          <strong>{loading ? "—" : productTotal}</strong>
          <span className={styles.metricFoot}>Your current listings</span>
        </article>
        <article className={styles.metricCard}>
          <span className={`${styles.metricIcon} ${styles.green}`}><ClipboardList size={19} /></span>
          <span className={styles.metricLabel}>Orders</span>
          <strong>{loading ? "—" : metrics.orders}</strong>
          <span className={styles.metricFoot}>Orders containing your products</span>
        </article>
        <article className={styles.metricCard}>
          <span className={`${styles.metricIcon} ${styles.blue}`}><ShoppingBag size={19} /></span>
          <span className={styles.metricLabel}>Items sold</span>
          <strong>{loading ? "—" : metrics.units}</strong>
          <span className={styles.metricFoot}>Units across all orders</span>
        </article>
        <article className={styles.metricCard}>
          <span className={`${styles.metricIcon} ${styles.purple}`}><BadgeIndianRupee size={19} /></span>
          <span className={styles.metricLabel}>Earnings</span>
          <strong>{loading ? "—" : currency(metrics.earnings)}</strong>
          <span className={styles.metricFoot}>Gross order value · before fees</span>
        </article>
      </section>

      <section className={styles.contentGrid}>
        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Sales overview</h2>
              <p>Gross sales over the last six months</p>
            </div>
            <span className={styles.periodLabel}>6 months</span>
          </div>
          {loading ? <p className={styles.loading}>Loading sales…</p> : <SalesChart data={monthlySales} />}
        </article>

        <article className={`${styles.panel} ${styles.quickPanel}`}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Quick actions</h2>
              <p>Keep your shop moving</p>
            </div>
          </div>
          <Link href="/seller/products/new" className={styles.actionLink}>
            <span className={styles.actionIcon}><Plus size={18} /></span>
            <span><strong>Add a product</strong><small>List something new in your store</small></span>
            <ArrowUpRight size={17} />
          </Link>
          <Link href="/products" className={styles.actionLink}>
            <span className={`${styles.actionIcon} ${styles.green}`}><ShoppingBag size={18} /></span>
            <span><strong>Browse marketplace</strong><small>See your products as shoppers do</small></span>
            <ArrowUpRight size={17} />
          </Link>
        </article>
      </section>

      <section className={styles.contentGrid}>
        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Recent orders</h2>
              <p>Latest activity from your customers</p>
            </div>
          </div>
          {loading ? (
            <p className={styles.loading}>Loading orders…</p>
          ) : recentOrders.length ? (
            <div className={styles.orderList}>
              {recentOrders.map((order) => (
                <div className={styles.orderRow} key={order.id}>
                  <span className={styles.orderIcon}><ShoppingBag size={17} /></span>
                  <span className={styles.orderInfo}>
                    <strong>Order #{order.id.slice(-8).toUpperCase()}</strong>
                    <small>
                      {order.units} item{order.units === 1 ? "" : "s"} ·{" "}
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString("en-IN")
                        : "Date unavailable"}
                    </small>
                  </span>
                  <span className={styles.orderAmount}>{currency(order.total)}</span>
                  <span className={styles.status}>{order.status}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <ShoppingBag size={24} />
              <p>No orders yet. Your sales will show up here.</p>
            </div>
          )}
        </article>

        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Your products</h2>
              <p>{productTotal} listing{productTotal === 1 ? "" : "s"} in your store</p>
            </div>
            <Link href="/seller/products/new" className={styles.textLink}>Add new</Link>
          </div>
          {loading ? (
            <p className={styles.loading}>Loading products…</p>
          ) : products.length ? (
            <div className={styles.productList}>
              {products.slice(0, 5).map((product) => (
                <div className={styles.productRow} key={product._id}>
                  <ProductImage
                    src={product.imageUrl}
                    alt={product.name}
                    width={64}
                    height={64}
                    className={styles.productImage}
                  />
                  <span className={styles.productInfo}>
                    <strong>{product.name}</strong>
                    <small>{product.category}</small>
                  </span>
                  <strong className={styles.productPrice}>
                    {currency(product.newPrice ?? product.price)}
                  </strong>
                  <button
                    type="button"
                    className={styles.removeButton}
                    disabled={removingProductId === product._id}
                    onClick={() => removeProduct(product)}
                    aria-label={`Remove ${product.name}`}
                  >
                    {removingProductId === product._id ? "Removing…" : <Trash2 size={16} />}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <Package size={24} />
              <p>Your store is waiting for its first product.</p>
              <Link href="/seller/products/new" className={styles.textLink}>Add a product</Link>
            </div>
          )}
        </article>
      </section>
    </main>
  );
}

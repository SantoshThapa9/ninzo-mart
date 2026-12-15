"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import { decrementCooldown } from "@/store/orderSlice";
import styles from "../orders.module.scss";
import { ArrowLeft, Home, ShoppingBag } from "lucide-react";
import { useSupabaseAuth } from "@/lib/supabase/AuthProvider";
import ProductImage from "@/app/components/ProductImage";

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.id;
  const dispatch = useDispatch();
  const { status } = useSupabaseAuth();
  const reduxOrder = useSelector((state) => state.order.currentOrder);
  const loading = useSelector((state) => state.order.loading);
  const cooldownTime = useSelector((state) => state.order.cooldownTime);
  const orderReceived = useSelector((state) => state.order.orderReceived);

  const [order, setOrder] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const useReduxOrder =
    reduxOrder?.id === orderId && (loading || orderReceived);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push(`/login?callbackUrl=/orders/${orderId}`);
    }
  }, [status, router, orderId]);

  useEffect(() => {
    if (!orderId || useReduxOrder) {
      setFetching(false);
      return;
    }

    const fetchOrder = async () => {
      setFetching(true);
      setFetchError("");
      try {
        const res = await axios.get(`/api/orders/${orderId}`);
        setOrder(res.data.order);
      } catch (err) {
        setFetchError(
          err?.response?.data?.error || "Unable to load this order.",
        );
      } finally {
        setFetching(false);
      }
    };

    fetchOrder();
  }, [orderId, useReduxOrder]);

  useEffect(() => {
    if (loading && cooldownTime > 0) {
      const timer = setTimeout(() => {
        dispatch(decrementCooldown());
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [loading, cooldownTime, dispatch]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const displayOrder = useReduxOrder ? reduxOrder : order;

  if (status === "loading" || fetching) {
    return (
      <div className={styles.cartPage}>
        <p>Loading order...</p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  if (fetchError && !displayOrder) {
    return (
      <div className={styles.cartPage}>
        <nav className={styles.breadcrumb}>
          <Link href="/">
            <Home size={18} />
            Home
          </Link>
          <span>/</span>
          <Link href="/orders">Orders</Link>
          <span>/</span>
          <span>Not Found</span>
        </nav>
        <div className={styles.noOrderContainer}>
          <h2>Order Not Found</h2>
          <p>{fetchError}</p>
          <div className={styles.noOrderActions}>
            <Link href="/orders">View All Orders</Link>
          </div>
        </div>
      </div>
    );
  }

  if (useReduxOrder && loading) {
    return (
      <div className={styles.cartPage}>
        <nav className={styles.breadcrumb}>
          <Link href="/">
            <Home size={18} />
            Home
          </Link>
          <span>/</span>
          <Link href="/orders">Orders</Link>
          <span>/</span>
          <span>Processing</span>
        </nav>

        <div className={styles.processingContainer}>
          <div className={styles.loaderSpinner}>
            <div className={styles.spinner}></div>
          </div>
          <h2>Processing Your Order</h2>
          <p className={styles.processingText}>
            This is a project test order. We&apos;re showing fake processing;
            your demo order is expected to deliver in 3 days.
          </p>
          <div className={styles.cooldownDisplay}>
            <p className={styles.cooldownLabel}>Please wait</p>
            <p className={styles.cooldownTimer}>{formatTime(cooldownTime)}</p>
          </div>
          <div className={styles.processingSteps}>
            <div className={styles.step}>
              <span className={styles.stepIcon}>✓</span>
              <p>Payment Received</p>
            </div>
            <div className={styles.step}>
              <span className={styles.stepIcon}>⏳</span>
              <p>Verifying Order</p>
            </div>
            <div className={styles.step}>
              <span className={styles.stepIcon}>📦</span>
              <p>Preparing Shipment</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!displayOrder) {
    return (
      <div className={styles.cartPage}>
        <div className={styles.noOrderContainer}>
          <h2>No Order Found</h2>
          <p>Please complete checkout to view your order.</p>
          <div className={styles.noOrderActions}>
            <Link href="/products">Browse Products</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.cartPage}>
      <nav className={styles.breadcrumb}>
        <Link href="/">
          <Home size={18} />
          Home
        </Link>
        <span>/</span>
        <Link href="/orders">Orders</Link>
        <span>/</span>
        <span>Order Confirmation</span>
      </nav>

      <div className={styles.orderReceivedContainer}>
        <div className={styles.successIcon}>✓</div>
        <h2>Order Received!</h2>
        <p className={styles.successMessage}>
          Thank you for your purchase. Your order has been confirmed.
        </p>

        <div className={styles.orderInfoCard}>
          <div className={styles.orderInfoRow}>
            <strong>Order ID:</strong>
            <span>{displayOrder.id}</span>
          </div>
          <div className={styles.orderInfoRow}>
            <strong>Status:</strong>
            <span className={styles.statusBadge}>{displayOrder.status}</span>
          </div>
          {displayOrder.paymentId && (
            <div className={styles.orderInfoRow}>
              <strong>Payment ID:</strong>
              <span>{displayOrder.paymentId}</span>
            </div>
          )}
        </div>

        <h3>Order Items</h3>
        <div className={styles.cartGrid}>
          {displayOrder.items?.map((item, idx) => (
            <div key={item.id || item.productId || idx} className={styles.cardCtn}>
              <Link
                href={`/products/${item.id || item.productId}`}
                className={styles.detailCtn}
              >
                <div className={styles.imageCtn}>
                  <ProductImage
                    src={item.imageUrl}
                    alt={item.name}
                    width={400}
                    height={400}
                  />
                </div>
                <div className={styles.itemDetailCtn}>
                  <div className={styles.detail}>
                    <h3>{item.name}</h3>
                  </div>
                  <p className={styles.price}>MRP : ₹{item.price}</p>
                  <p>Quantity: {item.quantity}</p>
                </div>
              </Link>
            </div>
          ))}
        </div>

        <div className={styles.cartSummary}>
          <h2>Total: ₹{displayOrder.total?.toLocaleString("en-IN")}</h2>
        </div>

        <div className={styles.trackingInfo}>
          <h3>Tracking Information</h3>
          <p>{displayOrder.tracking}</p>
          {displayOrder.contactInfo && (
            <div className={styles.shippingAddress}>
              <strong>Shipping Address:</strong>
              <p>{displayOrder.contactInfo.fullName}</p>
              <p>
                {displayOrder.contactInfo.contactLine1}{" "}
                {displayOrder.contactInfo.contactLine2}
              </p>
              <p>
                {displayOrder.contactInfo.city}, {displayOrder.contactInfo.state}{" "}
                - {displayOrder.contactInfo.pincode}
              </p>
            </div>
          )}
        </div>

        <div className={styles.orderActions}>
          <Link href="/products" className={styles.continueShopping}>
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>
          <Link href="/orders" className={styles.viewProfile}>
            <ArrowLeft size={18} />
            View All Orders
          </Link>
        </div>
      </div>
    </div>
  );
}

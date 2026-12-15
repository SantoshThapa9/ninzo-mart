"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import styles from "./cart.module.scss";
import Button from "@/app/components/button/button";
import { IoMdHeartEmpty, IoIosArchive } from "react-icons/io";
import Swal from "sweetalert2";
import { useSupabaseAuth } from "@/lib/supabase/AuthProvider";
import { useShopping } from "@/lib/supabase/ShoppingProvider";

const CartPage = () => {
  const router = useRouter();
  const { status } = useSupabaseAuth();
  const {
    cartItems,
    wishlistItems,
    loading,
    setCartQuantity,
    removeCartItem,
    toggleWishlist,
  } = useShopping();
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/cart");
    }
  }, [router, status]);

  const removeItems = async (productId, name) => {
    try {
      await removeCartItem(productId);
      setError("");
      Swal.fire({
        icon: "success",
        title: "success",
        text: `${name} Removed Successfully`,
      });
    } catch (removeError) {
      setError(removeError.message || "Failed to remove cart item");
    }
  };

  const updateQty = async (productId, qty) => {
    try {
      await setCartQuantity(productId, qty);
      setError("");
    } catch (updateError) {
      setError(updateError.message);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className={styles.empty}>
        <h2>Loading your cart...</h2>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className={styles.empty}>
        <h2>Your Cart is Empty</h2>
        <Link href="/products">
          <Button>Browse Products</Button>
        </Link>
      </div>
    );
  }
  const total = cartItems.reduce(
    (sum, item) =>
      sum +
      Number(item.price || item.newPrice || 0) *
        Number(item.quantity || 1),
    0,
  );

  return (
    <div className={styles.cartPage}>
      <h1>Your Cart</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <div className={styles.cartGrid}>
        {cartItems.map((item, idx) => (
          <div key={item.id || item._id || idx} className={styles.cardCtn}>
            <Link href={`products/${item.id}`} className={styles.detailCtn}>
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
              </div>
            </Link>
            <div className={styles.quantityControlCtn}>
              <div className={styles.quantityControls}>
                {item.quantity > 1 ? (
                  <button onClick={() => updateQty(item.id, item.quantity - 1)}>
                    -
                  </button>
                ) : (
                  <button
                    aria-label="delete"
                    onClick={() => removeItems(item.id, item.name)}
                  >
                    <IoIosArchive />
                  </button>
                )}
                <span>{item.quantity}</span>
                <button onClick={() => updateQty(item.id, item.quantity + 1)}>
                  +
                </button>
              </div>
              <button
                className={styles.favBtn}
                aria-label={
                  wishlistItems.some((wishItem) => wishItem.id === item.id)
                    ? `Remove ${item.name} from wishlist`
                    : `Add ${item.name} to wishlist`
                }
                aria-pressed={wishlistItems.some(
                  (wishItem) => wishItem.id === item.id,
                )}
                onClick={() => toggleWishlist(item).catch((toggleError) =>
                  setError(toggleError.message),
                )}
              >
                <IoMdHeartEmpty />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.cartSummary}>
        <h2>
          <span
            style={{
              textDecoration: "line-through",
              color: "var(--text-color2)",
              marginRight: "10px",
            }}
          >
            ₹{total.toLocaleString("en-IN")}
          </span>

          <span style={{ color: "green", fontWeight: "bold" }}>₹1</span>
        </h2>

        <p
          style={{
            color: "var(--danger-color)",
            fontWeight: 600,
            margin: "10px",
          }}
        >
          🎉 Testing Special Offer: Pay only ₹1
        </p>

        <a href="/checkout">
          <Button>Proceed to Checkout</Button>
        </a>
      </div>
    </div>
  );
};

export default CartPage;

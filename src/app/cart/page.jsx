"use client";

import Link from "next/link";
import Image from "next/image";
import styles from "./cart.module.scss";
import { updateQuantity, removeFromCart } from "../../store/cartSlice";
import { useDispatch, useSelector } from "react-redux";
import Button from "@/app/components/button/button";
import { IoMdHeartEmpty, IoIosArchive } from "react-icons/io";
import Swal from "sweetalert2";

const CartPage = () => {
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items || []);
  const total = useSelector((state) => state.cart.total || 0);

  const removeItems = (mongoId, name) => {
    dispatch(removeFromCart(mongoId));
    Swal.fire({
      icon: "success",
      title: "success",
      text: `${name} Removed Successfully`,
    });
  };

  const updateQty = (mongoId, qty) => {
    dispatch(updateQuantity({ id: mongoId, quantity: qty }));
  };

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

  return (
    <div className={styles.cartPage}>
      <h1>Your Cart</h1>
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
              <button className={styles.favBtn}>
                <IoMdHeartEmpty />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.cartSummary}>
        <h2>Total: ₹{total.toLocaleString("en-IN")}</h2>
        <a href="/checkout">
          <Button>Proceed to Checkout</Button>
        </a>
      </div>
    </div>
  );
};

export default CartPage;

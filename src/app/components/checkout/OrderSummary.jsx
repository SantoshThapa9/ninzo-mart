"use client";
import { useSelector } from "react-redux";
import styles from "./OrderSummary.module.scss";
import Button from "@/app/components/button/button";
import Image from "next/image";
const OrderSummary = ({ onSubmit, checkoutData, onBack }) => {
  const cartItems = useSelector((state) => state.cart.items || []);
  const calculateTotal = () => {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );
  };

  const handleConfirm = () => {
    onSubmit({
      items: cartItems,
      total: calculateTotal(),
    });
  };

  const contact = checkoutData.contact || {};

  return (
    <div className={styles.orderSummary}>
      <h2>Order Summary</h2>

      <div className={styles.contactSummary}>
        <strong>Shipping contact</strong>
        <div>{contact.fullName}</div>
        <div>{contact.phoneNumber}</div>
        <div>
          {contact.contactLine1} {contact.contactLine2}
        </div>
        <p>
          {contact.city}, {contact.state} - {contact.pincode}
        </p>

        <Button onClick={onBack} variant="outlined">
          Edit
        </Button>
      </div>

      <div className={styles.itemsList}>
        {cartItems.map((item) => (
          <div key={item.id} className={styles.item}>
            <div className={styles.itemInfo}>
              <Image
                height={100}
                width={100}
                src={item.imageUrl}
                alt={item.name}
                className={styles.itemImage}
              />
              <div>
                <h3>{item.name}</h3>
                <p>Quantity: {item.quantity}</p>
              </div>
            </div>
            <div className={styles.itemPrice}>
              ₹{(item.price * item.quantity).toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.summaryDetails}>
        <div className={styles.row}>
          <span>Subtotal</span>
          <span>₹{calculateTotal().toLocaleString()}</span>
        </div>
        <div className={styles.row}>
          <span>Shipping</span>
          <span>Free</span>
        </div>
        <div className={styles.row}>
          <span>Testing Offer</span>
          <span>-₹{(calculateTotal() - 1).toLocaleString()}</span>
        </div>
        <div className={`${styles.row} ${styles.total}`}>
          <span>Total</span>
          {/* <span>₹{calculateTotal().toLocaleString()}</span> */}
          ₹1
        </div>
      </div>

      <Button onClick={handleConfirm}>Proceed</Button>
    </div>
  );
};

export default OrderSummary;

"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./PaymentForm.module.scss";
import Button from "@/app/components/button/button";
import Swal from "sweetalert2";
import { useSelector, useDispatch } from "react-redux";
import { setOrderLoading } from "@/store/orderSlice";
import { clearCart } from "@/store/cartSlice";

const PaymentForm = ({ checkoutData }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedOption, setSelectedOption] = useState("online");
  const contact = checkoutData.contact || {};
  const cartItems = useSelector((state) => state.cart.items || []);

  const handlePayment = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // amount: checkoutData.orderDetails?.total,
          amount: 1,
          currency: "INR",
        }),
      });
      const order = await res.json();
      if (!order.id) throw new Error(order.error || "Order creation failed");

      if (!window.Razorpay) {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        document.body.appendChild(script);
        await new Promise((resolve) => {
          script.onload = resolve;
        });
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "Geer",
        description: "Order Payment",
        order_id: order.id,
        image: "/favicon.ico",
        handler: async function (response) {
          try {
            const createOrderRes = await fetch("/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userId: checkoutData.userId,
                items: cartItems.map((item) => ({
                  id: item.id || item._id,
                  productId: item.productId || item._id || item.id,
                  name: item.name,
                  price: item.price,
                  quantity: item.quantity,
                  imageUrl: item.imageUrl,
                })),
                total: checkoutData.orderDetails?.total || 1,
                contactInfo: contact,
                paymentId: response.razorpay_payment_id,
                paymentMethod: "online",
              }),
            });

            const createOrderData = await createOrderRes.json();
            if (!createOrderRes.ok) {
              throw new Error(createOrderData.error || "Order creation failed");
            }

            const orderData = {
              id: createOrderData.order?.id || "pending",
              items: cartItems,
              total: checkoutData.orderDetails?.total || 1,
              status: "Processing",
              tracking: "Your order is being prepared for shipment.",
              contactInfo: contact,
              cooldownDuration: 300,
              paymentId: response.razorpay_payment_id,
            };

            dispatch(setOrderLoading(orderData));
            dispatch(clearCart());

            Swal.fire({
              icon: "success",
              title: "Payment Successful",
              text: "Payment ID: " + response.razorpay_payment_id,
            }).then(() => {
              router.push(`/orders/${orderData.id}`);
            });
          } catch (error) {
            Swal.fire({
              icon: "error",
              title: "Order failed",
              text: error.message || "Please try again",
            });
          }
        },
        prefill: {
          contact: contact.phoneNumber,
        },
        remember_customer: false,
        theme: {
          color: "#2165ca",
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError("Payment failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCodOrder = () => {
    Swal.fire({
      icon: "info",
      title: "Sorry",
      text: "Cash on Delivery not Available",
      timer: 2000,
    });
  };

  return (
    <div className={styles.paymentContainer}>
      <h2>Payment Method</h2>

      <div className={styles.contactSummary}>
        <strong>Shipping contact</strong>
        <div>{contact.fullName}</div>
        <div>{contact.phoneNumber}</div>
        <div>
          {contact.contactLine1} {contact.contactLine2}
        </div>
        <div>
          {contact.city}, {contact.state} - {contact.pincode}
        </div>
      </div>

      <div className={styles.paymentSummary}>
        <p>
          Amount to Pay: ₹1
          {/* {checkoutData.orderDetails?.total?.toLocaleString?.() || 0} */}
        </p>
      </div>

      <div className={styles.paymentOptions}>
        <div
          className={`${styles.paymentOption} ${
            selectedOption === "cod" ? styles.active : ""
          }`}
          onClick={() => setSelectedOption("cod")}
        >
          <input
            type="radio"
            name="payment"
            checked={selectedOption === "cod"}
            onChange={() => {}}
          />
          <div className={styles.optionContent}>
            <strong>Cash on Delivery</strong>
            <p>Pay in cash when you receive your order</p>
          </div>
        </div>

        <div
          className={`${styles.paymentOption} ${
            selectedOption === "online" ? styles.active : ""
          }`}
          onClick={() => setSelectedOption("online")}
        >
          <input
            type="radio"
            name="payment"
            checked={selectedOption === "online"}
            onChange={() => {}}
          />
          <div className={styles.optionContent}>
            <strong>Online Payment</strong>
            <p>Pay securely with your credit/debit card or UPI</p>
          </div>
        </div>
      </div>

      {error && <div className={styles.errorMessage}>{error}</div>}

      <Button
        onClick={selectedOption === "online" ? handlePayment : handleCodOrder}
        disabled={loading}
      >
        {loading
          ? "Processing..."
          : selectedOption === "online"
            ? "Pay Now"
            : "Place Order (COD)"}
      </Button>
    </div>
  );
};

export default PaymentForm;

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./PaymentForm.module.scss";
import Button from "@/app/components/button/button";
import Swal from "sweetalert2";
import { useDispatch } from "react-redux";
import { setOrderLoading } from "@/store/orderSlice";
import { useSupabaseAuth } from "@/lib/supabase/AuthProvider";
import { useShopping } from "@/lib/supabase/ShoppingProvider";

const PaymentForm = ({ checkoutData }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedOption] = useState("online");
  const { status } = useSupabaseAuth();
  const contact = checkoutData.contact || {};
  const { cartItems, clearCart, loading: shoppingLoading } = useShopping();
  const checkoutItems =
    cartItems.length > 0
      ? cartItems
      : Array.isArray(checkoutData.orderDetails?.items)
        ? checkoutData.orderDetails.items
        : [];

  const getCheckoutItems = async () => {
    if (checkoutItems.length > 0) return checkoutItems;

    if (status === "authenticated") {
      try {
        const response = await fetch("/api/cart", {
          cache: "no-store",
          credentials: "same-origin",
        });
        if (response.ok) {
          const data = await response.json();
          const serverItems = data.cart?.items || [];
          if (serverItems.length > 0) return serverItems;
        }
      } catch {
        // Fall back to local guest checkout data.
      }
    }

    return [];
  };

  const handlePayment = async () => {
    setLoading(true);
    setError("");
    try {
      const paymentItems = await getCheckoutItems();
      if (!Array.isArray(paymentItems) || paymentItems.length === 0) {
        throw new Error(
          "Your cart is empty. Add at least one product before payment.",
        );
      }

      const normalizedItems = paymentItems
        .map((item) => ({
          productId: item.productId || item._id || item.id,
          quantity: Number(item.quantity || 1),
          isDemo: Boolean(item.isDemo),
          name: item.name,
          price: Number(item.newPrice ?? item.price ?? 0),
          imageUrl: item.imageUrl || item.image || "",
        }))
        .filter((item) => item.productId);

      if (normalizedItems.length === 0) {
        throw new Error("The cart contains no valid products.");
      }

      const res = await fetch("/api/razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: normalizedItems,
        }),
      });
      const order = await res.json();
      if (!res.ok || !order.id) {
        throw new Error(order.error || "Order creation failed");
      }
      if (order.amount !== 100) {
        throw new Error("Test payment amount is invalid.");
      }

      if (!window.Razorpay) {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        document.body.appendChild(script);
        await new Promise((resolve, reject) => {
          script.onload = resolve;
          script.onerror = () => reject(new Error("Could not load Razorpay checkout"));
        });
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "Ninzo Mart",
        description: "Ninzo Mart - ₹1 Testing Payment (Fake Order)",
        order_id: order.id,
        image: "/ninzomart.png",
        handler: async function (response) {
          try {
            const createOrderRes = await fetch("/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                items: normalizedItems,
                contactInfo: contact,
                paymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });

            const createOrderData = await createOrderRes.json();
            if (!createOrderRes.ok) {
              throw new Error(createOrderData.error || "Order creation failed");
            }

            const orderData = {
              id: createOrderData.order?.id || "pending",
              items: paymentItems,
              total: createOrderData.order?.total || order.total,
              status: "Processing",
              tracking:
                "Project test order - fake processing; expected delivery in 3 days.",
              contactInfo: contact,
              cooldownDuration: 300,
              paymentId: response.razorpay_payment_id,
            };

            dispatch(setOrderLoading(orderData));
            await clearCart();
            setLoading(false);

            Swal.fire({
              icon: "success",
              title: "Payment Successful",
              text:
                "This order was placed for testing purposes. " +
                "A ₹1 test payment was made through Razorpay. " +
                "Payment ID: " +
                response.razorpay_payment_id,
            }).then(() => {
              router.push("/orders");
            });
          } catch (error) {
            setLoading(false);
            Swal.fire({
              icon: "error",
              title: "Order failed",
              text: error.message || "Please try again",
            });
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
        prefill: {
          contact: contact.phoneNumber,
        },
        remember_customer: false,
        theme: {
          color: "#b95d2d",
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError("Payment failed: " + err.message);
      setLoading(false);
    }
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
        </p>
        <p>
          This is a project testing payment. Only a ₹1 test payment is
          processed through Razorpay.
        </p>
      </div>

      <div className={styles.paymentOptions}>
        <div
          className={`${styles.paymentOption} ${styles.active}`}
        >
          <input
            type="radio"
            name="payment"
            checked
            readOnly
          />
          <div className={styles.optionContent}>
            <strong>Online Payment</strong>
            <p>Pay securely with your credit/debit card or UPI</p>
          </div>
        </div>
      </div>

      {error && <div className={styles.errorMessage}>{error}</div>}

      <Button
        onClick={handlePayment}
        disabled={loading || shoppingLoading}
      >
        {loading ? "Processing..." : "Pay ₹1 with Razorpay"}
      </Button>
    </div>
  );
};

export default PaymentForm;

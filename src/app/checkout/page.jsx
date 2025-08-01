"use client";
import { useState, useEffect } from "react";
import styles from "./checkout.module.scss";
import AddressForm from "../components/checkout/AddressForm";
import OrderSummary from "../components/checkout/OrderSummary";
import PaymentForm from "../components/checkout/PaymentForm";

const CheckoutPage = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [checkoutData, setCheckoutData] = useState({
    contact: {},
    orderDetails: null,
  });

  // Persist and restore checkout state
  useEffect(() => {
    const savedData = localStorage.getItem("checkoutData");
    const savedStep = localStorage.getItem("checkoutActiveStep");
    if (savedData) {
      setCheckoutData(JSON.parse(savedData));
    }
    if (savedStep) {
      setActiveStep(Number(savedStep));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("checkoutData", JSON.stringify(checkoutData));
  }, [checkoutData]);

  useEffect(() => {
    localStorage.setItem("checkoutActiveStep", activeStep);
  }, [activeStep]);

  const steps = ["Shipping Address", "Order Summary", "Payment"];

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleAddressSubmit = (addressData) => {
    setCheckoutData((prev) => ({ ...prev, contact: addressData }));
    handleNext();
  };

  const handleOrderConfirm = (orderData) => {
    setCheckoutData((prev) => ({ ...prev, orderDetails: orderData }));
    handleNext();
  };

  // Add handler to jump to address step for editing
  const handleEditAddress = () => {
    setActiveStep(0);
  };

  const renderStep = () => {
    switch (activeStep) {
      case 0:
        return (
          <AddressForm
            onSubmit={handleAddressSubmit}
            initialValues={checkoutData.contact}
          />
        );
      case 1:
        return (
          <OrderSummary
            onSubmit={handleOrderConfirm}
            checkoutData={checkoutData}
            onBack={handleBack}
            onEditAddress={handleEditAddress}
          />
        );
      case 2:
        return <PaymentForm checkoutData={checkoutData} />;
      default:
        return null;
    }
  };

  return (
    <div className={styles.checkoutContainer}>
      <div className={styles.stepperContainer}>
        {steps.map((label, index) => (
          <div
            key={label}
            className={`${styles.step} ${
              index === activeStep ? styles.active : ""
            } ${index < activeStep ? styles.completed : ""}`}
          >
            <div className={styles.stepNumber}>{index + 1}</div>
            <div className={styles.stepLabel}>{label}</div>
          </div>
        ))}
      </div>
      <div className={styles.formContainer}>
        {renderStep()}
        <div className={styles.navigation}>
          {activeStep > 0 && (
            <button onClick={handleBack} className={styles.backButton}>
              Back
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;

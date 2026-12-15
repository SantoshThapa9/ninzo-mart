"use client";
import { useEffect, useState } from "react";
import styles from "./AddressForm.module.scss";
import Button from "@/app/components/button/button";
import { useShopping } from "@/lib/supabase/ShoppingProvider";

const emptyAddress = {
  fullName: "",
  phoneNumber: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
};
const emptyInitialValues = {};

const AddressForm = ({
  onSubmit,
  initialValues = emptyInitialValues,
  resetOnSubmit = false,
}) => {
  const { addresses: savedAddresses, addAddress } = useShopping();
  const [formData, setFormData] = useState({
    ...emptyAddress,
    ...initialValues,
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState(
    initialValues.id || "",
  );

  useEffect(() => {
    setFormData({ ...emptyAddress, ...initialValues });
    setSelectedAddressId(initialValues.id || "");
  }, [initialValues]);

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName) newErrors.fullName = "Full Name is required";
    if (!formData.phoneNumber)
      newErrors.phoneNumber = "Phone Number is required";
    if (!formData.addressLine1)
      newErrors.addressLine1 = "Address Line 1 is required";
    if (!formData.city) newErrors.city = "City is required";
    if (!formData.state) newErrors.state = "State is required";
    if (!formData.pincode) newErrors.pincode = "Pincode is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || !validate()) return;
    setIsSubmitting(true);
    const address = {
      ...formData,
      contactLine1: formData.addressLine1,
      contactLine2: formData.addressLine2,
    };
    try {
      await addAddress(address);
      onSubmit(address);
      if (resetOnSubmit) {
        setFormData(emptyAddress);
        setSelectedAddressId("");
        setErrors({});
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectSavedAddress = (address) => {
    setSelectedAddressId(address.id);
    setFormData({ ...emptyAddress, ...address });
    setErrors({});
  };

  return (
    <form className={styles.addressForm} onSubmit={handleSubmit}>
      {savedAddresses.length > 0 && (
        <div className={styles.savedAddresses}>
          <h2>Select a saved address</h2>
          {savedAddresses.map((address, index) => (
            <label
              key={address.id}
              className={
                selectedAddressId === address.id
                  ? styles.selectedAddress
                  : styles.savedAddress
              }
            >
              <input
                type="radio"
                name="savedAddress"
                checked={selectedAddressId === address.id}
                onChange={() => selectSavedAddress(address)}
              />
              <span>
                <strong>Address {index + 1}</strong>
                <b>{address.fullName}</b>
                {address.addressLine1}
                {address.addressLine2 ? `, ${address.addressLine2}` : ""}
                <br />
                {address.city}, {address.state} - {address.pincode}
                <br />
                Phone: {address.phoneNumber}
              </span>
            </label>
          ))}
          <p>Or add a different address below.</p>
        </div>
      )}

      <div className={styles.formGroup}>
        <input
          type="text"
          name="fullName"
          placeholder="Full Name"
          value={formData.fullName}
          onChange={handleChange}
          required
        />
        {errors.fullName && (
          <div style={{ color: "red", fontSize: "0.9em" }}>
            {errors.fullName}
          </div>
        )}
      </div>

      <div className={styles.formGroup}>
        <input
          type="tel"
          name="phoneNumber"
          placeholder="Phone Number"
          value={formData.phoneNumber}
          onChange={handleChange}
          required
        />
        {errors.phoneNumber && (
          <div style={{ color: "red", fontSize: "0.9em" }}>
            {errors.phoneNumber}
          </div>
        )}
      </div>

      <div className={styles.formGroup}>
        <input
          type="text"
          name="addressLine1"
          placeholder="Address Line 1"
          value={formData.addressLine1}
          onChange={handleChange}
          required
        />
        {errors.addressLine1 && (
          <div style={{ color: "red", fontSize: "0.9em" }}>
            {errors.addressLine1}
          </div>
        )}
      </div>

      <div className={styles.formGroup}>
        <input
          type="text"
          name="addressLine2"
          placeholder="Address Line 2 (Optional)"
          value={formData.addressLine2}
          onChange={handleChange}
        />
      </div>

      <div className={styles.formRow}>
        <div className={styles.formGroup}>
          <input
            type="text"
            name="city"
            placeholder="City"
            value={formData.city}
            onChange={handleChange}
            required
          />
          {errors.city && (
            <div style={{ color: "red", fontSize: "0.9em" }}>{errors.city}</div>
          )}
        </div>
        <div className={styles.formGroup}>
          <input
            type="text"
            name="state"
            placeholder="State"
            value={formData.state}
            onChange={handleChange}
            required
          />
          {errors.state && (
            <div style={{ color: "red", fontSize: "0.9em" }}>
              {errors.state}
            </div>
          )}
        </div>
      </div>

      <div className={styles.formGroup}>
        <input
          type="text"
          name="pincode"
          placeholder="Pincode"
          value={formData.pincode}
          onChange={handleChange}
          required
        />
        {errors.pincode && (
          <div style={{ color: "red", fontSize: "0.9em" }}>
            {errors.pincode}
          </div>
        )}
      </div>

      
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting
          ? "Saving..."
          : resetOnSubmit
            ? "Save address"
            : "Continue"}
      </Button>
    </form>
  );
};

export default AddressForm;

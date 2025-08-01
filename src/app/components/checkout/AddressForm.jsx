"use client";
import { useState } from "react";
import styles from "./AddressForm.module.scss";
import Button from "@/app/components/button/button";

const AddressForm = ({ onSubmit, initialValues = {} }) => {
  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
    ...initialValues,
  });
  const [errors, setErrors] = useState({});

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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(formData);
  };

  return (
    <form className={styles.addressForm} onSubmit={handleSubmit}>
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

      
      <Button type="submit">Continue</Button>
    </form>
  );
};

export default AddressForm;

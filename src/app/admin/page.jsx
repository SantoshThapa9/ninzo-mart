"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";
import axios from "axios";
import styles from "@/app/components/styles/Form.module.scss";

export default function AdminPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    imageUrl: "",
    description: "",
    category: "",
    series: "",
  });
  const [loading, setLoading] = useState(false);

  const categories = [
    "Rings",
    "Earrings",
    "Necklace",
    "Bracelets",
    "Anklets",
    "Pendants",
    "Nose Pins",
    "Mangalsutra",
    "Chains",
  ];

  const series = [
    "Classic",
    "Casual",
    "Engagement",
    "Vintage",
    "Bridal",
    "Luxury",
    "Everyday",
    "Custom Made",
  ];

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const isAdmin = useSelector((state) => state.auth.user?.isAdmin);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    if (!isAdmin) {
      router.push("/products");
    }
  }, [isAuthenticated, isAdmin, router]);

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "price" ? parseFloat(value) || "" : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post("/api/products", formData, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      Swal.fire({
        icon: "success",
        title: "Success",
        text: `Item ${response.data.name} Added Successfully`,
      });

      setFormData({
        name: "",
        price: "",
        imageUrl: "",
        description: "",
        category: "",
        series: "",
      });

      setTimeout(() => {
        router.push("/products");
      }, 2000);
    } catch (error) {
      if (error.response?.status === 409) {
        Swal.fire({
          icon: "warning",
          title: "Duplicate Product",
          text: "A product with the same name already exists!",
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "Something went wrong! Please check your internet and try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.container}>
      <h1 className={styles.title}>Welcome Admin</h1>
      <p className={styles.description}>Add a new product to the store</p>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <input
            type="text"
            name="name"
            placeholder="Product Name"
            value={formData.name}
            onChange={handleInputChange}
            required
            className={styles.input}
          />
        </div>

        <div className={styles.formGroup}>
          <input
            type="number"
            name="price"
            placeholder="Price in ₹"
            value={formData.price}
            onChange={handleInputChange}
            required
            min={0}
            step={1000}
            max={10000000}
            className={styles.input}
          />
        </div>

        <div className={styles.formGroup}>
          <input
            type="url"
            name="imageUrl"
            placeholder="Image URL"
            value={formData.imageUrl}
            onChange={handleInputChange}
            required
            className={styles.input}
          />
        </div>

        <div className={styles.formGroup}>
          <select
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            required
            className={styles.input}
          >
            <option value="" className={styles.optionPlaceholder}>
              Select Category
            </option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.formGroup}>
          <select
            name="series"
            value={formData.series}
            onChange={handleInputChange}
            required
            className={styles.input}
          >
            <option value="" className={styles.optionPlaceholder}>
              Select Series
            </option>
            {series.map((serie) => (
              <option key={serie} value={serie}>
                {serie}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.formGroup}>
          <textarea
            name="description"
            placeholder="Enter product description"
            value={formData.description}
            onChange={handleInputChange}
            rows={4}
            className={styles.textareaField}
          />
        </div>

        <div className={styles.buttonGroup}>
          <button type="submit" className={styles.button} disabled={loading}>
            {loading ? "Adding Product..." : "Add Product"}
          </button>

          <button
            type="button"
            className={`${styles.button} ${styles.outlineButton}`}
            onClick={() => router.push("/products")}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

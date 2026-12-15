"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ImagePlus } from "lucide-react";
import Swal from "sweetalert2";
import { useSupabaseAuth } from "@/lib/supabase/AuthProvider";
import styles from "./new-product.module.scss";

const initialProduct = {
  name: "",
  price: "",
  newPrice: "",
  imageUrls: "",
  description: "",
  category: "Jewelry",
  stockQuantity: "1",
};

export default function NewSellerProductPage() {
  const router = useRouter();
  const { accountType, status } = useSupabaseAuth();
  const [product, setProduct] = useState(initialProduct);
  const [uploadedUrls, setUploadedUrls] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (status === "loading" || (status === "authenticated" && !accountType)) return;
    if (status !== "authenticated" || accountType !== "seller") {
      router.replace("/products");
    }
  }, [accountType, router, status]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setProduct((current) => ({ ...current, [name]: value }));
  };

  const handleImageUpload = async (event) => {
    const files = [...(event.target.files || [])];
    event.target.value = "";
    if (!files.length) return;

    const combinedCount = uploadedUrls.length + files.length;
    if (combinedCount > 8) {
      await Swal.fire({
        icon: "warning",
        title: "Too many images",
        text: "You can add up to eight images or links per listing.",
      });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          throw new Error(`${file.name} is not a supported image.`);
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`${file.name} is larger than 5 MB.`);
        }
        formData.append("images", file);
      }

      const response = await fetch("/api/products/upload", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Image upload failed.");
      }
      const uploaded = result.urls || [];
      setUploadedUrls((current) => [...current, ...uploaded].slice(0, 8));
    } catch (uploadError) {
      await Swal.fire({
        icon: "error",
        title: "Image upload failed",
        text: uploadError.message || "Please try again.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const imageUrls = product.imageUrls
        .split(/[\r\n,]+/)
        .map((url) => url.trim())
        .filter(Boolean);
      const allImageUrls = [...new Set([...imageUrls, ...uploadedUrls])].slice(
        0,
        8,
      );
      if (!allImageUrls.length) {
        throw new Error("Add at least one image link or upload an image.");
      }
      const stockQuantity = Number(product.stockQuantity);
      if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
        throw new Error("Stock quantity must be a whole number of zero or more.");
      }
      if (
        product.newPrice === "" ||
        Number(product.newPrice) > Number(product.price)
      ) {
        throw new Error("Selling price is required and cannot exceed MRP.");
      }
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...product,
          stockQuantity,
          inStock: stockQuantity > 0,
          imageUrl: allImageUrls[0],
          images: allImageUrls,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to create listing");
      await Swal.fire({
        icon: "success",
        title: "Product added",
        text: `${result.name} is now listed in your store.`,
      });
      router.push("/seller");
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Could not add product",
        text: error.message || "Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (
    status === "loading" ||
    (status === "authenticated" && !accountType) ||
    status !== "authenticated" ||
    accountType !== "seller"
  ) {
    return null;
  }

  return (
    <main className={styles.page}>
      <Link href="/seller" className={styles.backLink}>
        <ArrowLeft size={17} />
        Back to dashboard
      </Link>
      <div className={styles.heading}>
        <span className={styles.eyebrow}>YOUR STORE</span>
        <h1>Add a product</h1>
        <p>Share the details and images shoppers need to discover your product.</p>
      </div>

      <form onSubmit={handleCreate} className={styles.form}>
        <section className={styles.formSection}>
          <div className={styles.sectionTitle}>
            <span className={styles.sectionIcon}><ImagePlus size={18} /></span>
            <div>
              <h2>Product details</h2>
              <p>Start with the basics shoppers will see first.</p>
            </div>
          </div>
          <label className={styles.field}>
            <span>Product name <b>*</b></span>
            <input
              name="name"
              value={product.name}
              onChange={handleChange}
              placeholder="e.g. Handcrafted silver necklace"
              maxLength={120}
              required
            />
          </label>
          <div className={styles.twoColumns}>
            <label className={styles.field}>
              <span>MRP (₹) <b>*</b></span>
              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={product.price}
                onChange={handleChange}
                placeholder="0.00"
                required
              />
            </label>
            <label className={styles.field}>
              <span>Selling price (₹) <b>*</b></span>
              <input
                name="newPrice"
                type="number"
                min="0"
                step="0.01"
                value={product.newPrice}
                onChange={handleChange}
                placeholder="0.00"
                required
              />
            </label>
          </div>
          <div className={styles.twoColumns}>
            <label className={styles.field}>
              <span>Category <b>*</b></span>
              <select name="category" value={product.category} onChange={handleChange} required>
                <option value="Clothing">Clothing</option>
                <option value="Electronics">Electronics</option>
                <option value="Jewelry">Jewelry</option>
                <option value="Footwear">Footwear</option>
                <option value="Kitchen">Kitchen</option>
                <option value="Beauty">Beauty</option>
              </select>
            </label>
            <label className={styles.field}>
              <span>Stock quantity <b>*</b></span>
              <input
                name="stockQuantity"
                type="number"
                min="0"
                step="1"
                value={product.stockQuantity}
                onChange={handleChange}
                placeholder="1"
                required
              />
            </label>
          </div>
          <label className={styles.field}>
            <span>Description</span>
            <textarea
              name="description"
              value={product.description}
              onChange={handleChange}
              placeholder="Describe the materials, details, and what makes it special."
              rows={5}
            />
          </label>
        </section>

        <section className={styles.formSection}>
          <div className={styles.sectionTitle}>
            <span className={styles.sectionIcon}><ImagePlus size={18} /></span>
            <div>
              <h2>Product photos</h2>
              <p>Add image links, upload files, or combine both.</p>
            </div>
          </div>
          <label className={styles.field}>
            <span>Image URLs</span>
            <textarea
              name="imageUrls"
              value={product.imageUrls}
              onChange={handleChange}
              placeholder={"Paste HTTPS image URLs, one per line\nhttps://images.unsplash.com/..."}
              rows={4}
            />
            <small>Separate links with commas or put each link on a new line.</small>
          </label>
          <label className={styles.field}>
            <span>Upload images</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              disabled={uploading}
            />
            <small>{uploading ? "Uploading…" : "Up to eight images, 5 MB each."}</small>
          </label>
          {uploadedUrls.length > 0 && (
            <small>{uploadedUrls.length} uploaded image(s) ready.</small>
          )}
        </section>

        <div className={styles.formActions}>
          <Link href="/seller" className={styles.cancelButton}>Cancel</Link>
          <button type="submit" className={styles.submitButton} disabled={saving}>
            {saving ? "Adding product…" : "Publish product"}
          </button>
        </div>
      </form>
    </main>
  );
}

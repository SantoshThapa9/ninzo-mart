"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  Box,
  Button,
  TextField,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Typography,
} from "@mui/material";

export default function AdminPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    imageUrl: "",
    description: "",
    category: "",
    collection: "",
  });
  const [loading, setLoading] = useState(false);

  const categories = ["Rings", "Earrings", "Necklace"];
  const collections = ["Casual", "Classic", "Engagement"];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to add product");
      }

      const newProduct = await response.json();
      Swal.fire({
        icon: "success",
        title: "success",
        text: `Item ${newProduct.name} Added Successfully`,
      });
      setFormData({
        name: "",
        price: "",
        imageUrl: "",
        description: "",
        category: "",
        collection: "",
      });

      setTimeout(() => {
        router.push("/products");
      }, 2000);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Something went wrong! Please check your internet and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
      }}
    >
      <Box component="section" sx={{ maxWidth: 600, mx: "auto", p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Welcome Admin
        </Typography>
        <Typography variant="body1" gutterBottom>
          Add a new product to the store
        </Typography>

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        >
          <TextField
            label="Product Name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            placeholder="Enter product name"
            fullWidth
          />

          <TextField
            label="Price in ₹"
            name="price"
            type="number"
            value={formData.price}
            onChange={handleInputChange}
            required
            placeholder="0.00"
            fullWidth
            inputProps={{ min: 0, step: 500 }}
          />

          <TextField
            label="Image URL"
            name="imageUrl"
            type="url"
            value={formData.imageUrl}
            onChange={handleInputChange}
            required
            placeholder="Image link"
            fullWidth
          />

          <FormControl fullWidth>
            <InputLabel id="category-label">Category</InputLabel>
            <Select
              labelId="category-label"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              label="Category"
            >
              {categories.map((category) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl required fullWidth>
            <InputLabel id="collection-label">Collection</InputLabel>
            <Select
              labelId="collection-label"
              name="collection"
              value={formData.collection}
              onChange={handleInputChange}
              label="Collection"
            >
              {collections.map((collection) => (
                <MenuItem key={collection} value={collection}>
                  {collection}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Enter product description"
            multiline
            rows={4}
            fullWidth
          />

          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              fullWidth
            >
              {loading ? "Adding Product..." : "Add Product"}
            </Button>
            <Button
              type="button"
              variant="outlined"
              onClick={() => router.push("/products")}
              fullWidth
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

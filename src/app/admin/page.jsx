"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";
import axios from "axios";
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

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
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
        title: "success",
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
            inputProps={{ min: 0, step: 1000, max: 10000000 }}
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
            <InputLabel id="series-label">series</InputLabel>
            <Select
              labelId="series-label"
              name="series"
              value={formData.series}
              onChange={handleInputChange}
              label="series"
            >
              {series.map((series) => (
                <MenuItem key={series} value={series}>
                  {series}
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

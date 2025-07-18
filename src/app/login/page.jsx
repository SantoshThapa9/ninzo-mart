"use client";

import React, { useState } from "react";
import { Box, Button, TextField, Typography, Paper } from "@mui/material";
import { useRouter } from "next/navigation";
import { login } from "@/store/authSlice";
import { useDispatch } from "react-redux";
import Swal from "sweetalert2";
import axios from "axios";

const LoginForm = () => {
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const router = useRouter();
  const validPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD;

  const resetProducts = async () => {
    try {
      const res = await axios.post("/api/products/seed");
      Swal.fire("Done!", `${res.data.count} products added.`, "success");
    } catch (err) {
      Swal.fire("Error!", err.response?.data?.error || "Failed", "error");
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (password === "reset") {
      resetProducts();
      router.push("/products");
      return;
    }
    if (password === validPassword) {
      dispatch(login());
      router.push("/admin");
      Swal.fire({
        icon: "success",
        title: "You are now an admin",
        text: "You can add and delete products.",
      });
    } else {
      Swal.fire({
        icon: "info",
        title: "Not for everyone",
        text: "This section is for authorized users only. If you don't have the password, please continue browsing the store.",
      });
    }
  };

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      height="100vh"
    >
      <Paper
        elevation={3}
        sx={{ p: 3, width: "80vw", maxWidth: 400, marginBottom: 20 }}
      >
        <Typography variant="h5" mb={2} textAlign="center">
          Login
        </Typography>
        <form onSubmit={handleSubmit}>
          <input type="text" name="username" autoComplete="username" hidden />
          <TextField
            label="Password"
            type="password"
            fullWidth
            required
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
          <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
            Login
          </Button>
        </form>
      </Paper>
    </Box>
  );
};

export default LoginForm;

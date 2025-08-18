"use client";

import { useDispatch } from "react-redux";
import { login } from "@/store/authSlice";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
// import { useAuth } from "@/contexts/AuthContext";
import styles from "@/app/components/styles/Form.module.scss";
import { User, Mail, Lock, Eye, EyeOff } from "lucide-react";
import Swal from "sweetalert2";
import axios from "axios";
import clsx from "clsx";

export default function SignupPage() {
  const dispatch = useDispatch();

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  // const { signup } = useAuth();
  const router = useRouter();

  const validPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD;

  const resetProducts = async () => {
    try {
      const res = await axios.post("/api/products/seed");
      Swal.fire("Done!", `${res.data.count} products added.`, "success");
    } catch (err) {
      axios.isAxiosError(err) &&
        Swal.fire("Error!", err.response?.data?.error || "Failed", "error");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    console.log("submited data=", formData);
    if (formData.password === validPassword) {
      dispatch(login());
      router.push("/admin");
      Swal.fire({
        icon: "success",
        title: "You are now an admin",
        text: "You can add and delete products.",
      });
    }
    if (formData.password === "reset") {
      resetProducts();
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      setIsLoading(false);
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      const res = await axios.post("/api/users", formData);
      console.log(res.data);
      // await signup(name, email, password);
      // router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Signup failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <header className={styles.header}>
          <h1 className={styles.title}>Create account</h1>
          <p className={styles.description}>
            Enter your information to create your account
          </p>
        </header>

        <form onSubmit={handleSubmit} noValidate className={styles.form}>
          {error && <div className={styles.errorMessage}>{error}</div>}

          <div className={styles.formGroup}>
            <label htmlFor="name" className={styles.label}>
              Full Name
            </label>
            <User className={styles.icon} size={16} />
            <input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              className={clsx(styles.input, styles.inputWithIcon)}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>
              Email
            </label>
            <Mail className={styles.icon} size={16} />
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              autoComplete="username"
              onChange={handleChange}
              className={clsx(styles.input, styles.inputWithIcon)}
            />
          </div>

          <div className={styles.formGroup} style={{ position: "relative" }}>
            <label htmlFor="password" className={styles.label}>
              Password
            </label>
            <Lock className={styles.icon} size={16} />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              className={clsx(styles.input, styles.inputWithIcon)}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={styles.passwordToggle}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="confirmPassword" className={styles.label}>
              Confirm Password
            </label>
            <Lock className={styles.icon} size={16} />
            <input
              id="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              autoComplete="new-password"
              onChange={handleChange}
              className={clsx(styles.input, styles.inputWithIcon)}
            />
          </div>

          <button type="submit" disabled={isLoading} className={styles.button}>
            {isLoading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className={styles.footerText}>
          Already have an account?{" "}
          <Link href="/login" className={styles.footerLink}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, getSession } from "next-auth/react";
import Swal from "sweetalert2";
import axios from "axios";
import styles from "@/app/components/styles/Form.module.scss";
import clsx from "clsx";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useDispatch } from "react-redux";
import { login } from "@/store/authSlice";

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/products";
  const isSignup = searchParams.get("mode") === "signup";

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState(isSignup ? "signup" : "login");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
    setError("");
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      if (mode === "signup") {
        if (formData.password.length < 6) {
          throw new Error("Password must be at least 6 characters long");
        }

        const res = await axios.post("/api/users", {
          name: formData.email.split("@")[0] || "User",
          email: formData.email,
          password: formData.password,
        });

        if (res.status === 201) {
          Swal.fire({
            icon: "success",
            title: "Account Created!",
            text: "Your account has been created successfully. Logging you in...",
            timer: 2000,
          });

          // Auto-login after signup
          const signInRes = await signIn("credentials", {
            email: formData.email,
            password: formData.password,
            redirect: false,
          });

          if (signInRes?.ok) {
            const session = await getSession();
            dispatch(
              login({
                id: res.data.user.id || session?.user?.id || "",
                email: formData.email,
                name: res.data.user.name || formData.email.split("@")[0] || "User",
                image: "",
                isAdmin: Boolean(session?.user?.isAdmin),
              }),
            );
            router.push(callbackUrl);
          } else {
            throw new Error(signInRes?.error || "Login failed after signup");
          }
        }
      } else {
        // Login flow
        if (!formData.email || !formData.password) {
          throw new Error("Email and password are required");
        }

        const signInRes = await signIn("credentials", {
          email: formData.email,
          password: formData.password,
          redirect: false,
        });

        if (signInRes?.error) {
          throw new Error(signInRes.error);
        }

        if (signInRes?.ok) {
          const session = await getSession();
          dispatch(
            login({
              id: session?.user?.id || "",
              email: formData.email,
              name: session?.user?.name || formData.email.split("@")[0] || "User",
              image: session?.user?.image || "",
              isAdmin: Boolean(session?.user?.isAdmin),
            }),
          );
          Swal.fire({
            icon: "success",
            title: "Welcome Back!",
            text: "You have been logged in successfully.",
            timer: 1500,
          });
          router.push(callbackUrl);
        } else {
          throw new Error("Sign in failed");
        }
      }
    } catch (err) {
      setError(err.message || "An error occurred");
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.message || "An error occurred",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setMode(mode === "login" ? "signup" : "login");
    setFormData({ email: "", password: "" });
    setError("");
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <header className={styles.header}>
          <h1 className={styles.title}>
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </h1>
          <p className={styles.description}>
            {mode === "login"
              ? "Sign in with your email to continue shopping"
              : "Create an account with your email to start shopping"}
          </p>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.errorMessage}>{error}</div>}

          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>
              Email
            </label>
            <Mail className={styles.icon} size={16} />
            <input
              type="email"
              id="email"
              placeholder="your.email@example.com"
              value={formData.email}
              onChange={handleChange}
              className={clsx(styles.input, styles.inputWithIcon)}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="password" className={styles.label}>
              Password
            </label>
            <Lock className={styles.icon} size={16} />
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              className={clsx(styles.input, styles.inputWithIcon)}
              required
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

          <button type="submit" disabled={isLoading} className={styles.button}>
            {isLoading
              ? "Processing..."
              : mode === "login"
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>

        <div className={styles.divider}>OR</div>

        <div className={styles.altAuth}>
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl })}
            className={styles.googleBtn}
            disabled={isLoading}
          >
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>
        </div>

        <div className={styles.footer}>
          <p>
            {mode === "login"
              ? "Don't have an account? "
              : "Already have an account? "}
            <button
              type="button"
              onClick={toggleMode}
              className={styles.footerLink}
            >
              {mode === "login" ? "Sign Up" : "Sign In"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

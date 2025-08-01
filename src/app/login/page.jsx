"use client";

// import React, { useState } from "react";
// import styles from "./LoginForm.module.scss";
// import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
// import Swal from "sweetalert2";
// import axios from "axios";
import { login } from "@/store/authSlice";

// const LoginForm = () => {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const router = useRouter();
//   const validPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD;

//   const resetProducts = async () => {
//     try {
//       const res = await axios.post("/api/products/seed");
//       Swal.fire("Done!", `${res.data.count} products added.`, "success");
//     } catch (err) {
//       Swal.fire("Error!", err.response?.data?.error || "Failed", "error");
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const response = await axios.post("/api/users", { email, password });
//     console.log(response);
//     if (password === "reset") {
//       resetProducts();
//       router.push("/products");
//       return;
//     }

//     if (password === validPassword) {
//       dispatch(login());
//       router.push("/admin");
//       Swal.fire({
//         icon: "success",
//         title: "You are now an admin",
//         text: "You can add and delete products.",
//       });
//     }
//   };

//   return (
//     <div className={styles.container}>
//       <form onSubmit={handleSubmit} className={styles.form}>
//         <h2>Login</h2>
//         <input
//           type="email"
//           placeholder="Email"
//           autoComplete="email"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//           required
//         />
//         <input
//           type="password"
//           placeholder="Password"
//           autoComplete="current-password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//           required
//         />
//         <button type="submit">Login</button>
//       </form>
//     </div>
//   );
// };

// export default LoginForm;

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

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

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
    // console.log("submited data,", email, password);
    if (password === validPassword) {
      dispatch(login());
      router.push("/admin");
      Swal.fire({
        icon: "success",
        title: "You are now an admin",
        text: "You can add and delete products.",
      });
    }
    if (password === "reset") {
      resetProducts();
    }

    // const handleSubmit = async (e) => {
    //   e.preventDefault();
    //   const response = await axios.post("/api/users", { email, password });
    //   console.log(response);
    //   if (password === "reset") {
    //     resetProducts();
    //     router.push("/products");
    //     return;
    //   }

    //   if (password === validPassword) {
    //     dispatch(login());
    //     router.push("/admin");
    //     Swal.fire({
    //       icon: "success",
    //       title: "You are now an admin",
    //       text: "You can add and delete products.",
    //     });
    //   }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      setIsLoading(false);
      return;
    }

    try {
      // await signup(name, email, password);
      router.push("/dashboard");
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
              value={name}
              onChange={(e) => setName(e.target.value)}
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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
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

"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Swal from "sweetalert2";
import styles from "@/app/components/styles/Form.module.scss";
import clsx from "clsx";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useSupabaseAuth } from "@/lib/supabase/AuthProvider";

const HOME_PATH = "/";

function getSafeCallbackUrl(value) {
  const baseUrl = "https://ninzo-mart.invalid";
  try {
    const callbackUrl = new URL(value, baseUrl);
    return callbackUrl.origin === baseUrl
      ? `${callbackUrl.pathname}${callbackUrl.search}${callbackUrl.hash}`
      : HOME_PATH;
  } catch {
    return HOME_PATH;
  }
}

function getGoogleSignInErrorMessage(error) {
  const message = error instanceof Error ? error.message : "";
  if (/unsupported provider|provider is not enabled/i.test(message)) {
    return "Google sign-in is not enabled for this Supabase project. Enable Google in Supabase Dashboard under Authentication → Sign In / Providers.";
  }
  return message || "Google sign-in failed. Please try again.";
}

function getEmailAuthErrorMessage(error) {
  const message = error instanceof Error ? error.message : "";
  if (/email address not authorized/i.test(message)) {
    return "We could not send the email. Please contact support.";
  }
  return message || "Could not send the email. Please try again.";
}

function getEmailConfirmationRedirect() {
  return `${window.location.origin}/auth/callback?next=${encodeURIComponent(
    HOME_PATH,
  )}`;
}

function getPasswordResetRedirect() {
  return `${window.location.origin}/auth/callback?next=${encodeURIComponent(
    "/reset-password",
  )}`;
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedCallbackUrl = searchParams.get("callbackUrl") || HOME_PATH;
  const callbackUrl = getSafeCallbackUrl(requestedCallbackUrl);
  const { refreshProfile } = useSupabaseAuth();
  const isAdminAccess = searchParams.get("accountType") === "admin";
  const isSignup = !isAdminAccess && searchParams.get("mode") === "signup";
  const callbackError =
    searchParams.get("error") === "suspended"
      ? "This account is suspended. Contact support if you believe this is a mistake."
      : searchParams.get("error") === "auth" ||
          searchParams.get("error") === "google"
        ? "The authentication link could not be completed. Please request a new one and try again."
      : "";

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [mode, setMode] = useState(isSignup ? "signup" : "login");
  const [error, setError] = useState(callbackError);
  const [confirmationMessage, setConfirmationMessage] = useState("");
  const [resetMessage, setResetMessage] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    accessPassword: "",
  });
  const googleSignInDisabled = isLoading || isAdminAccess;

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
    setError("");
    if (id === "email") {
      setConfirmationMessage("");
      setResetMessage("");
    }
  };

  const verifyAdminAccess = async () => {
    const response = await fetch("/api/account/verify-admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessPassword: formData.accessPassword }),
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || "Failed to verify admin access");
    }
  };

  const getDestination = () => {
    if (callbackUrl !== HOME_PATH) return callbackUrl;
    if (isAdminAccess) return "/admin";
    return HOME_PATH;
  };

  const handleResendConfirmation = async () => {
    const email = formData.email.trim();
    if (!email) {
      setError("Enter your email address above to resend the confirmation email.");
      return;
    }

    setIsResending(true);
    setError("");
    try {
      const { error: resendError } = await createClient().auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: getEmailConfirmationRedirect() },
      });
      if (resendError) throw resendError;
      setConfirmationMessage(
        `Confirmation email resent to ${email}. Check your inbox and spam folder.`,
      );
    } catch (resendError) {
      setError(getEmailAuthErrorMessage(resendError));
    } finally {
      setIsResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setConfirmationMessage("");
    setResetMessage("");
    let signInSucceeded = false;
    let existingAccountSignIn = false;

    try {
      if (mode === "forgot-password") {
        const email = formData.email.trim();
        if (!email) throw new Error("Enter your email address.");

        const { error: resetError } =
          await createClient().auth.resetPasswordForEmail(email, {
            redirectTo: getPasswordResetRedirect(),
          });
        if (resetError) throw resetError;

        setResetMessage(
          "If an account exists for that email, a password reset link will be sent. Check your inbox and spam folder.",
        );
        return;
      } else if (mode === "signup") {
        if (formData.password.length < 6) {
          throw new Error("Password must be at least 6 characters long");
        }

        const supabase = createClient();
        const email = formData.email.trim();
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password: formData.password,
          options: {
            data: { name: email.split("@")[0] || "User" },
            emailRedirectTo: getEmailConfirmationRedirect(),
          },
        });
        const isExistingAccountError =
          signUpError?.code === "user_already_exists" ||
          signUpError?.code === "email_exists" ||
          /user already registered/i.test(signUpError?.message || "");
        if (signUpError && !isExistingAccountError) throw signUpError;

        existingAccountSignIn =
          isExistingAccountError ||
          (!data?.session && data?.user?.identities?.length === 0);

        if (!data?.session && !existingAccountSignIn) {
          setConfirmationMessage(
            `Check your email at ${email} to confirm your account. Check your spam folder too. Contact support if it does not arrive.`,
          );
          return;
        }

        if (existingAccountSignIn) {
          setMode("login");
        } else {
          await refreshProfile();
          router.push(HOME_PATH);
          return;
        }
      }

      if (mode === "login" || existingAccountSignIn) {
        if (!formData.email || !formData.password) {
          throw new Error("Email and password are required");
        }
        if (isAdminAccess && !formData.accessPassword) {
          throw new Error("The admin access code is required");
        }

        const supabase = createClient();
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: formData.email.trim(),
          password: formData.password,
        });
        if (signInError) throw signInError;
        signInSucceeded = true;

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("account_type,is_suspended")
          .eq("id", data.user.id)
          .single();
        if (profileError) throw profileError;
        if (profile.is_suspended) {
          await supabase.auth.signOut();
          throw new Error("This account is suspended. Contact support for assistance.");
        }
        if (isAdminAccess && profile.account_type !== "admin") {
          await supabase.auth.signOut();
          throw new Error("This account does not have admin access.");
        }
        if (isAdminAccess) {
          await verifyAdminAccess();
        }
        await refreshProfile();

        Swal.fire({
          icon: "success",
          title: "Welcome Back!",
          text: "You have been logged in successfully.",
          timer: 1500,
        });
        router.push(getDestination());
      }
    } catch (err) {
      if (signInSucceeded) {
        const { error: signOutError } = await createClient().auth.signOut();
        if (signOutError) console.error("Could not sign out after failed login:", signOutError.message);
      }
      const errorMessage =
        (mode === "signup" && !existingAccountSignIn) ||
        mode === "forgot-password"
          ? getEmailAuthErrorMessage(err)
          : err.message || "An error occurred";
      setError(errorMessage);
      if (mode !== "forgot-password") {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: errorMessage,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setMode(mode === "login" ? "signup" : "login");
    setFormData({
      email: "",
      password: "",
      accessPassword: "",
    });
    setError("");
    setConfirmationMessage("");
    setResetMessage("");
  };

  const handleBackToLogin = () => {
    setMode("login");
    setError("");
    setResetMessage("");
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError("");

    try {
      const { error: oauthError } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            mode === "signup" ? HOME_PATH : getDestination(),
          )}`,
          queryParams: { prompt: "select_account" },
        },
      });
      if (oauthError) throw oauthError;
    } catch (err) {
      setError(getGoogleSignInErrorMessage(err));
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <header className={styles.header}>
          <h1 className={styles.title}>
            {mode === "signup"
              ? "Create Account"
              : mode === "forgot-password"
                ? "Forgot Password"
                : "Welcome Back"}
          </h1>
          <p className={styles.description}>
            {isAdminAccess
              ? "Sign in with your admin account and enter the admin access code"
              : mode === "signup"
                ? "Create your customer account with email or Google"
                : mode === "forgot-password"
                  ? "Enter your email and we’ll send a link to reset your password."
                  : mode === "login"
                ? "Sign in with email or Google to continue"
                : ""}
          </p>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.errorMessage}>{error}</div>}
          {confirmationMessage && (
            <div className={styles.confirmationNotice} role="status">
              <p>{confirmationMessage}</p>
              <button
                className={styles.resendButton}
                disabled={isLoading || isResending}
                onClick={handleResendConfirmation}
                type="button"
              >
                {isResending ? "Sending..." : "Resend confirmation email"}
              </button>
            </div>
          )}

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

          {mode !== "forgot-password" && (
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
          )}

          {isAdminAccess && (
            <div className={styles.formGroup}>
              <label htmlFor="accessPassword" className={styles.label}>
                Admin access code
              </label>
              <Lock className={styles.icon} size={16} />
              <input
                type="password"
                id="accessPassword"
                value={formData.accessPassword}
                onChange={handleChange}
                className={clsx(styles.input, styles.inputWithIcon)}
                autoComplete="off"
                required
              />
            </div>
          )}

          <button type="submit" disabled={isLoading} className={styles.button}>
            {isLoading
              ? mode === "forgot-password"
                ? "Sending reset link..."
                : "Processing..."
              : mode === "signup"
                ? "Create Account"
                : mode === "forgot-password"
                  ? "Send reset link"
                  : "Sign In"}
          </button>
          {mode === "login" && !isAdminAccess && (
            <p className={styles.footerText}>
              <button
                className={styles.footerLink}
                onClick={() => {
                  setMode("forgot-password");
                  setError("");
                  setResetMessage("");
                }}
                type="button"
              >
                Forgot password?
              </button>
            </p>
          )}
        </form>

        {!isAdminAccess && mode !== "forgot-password" && (
          <>
            <div className={styles.divider}>OR</div>
            <div className={styles.altAuth}>
          <button
            type="button"
            onClick={handleGoogleSignIn}
            className={styles.googleBtn}
            disabled={googleSignInDisabled}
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
          </>
        )}

        {!isAdminAccess && mode === "forgot-password" && (
          <div className={styles.footer}>
            <p>
              Remembered it?{" "}
              <button
                type="button"
                onClick={handleBackToLogin}
                className={styles.footerLink}
              >
                Back to Sign In
              </button>
            </p>
          </div>
        )}

        {!isAdminAccess && mode !== "forgot-password" && (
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
        )}
        {resetMessage && (
          <div className={styles.confirmationNotice} role="status">
            {resetMessage}
          </div>
        )}
      </div>
    </div>
  );
}

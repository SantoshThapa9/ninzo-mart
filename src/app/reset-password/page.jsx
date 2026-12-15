"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "@/app/components/styles/Form.module.scss";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [hasSession, setHasSession] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isUpdated, setIsUpdated] = useState(false);

  useEffect(() => {
    let active = true;

    try {
      createClient()
        .auth.getSession()
        .then(({ data, error: sessionError }) => {
          if (!active) return;
          if (sessionError) setError(sessionError.message);
          setHasSession(Boolean(data.session));
        })
        .catch((sessionError) => {
          if (!active) return;
          setError(sessionError.message || "Could not verify the reset link.");
          setHasSession(false);
        });
    } catch (sessionError) {
      setError(sessionError.message || "Could not verify the reset link.");
      setHasSession(false);
    }

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const { error: updateError } = await createClient().auth.updateUser({
        password,
      });
      if (updateError) throw updateError;
      setIsUpdated(true);
    } catch (updateError) {
      setError(updateError.message || "Could not update your password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.container}>
      <section className={styles.card}>
        <header className={styles.header}>
          <h1 className={styles.title}>Reset Password</h1>
          <p className={styles.description}>
            Choose a new password for your account.
          </p>
        </header>

        {error && <div className={styles.errorMessage} role="alert">{error}</div>}

        {hasSession === null ? (
          <p className={styles.footerText}>Verifying your reset link…</p>
        ) : !hasSession ? (
          <>
            <p className={styles.footerText}>
              This reset link is invalid or expired. Request a new one and try
              again.
            </p>
            <Link className={styles.footerLink} href="/login">
              Return to sign in
            </Link>
          </>
        ) : isUpdated ? (
          <>
            <div className={styles.confirmationNotice} role="status">
              Your password has been updated.
            </div>
            <Link className={styles.footerLink} href="/">
              Continue to home
            </Link>
          </>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="password">
                New password
              </label>
              <input
                autoComplete="new-password"
                className={styles.input}
                id="password"
                minLength={6}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="confirmPassword">
                Confirm new password
              </label>
              <input
                autoComplete="new-password"
                className={styles.input}
                id="confirmPassword"
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                type="password"
                value={confirmPassword}
              />
            </div>
            <button className={styles.button} disabled={isLoading} type="submit">
              {isLoading ? "Updating password..." : "Update password"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}

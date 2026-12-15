"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BadgeCheck, Store } from "lucide-react";
import { useSupabaseAuth } from "@/lib/supabase/AuthProvider";
import styles from "./page.module.scss";

export default function SellerApplicationPage() {
  const router = useRouter();
  const {
    accountType,
    accountSuspended,
    refreshProfile,
    status: authStatus,
  } = useSupabaseAuth();
  const [application, setApplication] = useState(null);
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadApplication = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/account/seller-application");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to load your seller application");
      }
      setApplication(result.application || null);
      setStoreName(result.application?.store_name || "");
      setStoreDescription(result.application?.store_description || "");
      if (result.application?.status === "approved") {
        await refreshProfile();
      }
    } catch (loadError) {
      setError(loadError.message || "Failed to load your seller application");
    } finally {
      setLoading(false);
    }
  }, [refreshProfile]);

  useEffect(() => {
    if (authStatus === "loading" || (authStatus === "authenticated" && !accountType && !accountSuspended)) {
      return;
    }
    if (authStatus !== "authenticated") {
      router.replace("/login?callbackUrl=%2Fseller%2Fapply");
      return;
    }
    if (accountSuspended) {
      router.replace("/login?error=suspended");
      return;
    }
    if (accountType === "admin") {
      router.replace("/admin");
      return;
    }
    if (accountType === "seller") {
      router.replace("/seller");
      return;
    }
    loadApplication();
  }, [accountSuspended, accountType, authStatus, loadApplication, router]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/account/seller-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeName, storeDescription }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to submit your seller application");
      }
      setApplication(result.application);
    } catch (submitError) {
      setError(submitError.message || "Failed to submit your seller application");
    } finally {
      setSubmitting(false);
    }
  };

  if (
    authStatus === "loading" ||
    (authStatus === "authenticated" && !accountType && !accountSuspended) ||
    authStatus !== "authenticated" ||
    accountSuspended ||
    accountType === "admin" ||
    accountType === "seller"
  ) {
    return null;
  }

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <span className={styles.icon}><Store size={23} /></span>
        <p className={styles.eyebrow}>SELL ON NINZO MART</p>
        <h1>Tell us about your store</h1>
        <p className={styles.intro}>
          Apply as a seller at no cost. Our team will review your store details
          before enabling your seller dashboard.
        </p>

        {error && <p className={styles.error} role="alert">{error}</p>}

        {loading ? (
          <p className={styles.loading}>Checking your application…</p>
        ) : application?.status === "pending" ? (
          <>
            <div className={styles.statusCard} role="status">
              <span className={styles.statusIcon}><BadgeCheck size={19} /></span>
              <div>
                <strong>Your application is under review</strong>
                <p>
                  We’ll unlock your seller dashboard once an admin approves your
                  application.
                </p>
              </div>
            </div>
            <button
              className={styles.checkButton}
              disabled={loading}
              onClick={loadApplication}
              type="button"
            >
              {loading ? "Checking…" : "Check review status"}
            </button>
          </>
        ) : (
          <>
            {application?.status === "rejected" && (
              <p className={styles.notice}>
                Your previous application was not approved. Update your store
                details and submit again for review.
              </p>
            )}
            <form className={styles.form} onSubmit={handleSubmit}>
              <label>
                Store name
                <input
                  autoComplete="organization"
                  maxLength={100}
                  onChange={(event) => setStoreName(event.target.value)}
                  required
                  value={storeName}
                />
              </label>
              <label>
                What do you sell?
                <textarea
                  maxLength={2000}
                  onChange={(event) => setStoreDescription(event.target.value)}
                  placeholder="Describe your products and the story behind your store."
                  rows={5}
                  value={storeDescription}
                />
              </label>
              <button disabled={submitting} type="submit">
                {submitting ? "Sending for review…" : "Submit application"}
                {!submitting && <ArrowRight size={17} />}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}

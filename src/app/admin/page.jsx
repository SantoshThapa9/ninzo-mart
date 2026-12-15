"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  BadgeCheck,
  Box,
  CircleUserRound,
  ShieldAlert,
  Store,
  Trash2,
  UsersRound,
} from "lucide-react";
import { useSupabaseAuth } from "@/lib/supabase/AuthProvider";
import ProductImage from "@/app/components/ProductImage";
import styles from "./dashboard.module.scss";

const isSuspendedSeller = (account) =>
  account.account_type === "user" && Boolean(account.store_name?.trim());

const currency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

export default function AdminPage() {
  const router = useRouter();
  const { accountType, status } = useSupabaseAuth();
  const [accounts, setAccounts] = useState([]);
  const [applications, setApplications] = useState([]);
  const [products, setProducts] = useState([]);
  const [productTotal, setProductTotal] = useState(0);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [applicationsLoading, setApplicationsLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [reviewingApplicationId, setReviewingApplicationId] = useState(null);
  const [removingProductId, setRemovingProductId] = useState(null);
  const [error, setError] = useState("");
  const [applicationsError, setApplicationsError] = useState("");
  const [productsError, setProductsError] = useState("");
  const [accountSearch, setAccountSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/sellers");
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Failed to load accounts");
      setAccounts(result.accounts || []);
      setDrafts(
        Object.fromEntries(
          (result.accounts || []).map((account) => [
            account.id,
            {
              role: account.account_type,
              storeName: account.store_name || "",
              storeDescription: account.store_description || "",
            },
          ]),
        ),
      );
    } catch (loadError) {
      setError(loadError.message || "Failed to load marketplace accounts");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError("");
    try {
      const response = await fetch("/api/products?limit=100&sort=newest");
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Failed to load listings");
      setProducts(result.products || []);
      setProductTotal(result.total || 0);
    } catch (loadError) {
      setProductsError(
        loadError.message || "Failed to load marketplace listings",
      );
    } finally {
      setProductsLoading(false);
    }
  }, []);

  const loadApplications = useCallback(async () => {
    setApplicationsLoading(true);
    setApplicationsError("");
    try {
      const response = await fetch("/api/admin/seller-applications");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to load seller applications");
      }
      setApplications(result.applications || []);
    } catch (loadError) {
      setApplicationsError(
        loadError.message || "Failed to load seller applications",
      );
    } finally {
      setApplicationsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "loading" || !accountType) return;
    if (
      status !== "authenticated" ||
      accountType !== "admin"
    ) {
      router.replace("/products");
      return;
    }
    loadAccounts();
    loadProducts();
    loadApplications();
  }, [
    accountType,
    loadAccounts,
    loadApplications,
    loadProducts,
    router,
    status,
  ]);

  useEffect(() => {
    if (status !== "authenticated" || accountType !== "admin") return;

    const refreshAdminData = () => {
      if (document.visibilityState === "hidden") return;
      void Promise.all([
        loadAccounts(),
        loadProducts(),
        loadApplications(),
      ]);
    };
    const intervalId = window.setInterval(refreshAdminData, 30000);
    window.addEventListener("focus", refreshAdminData);
    document.addEventListener("visibilitychange", refreshAdminData);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshAdminData);
      document.removeEventListener("visibilitychange", refreshAdminData);
    };
  }, [accountType, loadAccounts, loadApplications, loadProducts, status]);

  const metrics = useMemo(() => {
    const sellers = accounts.filter(
      (account) => account.account_type === "seller" && !account.is_suspended,
    );
    const suspended = accounts.filter(
      (account) => account.is_suspended || isSuspendedSeller(account),
    );
    return {
      sellers: sellers.length,
      suspended: suspended.length,
      shoppers: accounts.filter(
        (account) =>
          account.account_type === "user" &&
          !account.is_suspended &&
          !isSuspendedSeller(account),
      ).length,
    };
  }, [accounts]);

  const categoryStats = useMemo(() => {
    const counts = new Map();
    products.forEach((product) => {
      const category = product.category || "Other";
      counts.set(category, (counts.get(category) || 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [products]);

  const filteredAccounts = useMemo(() => {
    const search = accountSearch.trim().toLowerCase();
    if (!search) return accounts;
    return accounts.filter((account) =>
      [account.name, account.store_name]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search)),
    );
  }, [accountSearch, accounts]);

  const filteredProducts = useMemo(() => {
    const search = productSearch.trim().toLowerCase();
    if (!search) return products;
    return products.filter((product) =>
      [
        product.name,
        product.category,
        product.seller?.store_name,
        product.seller?.name,
        product.slug,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search)),
    );
  }, [productSearch, products]);

  const updateDraft = (id, field, value) => {
    setDrafts((current) => ({
      ...current,
      [id]: { ...current[id], [field]: value },
    }));
  };

  const saveAccount = async (account) => {
    const draft = drafts[account.id];
    if (!draft) return;

    if (account.account_type === "seller" && draft.role === "user") {
      const confirmation = await Swal.fire({
        icon: "warning",
        title: "Suspend this seller?",
        text: "Seller privileges will be removed. Store details are kept so this seller can be reactivated later.",
        showCancelButton: true,
        confirmButtonText: "Suspend seller",
        confirmButtonColor: "#b42318",
      });
      if (!confirmation.isConfirmed) return;
    }

    setSavingId(account.id);
    setError("");
    try {
      const response = await fetch("/api/admin/sellers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: account.id,
          role: draft.role,
          storeName: draft.storeName,
          storeDescription: draft.storeDescription,
        }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Failed to update account");
      await Swal.fire({
        icon: "success",
        title:
          draft.role === "seller" ? "Seller access updated" : "Account updated",
        text:
          draft.role === "seller"
            ? `${draft.storeName} can now sell on the marketplace.`
            : isSuspendedSeller(account)
              ? "Seller access has been suspended."
              : `${account.name} is now a customer.`,
      });
      await loadAccounts();
    } catch (saveError) {
      setError(saveError.message || "Failed to update account");
    } finally {
      setSavingId(null);
    }
  };

  const toggleAccountSuspension = async (account) => {
    const suspended = !account.is_suspended;
    const confirmation = await Swal.fire({
      icon: "warning",
      title: suspended ? "Suspend this account?" : "Reactivate this account?",
      text: suspended
        ? "This customer or seller will lose access to account features."
        : "This account will regain access to marketplace features.",
      showCancelButton: true,
      confirmButtonText: suspended ? "Suspend account" : "Reactivate account",
      confirmButtonColor: suspended ? "#b42318" : undefined,
    });
    if (!confirmation.isConfirmed) return;

    setSavingId(account.id);
    setError("");
    try {
      const response = await fetch("/api/admin/sellers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: account.id, suspended }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to update account suspension");
      }
      await loadAccounts();
    } catch (saveError) {
      setError(saveError.message || "Failed to update account suspension");
    } finally {
      setSavingId(null);
    }
  };

  const reviewApplication = async (application, decision) => {
    const approved = decision === "approved";
    const confirmation = await Swal.fire({
      icon: approved ? "question" : "warning",
      title: approved
        ? "Approve seller application?"
        : "Reject seller application?",
      text: application.store_name,
      showCancelButton: true,
      confirmButtonText: approved ? "Approve seller" : "Reject application",
      confirmButtonColor: approved ? undefined : "#b42318",
    });
    if (!confirmation.isConfirmed) return;

    setReviewingApplicationId(application.user_id);
    setApplicationsError("");
    try {
      const response = await fetch("/api/admin/seller-applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: application.user_id,
          decision,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to review seller application");
      }
      await Promise.all([loadApplications(), loadAccounts()]);
    } catch (reviewError) {
      setApplicationsError(
        reviewError.message || "Failed to review seller application",
      );
    } finally {
      setReviewingApplicationId(null);
    }
  };

  const removeProduct = async (product) => {
    const confirmation = await Swal.fire({
      icon: "warning",
      title: "Remove this marketplace listing?",
      text: product.name,
      showCancelButton: true,
      confirmButtonText: "Remove listing",
      confirmButtonColor: "#b42318",
    });
    if (!confirmation.isConfirmed) return;

    setRemovingProductId(product._id);
    setProductsError("");
    try {
      const response = await fetch(`/api/products/${product._id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Failed to remove listing");
      setProducts((current) =>
        current.filter((item) => item._id !== product._id),
      );
      setProductTotal((current) => Math.max(current - 1, 0));
    } catch (removeError) {
      setProductsError(
        removeError.message || "Failed to remove marketplace listing",
      );
    } finally {
      setRemovingProductId(null);
    }
  };

  if (
    status === "loading" ||
    !accountType ||
    status !== "authenticated" ||
    accountType !== "admin"
  ) {
    return null;
  }

  return (
    <main className={styles.dashboard}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>MARKETPLACE CONTROL</span>
          <h1>Admin dashboard</h1>
          <p>
            Monitor the marketplace, manage seller access, and review listings.
          </p>
        </div>
        <span className={styles.adminBadge}>
          <BadgeCheck size={17} /> Admin
        </span>
      </header>

      {error && <div className={styles.error}>{error}</div>}
      {applicationsError && (
        <div className={styles.error}>{applicationsError}</div>
      )}

      <section className={styles.metrics} aria-label="Marketplace overview">
        <article className={styles.metricCard}>
          <span className={styles.metricIcon}>
            <Store size={19} />
          </span>
          <span className={styles.metricLabel}>Active sellers</span>
          <strong>{loading ? "—" : metrics.sellers}</strong>
          <span className={styles.metricFoot}>Approved marketplace stores</span>
        </article>
        <article className={styles.metricCard}>
          <span className={`${styles.metricIcon} ${styles.green}`}>
            <Box size={19} />
          </span>
          <span className={styles.metricLabel}>Product listings</span>
          <strong>{productsLoading ? "—" : productTotal}</strong>
          <span className={styles.metricFoot}>
            Available marketplace products
          </span>
        </article>
        <article className={styles.metricCard}>
          <span className={`${styles.metricIcon} ${styles.blue}`}>
            <UsersRound size={19} />
          </span>
          <span className={styles.metricLabel}>Customers</span>
          <strong>{loading ? "—" : metrics.shoppers}</strong>
          <span className={styles.metricFoot}>
            Marketplace shopper accounts
          </span>
        </article>
        <article className={styles.metricCard}>
          <span className={`${styles.metricIcon} ${styles.red}`}>
            <ShieldAlert size={19} />
          </span>
          <span className={styles.metricLabel}>Suspended accounts</span>
          <strong>{loading ? "—" : metrics.suspended}</strong>
          <span className={styles.metricFoot}>
            Customer or seller access disabled
          </span>
        </article>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Seller applications</h2>
            <p>Review store details before enabling seller access.</p>
          </div>
          <span className={styles.viewAll}>{applications.length} pending</span>
        </div>
        {applicationsLoading ? (
          <p className={styles.loading}>Loading seller applications…</p>
        ) : applications.length ? (
          <div className={styles.accountList}>
            {applications.map((application) => (
              <article className={styles.accountCard} key={application.user_id}>
                <div className={styles.accountHeader}>
                  <span className={styles.avatar}>
                    {application.profiles?.name?.trim()?.[0]?.toUpperCase() || (
                      <CircleUserRound size={18} />
                    )}
                  </span>
                  <span className={styles.accountInfo}>
                    <strong>
                      {application.profiles?.name || "Marketplace user"}
                    </strong>
                    <small>{application.store_name}</small>
                  </span>
                  <span className={`${styles.badge} ${styles.active}`}>
                    Pending
                  </span>
                </div>
                <p className={styles.applicationDescription}>
                  {application.store_description ||
                    "No store description provided."}
                </p>
                <div className={styles.applicationActions}>
                  <button
                    className={styles.saveButton}
                    disabled={reviewingApplicationId === application.user_id}
                    onClick={() => reviewApplication(application, "approved")}
                    type="button"
                  >
                    {reviewingApplicationId === application.user_id
                      ? "Saving…"
                      : "Approve seller"}
                  </button>
                  <button
                    className={styles.removeButton}
                    disabled={reviewingApplicationId === application.user_id}
                    onClick={() => reviewApplication(application, "rejected")}
                    type="button"
                  >
                    Reject
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <Store size={24} />
            <p>No seller applications are waiting for review.</p>
          </div>
        )}
      </section>

      <section className={styles.overviewGrid}>
        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Listing categories</h2>
              <p>Category mix across the latest listings</p>
            </div>
            <span className={styles.viewAll}>{productTotal} total</span>
          </div>
          {productsLoading ? (
            <p className={styles.loading}>Loading listings…</p>
          ) : categoryStats.length ? (
            <div className={styles.categoryList}>
              {categoryStats.map(([category, count]) => (
                <div className={styles.categoryRow} key={category}>
                  <div className={styles.categoryLabel}>
                    <span>{category}</span>
                    <strong>{count}</strong>
                  </div>
                  <div className={styles.barTrack}>
                    <span
                      className={styles.barFill}
                      style={{
                        width: `${Math.max((count / Math.max(...categoryStats.map((item) => item[1]))) * 100, 4)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <Box size={24} />
              <p>No product listings yet.</p>
            </div>
          )}
        </article>

        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Seller accounts</h2>
              <p>Approve, update, or suspend seller access</p>
            </div>
            <span className={styles.viewAll}>{filteredAccounts.length} accounts</span>
          </div>
          <label className={styles.searchBox}>
            <span>Search seller or store</span>
            <input
              type="search"
              value={accountSearch}
              onChange={(event) => setAccountSearch(event.target.value)}
              placeholder="Seller name or store name"
            />
          </label>
          {loading ? (
            <p className={styles.loading}>Loading accounts…</p>
          ) : filteredAccounts.length ? (
            <div className={styles.accountList}>
              {filteredAccounts.map((account) => {
                const draft = drafts[account.id] || {};
                const suspended = isSuspendedSeller(account);
                const hasStoreProfile =
                  account.account_type === "seller" ||
                  suspended ||
                  draft.role === "seller";
                return (
                  <article key={account.id} className={styles.accountCard}>
                    <div className={styles.accountHeader}>
                      <span className={styles.avatar}>
                        {account.name?.trim()?.[0]?.toUpperCase() || (
                          <CircleUserRound size={18} />
                        )}
                      </span>
                      <span className={styles.accountInfo}>
                        <strong>{account.name || "Marketplace user"}</strong>
                        <small>
                          {account.store_name || "Customer account"}
                        </small>
                      </span>
                      <span
                        className={`${styles.badge} ${account.is_suspended || suspended ? styles.suspended : account.account_type === "seller" ? styles.active : ""}`}
                      >
                        {account.is_suspended
                          ? "Account suspended"
                          : suspended
                            ? "Seller suspended"
                            : account.account_type === "seller"
                              ? "Active seller"
                              : "Customer"}
                      </span>
                    </div>

                    <label className={styles.field}>
                      <span>Account access</span>
                      <select
                        value={draft.role || account.account_type}
                        onChange={(event) =>
                          updateDraft(account.id, "role", event.target.value)
                        }
                      >
                        {account.account_type === "seller" ? (
                          <>
                            <option value="seller">Active seller</option>
                            <option value="user">Suspend seller</option>
                          </>
                        ) : suspended ? (
                          <>
                            <option value="user">Seller suspended</option>
                            <option value="seller">Reactivate seller</option>
                          </>
                        ) : (
                          <>
                            <option value="user">Customer</option>
                          </>
                        )}
                      </select>
                    </label>

                    {hasStoreProfile && (
                      <>
                        <label className={styles.field}>
                          <span>Store name</span>
                          <input
                            value={draft.storeName || ""}
                            onChange={(event) =>
                              updateDraft(
                                account.id,
                                "storeName",
                                event.target.value,
                              )
                            }
                            placeholder="Store name"
                            required={draft.role === "seller"}
                          />
                        </label>
                        <label className={styles.field}>
                          <span>Store description</span>
                          <textarea
                            value={draft.storeDescription || ""}
                            onChange={(event) =>
                              updateDraft(
                                account.id,
                                "storeDescription",
                                event.target.value,
                              )
                            }
                            rows={2}
                            placeholder="A short description of the store"
                          />
                        </label>
                      </>
                    )}
                    <button
                      type="button"
                      className={styles.saveButton}
                      disabled={
                        savingId === account.id ||
                        (draft.role === "seller" && !draft.storeName?.trim())
                      }
                      onClick={() => saveAccount(account)}
                    >
                      {savingId === account.id
                        ? "Saving…"
                        : draft.role === "user" &&
                            account.account_type === "seller"
                          ? "Suspend seller"
                          : draft.role === "seller" &&
                              account.account_type !== "seller"
                            ? "Activate seller"
                            : "Save account"}
                    </button>
                    <button
                      type="button"
                      className={styles.removeButton}
                      disabled={savingId === account.id}
                      onClick={() => toggleAccountSuspension(account)}
                    >
                      {account.is_suspended
                        ? "Reactivate account"
                        : "Suspend account"}
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <UsersRound size={24} />
              <p>
                {accountSearch
                  ? "No seller or store matches this search."
                  : "No customer or seller accounts found."}
              </p>
            </div>
          )}
        </article>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Marketplace listings</h2>
            <p>Remove products that should no longer be available for sale.</p>
          </div>
          <span className={styles.viewAll}>{filteredProducts.length} shown</span>
        </div>
        <label className={styles.searchBox}>
          <span>Search products</span>
          <input
            type="search"
            value={productSearch}
            onChange={(event) => setProductSearch(event.target.value)}
            placeholder="Product, category, or store"
          />
        </label>
        {productsError && <div className={styles.error}>{productsError}</div>}
        {productsLoading ? (
          <p className={styles.loading}>Loading listings…</p>
        ) : filteredProducts.length ? (
          <div className={styles.productTable}>
            {filteredProducts.map((product) => (
              <article key={product._id} className={styles.productRow}>
                <ProductImage
                  src={product.imageUrl}
                  alt={product.name}
                  width={72}
                  height={72}
                  className={styles.productImage}
                />
                <span className={styles.productInfo}>
                  <strong>{product.name}</strong>
                  <small>
                    {product.category} · Sold by{" "}
                    {product.seller?.store_name ||
                      product.seller?.name ||
                      "Seller"}
                  </small>
                </span>
                <strong className={styles.productPrice}>
                  {currency(product.newPrice ?? product.price)}
                </strong>
                <button
                  type="button"
                  className={styles.removeButton}
                  disabled={removingProductId === product._id}
                  onClick={() => removeProduct(product)}
                  aria-label={`Remove ${product.name}`}
                >
                  {removingProductId === product._id ? (
                    "Removing…"
                  ) : (
                    <>
                      <Trash2 size={16} /> Remove
                    </>
                  )}
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <Box size={24} />
            <p>
              {productSearch
                ? "No marketplace listing matches this search."
                : "No marketplace listings found."}
            </p>
          </div>
        )}
        {productTotal > products.length && (
          <p className={styles.listingFootnote}>
            Showing the latest {products.length} listings of {productTotal}.
          </p>
        )}
      </section>
    </main>
  );
}

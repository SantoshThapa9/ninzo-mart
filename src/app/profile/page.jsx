"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import Swal from "sweetalert2";
import Button from "@/app/components/button/button";
import styles from "@/app/components/styles/Form.module.scss";
import { User, Mail, LogOut, ShoppingBag } from "lucide-react";
import { useSupabaseAuth } from "@/lib/supabase/AuthProvider";

export default function ProfilePage() {
  const { user, status, signOut } = useSupabaseAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  if (status === "loading") {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    router.push("/login");
    return null;
  }

  const handleLogout = async () => {
    const result = await Swal.fire({
      icon: "question",
      title: "Logout",
      text: "Are you sure you want to logout?",
      showCancelButton: true,
      confirmButtonText: "Yes, logout",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      setIsLoading(true);
      await signOut();
      Swal.fire({
        icon: "success",
        title: "Logged Out",
        text: "You have been logged out successfully.",
        timer: 1500,
      }).then(() => {
        router.push("/products");
      });
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <header className={styles.header}>
          <h1 className={styles.title}>My Account</h1>
          <p className={styles.description}>Manage your profile and orders</p>
        </header>

        <div className={styles.profileContent}>
          <div className={styles.profileSection}>
            <h2>Account Information</h2>
            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <User size={20} className={styles.infoIcon} />
                <div>
                  <p className={styles.infoLabel}>Name</p>
                  <p className={styles.infoValue}>
                    {user?.user_metadata?.name || user?.user_metadata?.full_name || user?.email}
                  </p>
                </div>
              </div>

              <div className={styles.infoItem}>
                <Mail size={20} className={styles.infoIcon} />
                <div>
                  <p className={styles.infoLabel}>Email</p>
                  <p className={styles.infoValue}>{user?.email}</p>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.profileSection}>
            <h2>Quick Actions</h2>
            <div className={styles.actionsGrid}>
              <Link href="/orders" className={styles.actionButton}>
                <ShoppingBag size={20} />
                <span>View Orders</span>
              </Link>

              <Link href="/cart" className={styles.actionButton}>
                <ShoppingBag size={20} />
                <span>My Cart</span>
              </Link>
            </div>
          </div>

          <div className={styles.profileSection}>
            <h2>Security</h2>
            <p className={styles.securityNote}>
              Your password is securely encrypted and stored.
            </p>
          </div>

          <div className={styles.actionButtons}>
            <Button
              onClick={handleLogout}
              disabled={isLoading}
              className={styles.dangerButton}
            >
              <LogOut size={18} />
              {isLoading ? "Logging out..." : "Logout"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

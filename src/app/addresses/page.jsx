"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { MapPin, Trash2 } from "lucide-react";
import AddressForm from "@/app/components/checkout/AddressForm";
import { useSupabaseAuth } from "@/lib/supabase/AuthProvider";
import { useShopping } from "@/lib/supabase/ShoppingProvider";
import styles from "./addresses.module.scss";

export default function AddressesPage() {
  const router = useRouter();
  const { status } = useSupabaseAuth();
  const { addresses, loading, removeAddress } = useShopping();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/addresses");
    }
  }, [router, status]);

  if (status === "loading" || loading) {
    return <main className={styles.container}><p>Loading addresses...</p></main>;
  }
  if (status === "unauthenticated") return null;

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <span><MapPin size={17} /> Delivery addresses</span>
        <h1>Manage addresses</h1>
        <p>Add multiple addresses and choose one while checking out.</p>
      </header>

      <div className={styles.layout}>
        <section className={styles.formPanel}>
          <h2>Add a new address</h2>
          <AddressForm onSubmit={() => {}} resetOnSubmit />
        </section>

        <section className={styles.savedPanel}>
          <h2>Saved addresses</h2>
          {addresses.length === 0 ? (
            <p className={styles.empty}>No saved addresses yet.</p>
          ) : (
            addresses.map((address, index) => (
              <article key={address.id} className={styles.addressCard}>
                <div>
                  <strong>Address {index + 1}</strong>
                  <h3>{address.fullName}</h3>
                  <p>
                    {address.addressLine1}
                    {address.addressLine2 ? `, ${address.addressLine2}` : ""}
                  </p>
                  <p>{address.city}, {address.state} - {address.pincode}</p>
                  <p>Phone: {address.phoneNumber}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeAddress(address.id)}
                  aria-label={`Remove address ${index + 1}`}
                >
                  <Trash2 size={16} /> Remove
                </button>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}

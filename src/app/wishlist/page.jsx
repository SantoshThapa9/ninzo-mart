"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Heart, Trash2 } from "lucide-react";
import ProductImage from "@/app/components/ProductImage";
import { useSupabaseAuth } from "@/lib/supabase/AuthProvider";
import { useShopping } from "@/lib/supabase/ShoppingProvider";
import styles from "./wishlist.module.scss";

export default function WishlistPage() {
  const router = useRouter();
  const { status } = useSupabaseAuth();
  const { wishlistItems, loading, removeWishlistItem } = useShopping();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/wishlist");
    }
  }, [router, status]);

  if (status === "loading" || loading) {
    return <main className={styles.container}><p>Loading wishlist...</p></main>;
  }

  if (status === "unauthenticated") return null;

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <span><Heart size={17} /> Saved for later</span>
        <h1>Your wishlist</h1>
        <p>Products you save are stored in your account.</p>
      </header>

      {wishlistItems.length === 0 ? (
        <div className={styles.empty}>
          <Heart size={34} />
          <h2>Your wishlist is empty</h2>
          <p>Save products you want to revisit later.</p>
          <Link href="/products">Browse products</Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {wishlistItems.map((product) => (
            <article key={product.id} className={styles.card}>
              <Link href={`/products/${product.id}`} className={styles.product}>
                <ProductImage
                  src={product.imageUrl}
                  alt={product.name}
                  width={420}
                  height={420}
                  className={styles.image}
                />
                <div className={styles.details}>
                  <span>{product.category}</span>
                  <h2>{product.name}</h2>
                  <strong>
                    ₹{Number(product.sellingPrice ?? product.newPrice ?? product.price ?? 0).toLocaleString("en-IN")}
                  </strong>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => removeWishlistItem(product.id)}
                aria-label={`Remove ${product.name} from wishlist`}
              >
                <Trash2 size={16} /> Remove
              </button>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

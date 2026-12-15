import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import HomepageHero from "./components/HomepageHero";
import HomepageProductSections from "./components/HomepageProductSections";
import styles from "./page.module.scss";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <main className={styles.page}>
      <HomepageHero />

      <Suspense fallback={<div className={styles.loadingLine} />}>
        <HomepageProductSections />
      </Suspense>

      <section className={styles.sellerLine}>
        <div>
          <span className={styles.eyebrow}>Sell on Ninzo Mart</span>
          <h2>Bring your store to more shoppers.</h2>
          <p>
            Meet new customers and grow your business in a marketplace built for
            independent sellers.
          </p>
        </div>
        <Link href="/seller/apply" className={styles.sellerAction}>
          Start selling <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  );
}

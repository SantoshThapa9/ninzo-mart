import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import HomepageHero from "./components/HomepageHero";
import HomepageProductSections from "./components/HomepageProductSections";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[1440px] pt-4 pb-16 sm:pt-6 sm:pb-16 max-[620px]:w-[calc(100%-1rem)] max-[620px]:pt-2">
      <HomepageHero />

      <Suspense fallback={<div className="my-4 h-0.5 overflow-hidden bg-[var(--border-color)]" />}>
        <HomepageProductSections />
      </Suspense>

      <section className="relative isolate mt-12 flex items-center justify-between gap-4 border border-[color-mix(in_srgb,var(--accent-color2)_32%,var(--border-color))] bg-[linear-gradient(120deg,color-mix(in_srgb,var(--accent-color)_10%,var(--background-color2)),var(--background-color2)_72%)] p-6 shadow-[0_12px_30px_rgba(24,34,48,.045)] max-[620px]:flex-col max-[620px]:items-start max-[620px]:gap-4 max-[620px]:p-5 sm:p-8">
        <div>
          <span className="mb-1 inline-block text-[.68rem] font-extrabold uppercase tracking-[.16em] text-[var(--accent-color2)]">Sell on Ninzo Mart</span>
          <h2 className="font-[Georgia,'Times_New_Roman',serif] text-[clamp(1.35rem,2.8vw,1.85rem)] font-semibold tracking-[-.025em] text-[var(--text-color)] max-[620px]:max-w-[24ch]">Bring your store to more shoppers.</h2>
          <p className="mt-2 max-w-[58ch] text-[.88rem] leading-[1.65] text-[var(--text-color2)]">
            Meet new customers and grow your business in a marketplace built for
            independent sellers.
          </p>
        </div>
        <Link href="/seller/apply" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 border border-[#294733] bg-[#294733] px-[1.15rem] py-3 font-[Georgia,'Times_New_Roman',serif] text-[.78rem] font-bold uppercase tracking-[.075em] text-white transition hover:-translate-y-px hover:bg-[#1d3828] hover:shadow-[0_5px_14px_rgba(29,56,40,.18)]">
          Start selling <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  );
}

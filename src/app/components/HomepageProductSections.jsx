"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Clock3,
  CookingPot,
  Footprints,
  Gem,
  Headphones,
  Shirt,
  Sparkles,
  Star,
  Store,
  Tag,
  TicketPercent,
  TrendingUp,
  Zap,
} from "lucide-react";
import ProductImage from "@/app/components/ProductImage";
import { demoProducts } from "@/lib/demoProducts";
import { getRecentlyViewedProducts } from "@/lib/recentlyViewed";
import { getBentoLayout, getBentoSpans } from "./bentoLayout.mjs";
import productStyles from "./productRow.module.scss";

const PAGE_SIZE = 6;

const categoryPaths = {
  Clothing: "/products/clothing",
  Electronics: "/products/electronics",
  Jewelry: "/products/jewelry",
  Footwear: "/products/footwear",
  Kitchen: "/products/kitchen",
  Beauty: "/products/beauty",
};

function getSellingPrice(product) {
  const mrp = Number(product.mrp ?? product.price ?? 0);
  const price = Number(product.sellingPrice ?? product.newPrice ?? mrp);
  return price < mrp ? price : mrp;
}

function getDiscountPercentage(product) {
  const mrp = Number(product.mrp ?? product.price ?? 0);
  const sellingPrice = getSellingPrice(product);
  return mrp > 0 && sellingPrice < mrp
    ? Math.round(((mrp - sellingPrice) / mrp) * 100)
    : 0;
}

function getProductHref(product) {
  const id = product.id || product._id || product.slug || product.name;
  return `/products/${encodeURIComponent(id)}`;
}

function BentoTile({
  product,
  href,
  label,
  description,
  badge,
  BadgeIcon,
  badgeTone,
  gridStyle,
}) {
  const className =
    "relative isolate flex min-w-0 flex-col justify-end overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[linear-gradient(145deg,#51725a,#294733)] text-white transition-[transform,box-shadow] duration-160 hover:-translate-y-0.5 hover:shadow-[var(--surface-shadow)] [grid-column:var(--bento-desktop-column-start,auto)/span_var(--bento-desktop-span,1)] [grid-row:var(--bento-desktop-row-start,auto)/span_var(--bento-desktop-row-span,1)] max-[620px]:[grid-column:span_var(--bento-mobile-span,1)] max-[620px]:[grid-row:span_1] max-[900px]:[grid-column:span_var(--bento-tablet-span,1)] max-[900px]:[grid-row:span_1]";
  const content = (
    <>
      {product && (
        <ProductImage
          src={product.imageUrl}
          alt=""
          width={700}
          height={700}
          className="absolute -z-[2] inset-0 h-full w-full object-cover transition-transform duration-220"
        />
      )}
      {badge && (
        <span
          className={`absolute z-[1] top-[.65rem] left-[.65rem] inline-flex max-w-[calc(100%-1.3rem)] items-center gap-[.35rem] overflow-hidden rounded-lg border px-[.55rem] py-[.35rem] text-[.68rem] font-extrabold whitespace-nowrap text-ellipsis ${badgeTone === "coupon" ? "border-dashed border-[#9a5c14] bg-[#fff0c9] text-[#75420b]" : "border-[rgba(255,255,255,.72)] bg-[rgba(255,255,255,.95)] text-[#294733]"}`}
        >
          {BadgeIcon && <BadgeIcon size={13} aria-hidden="true" />}
          {badge}
        </span>
      )}
      <div className="relative z-[1] w-full p-[clamp(.65rem,1.2vw,1rem)] text-shadow-[0_1px_5px_rgba(0,0,0,.25)]">
        <h3>{label}</h3>
        <p>{description}</p>
      </div>
    </>
  );

  return product ? (
    <Link
      href={href || getProductHref(product)}
      className={className}
      style={gridStyle}
      role="listitem"
    >
      {content}
    </Link>
  ) : (
    <div className={className} style={gridStyle} role="listitem">
      {content}
    </div>
  );
}

function HomepageDiscovery() {
  const [products, setProducts] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setRecentProducts(getRecentlyViewedProducts());

    const controller = new AbortController();
    fetch("/api/products?page=1&limit=100&sort=newest", {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(
            `Product request failed with status ${response.status}`,
          );
        }
        const data = await response.json();
        if (!Array.isArray(data.products)) {
          throw new Error("Product response did not contain a products list");
        }
        const liveProducts = data.products;
        const liveKeys = new Set(
          liveProducts.map((product) =>
            String(product.id || product._id || product.slug || product.name),
          ),
        );
        const uniqueDemoFallback = demoProducts.filter(
          (product) =>
            !liveKeys.has(
              String(product.id || product._id || product.slug || product.name),
            ),
        );
        return [...liveProducts, ...uniqueDemoFallback];
      })
      .then((items) => {
        setProducts(items);
      })
      .catch((fetchError) => {
        if (fetchError.name === "AbortError") return;
        console.error("Failed to load homepage collections:", fetchError);
        setProducts(demoProducts);
        setError("");
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  const availableProducts = useMemo(
    () => products,
    [products],
  );
  const bentoTiles = useMemo(() => {
    const pick = (predicate, compare) => {
      const product = [...availableProducts]
        .filter(predicate)
        .sort(compare)[0];
      return product || null;
    };
    const pickWithFallback = (predicate, compare) =>
      pick(predicate, compare) || availableProducts[0] || demoProducts[0] || null;
    const byRating = (a, b) =>
      Number(b.rating || b.averageRating || 0) -
        Number(a.rating || a.averageRating || 0) ||
      Number(b.reviewCount || 0) - Number(a.reviewCount || 0);
    const byDiscount = (a, b) =>
      getDiscountPercentage(b) - getDiscountPercentage(a);

    const headphones = pickWithFallback(
      (product) => /headphones?|headsets?/i.test(product.name || ""),
      byRating,
    );
    const shoes = pickWithFallback(
      (product) =>
        /footwear|shoes|sneakers|sandals|boots/i.test(
          `${product.category || ""} ${product.name || ""}`,
        ),
      byRating,
    );
    const trusted = pickWithFallback(
      (product) =>
        Number(product.reviewCount) > 0 &&
        Number(product.rating || product.averageRating) > 0,
      byRating,
    );
    const topSales = pickWithFallback(
      (product) =>
        product.boughtCount != null &&
        product.boughtCount !== "" &&
        Number.isFinite(Number(product.boughtCount)),
      (a, b) => Number(b.boughtCount) - Number(a.boughtCount),
    );
    const discount = pickWithFallback(
      (product) => getDiscountPercentage(product) > 0,
      byDiscount,
    );
    const value = pickWithFallback(
      (product) => getSellingPrice(product) <= 499,
      (a, b) => getSellingPrice(a) - getSellingPrice(b),
    );
    const under999 = pickWithFallback(
      (product) => getSellingPrice(product) <= 999,
      (a, b) => getSellingPrice(a) - getSellingPrice(b),
    );
    const under99 = pickWithFallback(
      (product) => getSellingPrice(product) <= 99,
      (a, b) => getSellingPrice(a) - getSellingPrice(b),
    );
    const newArrival = pickWithFallback(
      (product) => Boolean(product.createdAt || product.created_at),
      (a, b) =>
        Date.parse(b.createdAt || b.created_at || 0) -
        Date.parse(a.createdAt || a.created_at || 0),
    );
    const beauty = pickWithFallback(
      (product) => String(product.category || "").toLowerCase() === "beauty",
      byRating,
    );
    const jewelry = pickWithFallback(
      (product) => String(product.category || "").toLowerCase() === "jewelry",
      byRating,
    );
    const kitchen = pickWithFallback(
      (product) => String(product.category || "").toLowerCase() === "kitchen",
      byRating,
    );
    const clothing = pickWithFallback(
      (product) => String(product.category || "").toLowerCase() === "clothing",
      byRating,
    );
    const electronics = pickWithFallback(
      (product) =>
        String(product.category || "").toLowerCase() === "electronics",
      byRating,
    );
    const recentlyViewed =
      recentProducts.find((product) =>
        availableProducts.some(
          (item) =>
            String(item.id || item._id || item.slug || item.name) ===
            String(product.id || product._id || product.slug || product.name),
        ),
      ) || availableProducts[0] || demoProducts[0] || null;

    return [
      discount && {
        label: "Top discount",
        description: "A standout find with a little extra off today.",
        badge: `COUPON · SAVE ${getDiscountPercentage(discount)}%`,
        BadgeIcon: TicketPercent,
        badgeTone: "coupon",
        product: discount,
      },
      beauty && {
        label: "Beauty finds",
        description: "Everyday care and feel-good favourites, picked for you.",
        badge: "BEAUTY PICKS",
        BadgeIcon: Sparkles,
        product: beauty,
        href: "/products/beauty",
      },
      topSales && {
        label: "Top sales",
        description: "Shop the picks shoppers are buying right now.",
        badge: "BESTSELLER",
        BadgeIcon: TrendingUp,
        product: topSales,
        href: "/products?sort=topSales",
      },
      trusted && {
        label: "Most trusted",
        description: "Highly rated favourites, backed by real reviews.",
        badge: "TOP RATED",
        BadgeIcon: BadgeCheck,
        product: trusted,
        href: "/products?minRating=4",
      },
      headphones && {
        label: "Headphones",
        description: "Find your soundtrack for work, travel, and downtime.",
        badge: "SOUND PICKS",
        BadgeIcon: Headphones,
        product: headphones,
        href: "/products?search=Headphones",
      },
      shoes && {
        label: "Shoes",
        description: "Everyday comfort and fresh styles for every step.",
        badge: "STEP INTO IT",
        BadgeIcon: Footprints,
        product: shoes,
        href: "/products/footwear",
      },
      value && {
        label: "Under ₹499",
        description: "Useful little finds that keep your budget happy.",
        badge: "GREAT VALUE",
        BadgeIcon: Tag,
        product: value,
        href: "/products?maxPrice=499",
      },
      under999 && {
        label: "Under ₹999",
        description: "Small prices, big upgrades, and everyday discoveries.",
        badge: "SMART DEALS",
        BadgeIcon: Tag,
        product: under999,
        href: "/products?maxPrice=999",
      },
      under99 && {
        label: "Under ₹99",
        description: "Tiny-budget treats and practical everyday extras.",
        badge: "99 STORE",
        BadgeIcon: Zap,
        product: under99,
        href: "/products?maxPrice=99",
      },
      newArrival && {
        label: "New arrivals",
        description: "Fresh listings that just landed on the marketplace.",
        badge: "JUST IN",
        BadgeIcon: Clock3,
        product: newArrival,
        href: "/products?sort=newest",
      },
      jewelry && {
        label: "Jewelry edit",
        description: "Thoughtful details to bring a little shine to your day.",
        badge: "JEWELRY EDIT",
        BadgeIcon: Gem,
        product: jewelry,
        href: "/products/jewelry",
      },
      kitchen && {
        label: "Kitchen finds",
        description: "Handy essentials and clever finds for your home.",
        badge: "HOME & KITCHEN",
        BadgeIcon: CookingPot,
        product: kitchen,
        href: "/products/kitchen",
      },
      clothing && {
        label: "Style finds",
        description: "Fresh everyday pieces from independent sellers.",
        badge: "STYLE PICKS",
        BadgeIcon: Shirt,
        product: clothing,
        href: "/products/clothing",
      },
      electronics && {
        label: "Tech finds",
        description: "Useful tech and smart upgrades for everyday life.",
        badge: "TECH PICKS",
        BadgeIcon: Zap,
        product: electronics,
        href: "/products/electronics",
      },
      recentlyViewed && {
        label: "Keep exploring",
        description: "Jump back to something you recently checked out.",
        badge: "RECENTLY VIEWED",
        BadgeIcon: Clock3,
        product: recentlyViewed,
      },
    ].filter(Boolean);
  }, [availableProducts, recentProducts]);
  const bentoLayouts = useMemo(() => {
    const featureCandidates = bentoTiles.slice(0, 5);
    const featureSeed = featureCandidates.reduce(
      (seed, tile) =>
        seed +
        String(
          tile.product.id ||
            tile.product._id ||
            tile.product.slug ||
            tile.product.name,
        )
          .split("")
          .reduce((sum, character) => sum + character.charCodeAt(0), 0),
      0,
    );
    const featureIndex =
      featureCandidates.length === 5 ? featureSeed % 5 : -1;
    const desktopLayout = getBentoLayout(
      bentoTiles.length,
      6,
      featureIndex,
    );
    const tabletSpans = getBentoSpans(bentoTiles.length, 4);
    const mobileSpans = getBentoSpans(bentoTiles.length, 2);

    return bentoTiles.map((_, index) => {
      const desktopTile = desktopLayout[index];
      return {
        "--bento-desktop-span": desktopTile.columnSpan,
        "--bento-desktop-row-span": desktopTile.rowSpan,
        "--bento-desktop-column-start": desktopTile.columnStart,
        "--bento-desktop-row-start": desktopTile.rowStart,
        "--bento-tablet-span": tabletSpans[index],
        "--bento-mobile-span": mobileSpans[index],
      };
    });
  }, [bentoTiles]);

  if (loading) {
    return (
      <section className="my-6 mb-10" aria-label="Curated products">
        <div className="my-4 h-0.5 overflow-hidden bg-[var(--border-color)]" />
      </section>
    );
  }

  if (error) {
    return (
      <section className="my-6 mb-10" aria-label="Curated products">
        <p className="py-[.85rem] text-[.82rem] text-[var(--text-color2)]" role="status">
          {error}
        </p>
      </section>
    );
  }

  return (
    <section className="my-6 mb-10" aria-label="Curated products">
      <div className="mb-[.9rem] [&>h2]:mt-[.3rem] [&>h2]:mb-0 [&>h2]:text-[clamp(1.45rem,3vw,2rem)] [&>h2]:tracking-[-.045em] [&>p]:mt-[.35rem] [&>p]:mb-0 [&>p]:text-[.86rem] [&>p]:text-[var(--text-color2)]">
        <span className="text-[.72rem] font-extrabold uppercase tracking-[.1em] text-[var(--accent-color2)]">Curated for your next find</span>
        <h2>Good finds, picked for you.</h2>
        <p>Fresh deals, trusted favourites, and everyday essentials.</p>
      </div>
      <div
        className="grid grid-cols-6 gap-[.65rem] [grid-auto-flow:dense] [grid-auto-rows:clamp(148px,13vw,190px)] max-[620px]:grid-cols-2 max-[620px]:gap-[.6rem] max-[620px]:[grid-auto-rows:clamp(128px,32vw,158px)] max-[900px]:grid-cols-4 max-[900px]:[grid-auto-rows:clamp(122px,15vw,146px)]"
        role="list"
        aria-label="Shop curated picks"
      >
        {bentoTiles.map((tile, index) => (
          <BentoTile
            key={`${tile.label}-${tile.product?.id || tile.product?._id || index}`}
            {...tile}
            gridStyle={bentoLayouts[index]}
          />
        ))}
      </div>
    </section>
  );
}

function ProductShelf({ category }) {
  const [products, setProducts] = useState([]);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [usingFallback, setUsingFallback] = useState(false);
  const [fallbackOffset, setFallbackOffset] = useState(0);
  const shelfRef = useRef(null);
  const rowRef = useRef(null);
  const sentinelRef = useRef(null);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);
  const fallbackModeRef = useRef(false);
  const fallbackOffsetRef = useRef(0);
  const fallbackProducts = useMemo(
    () => demoProducts.filter((product) => product.category === category),
    [category],
  );

  useEffect(() => {
    const shelf = shelfRef.current;
    if (!shelf || started) return;

    if (!("IntersectionObserver" in window)) {
      setStarted(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" },
    );

    observer.observe(shelf);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started || usingFallback) return;

    const controller = new AbortController();
    let active = true;
    loadingRef.current = true;
    setLoading(true);
    setError("");

    fetch(
      `/api/products?category=${encodeURIComponent(category)}&page=${page}&limit=${PAGE_SIZE}&sort=newest`,
      { signal: controller.signal },
    )
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(
            `Product request failed with status ${response.status}`,
          );
        }
        const data = await response.json();
        if (!Array.isArray(data.products)) {
          throw new Error("Product response did not contain a products list");
        }
        return data;
      })
      .then((data) => {
        if (!active) return;
        if (page === 1) {
          const liveKeys = new Set(
            data.products.map((product) =>
              String(product.id || product._id || product.slug || product.name),
            ),
          );
          const demoWithLive = [
            ...data.products,
            ...fallbackProducts.filter(
              (product) =>
                !liveKeys.has(
                  String(
                    product.id ||
                      product._id ||
                      product.slug ||
                      product.name,
                  ),
                ),
            ),
          ];
          setProducts(demoWithLive);
          hasMoreRef.current =
            Boolean(data.hasMore) || demoWithLive.length > data.products.length;
          setHasMore(hasMoreRef.current);
        } else {
          setProducts((current) => [...current, ...data.products]);
          hasMoreRef.current = Boolean(data.hasMore);
          setHasMore(Boolean(data.hasMore));
        }
      })
      .catch((fetchError) => {
        if (!active || fetchError.name === "AbortError") return;
        console.error(`Failed to load ${category} products:`, fetchError);
        if (fallbackProducts.length) {
          setProducts(fallbackProducts);
          hasMoreRef.current = false;
          setHasMore(false);
          setError("");
        } else {
          hasMoreRef.current = false;
          setHasMore(false);
          setError("Products could not be loaded.");
        }
      })
      .finally(() => {
        if (active) {
          loadingRef.current = false;
          setLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [category, fallbackProducts, page, retryCount, started, usingFallback]);

  useEffect(() => {
    const row = rowRef.current;
    const sentinel = sentinelRef.current;
    if (!row || !sentinel || !started || loading || !hasMore || error) return;
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          !entry.isIntersecting ||
          loadingRef.current ||
          !hasMoreRef.current
        ) {
          return;
        }

        if (fallbackModeRef.current) {
          const nextOffset = Math.min(
            fallbackOffsetRef.current + PAGE_SIZE,
            fallbackProducts.length,
          );
          setProducts((current) => [
            ...current,
            ...fallbackProducts.slice(fallbackOffsetRef.current, nextOffset),
          ]);
          fallbackOffsetRef.current = nextOffset;
          setFallbackOffset(nextOffset);
          const moreFallback = nextOffset < fallbackProducts.length;
          hasMoreRef.current = moreFallback;
          setHasMore(moreFallback);
          return;
        }

        loadingRef.current = true;
        setLoading(true);
        setPage((current) => current + 1);
      },
      { root: row, rootMargin: "0px 300px 0px 0px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    error,
    fallbackOffset,
    fallbackProducts,
    hasMore,
    loading,
    page,
    started,
    usingFallback,
  ]);

  function retryLoading() {
    hasMoreRef.current = true;
    setHasMore(true);
    setError("");
    setRetryCount((current) => current + 1);
  }

  return (
    <section ref={shelfRef} className="my-8">
      <div className="mb-[.7rem] flex items-end justify-between gap-4">
        <div>
          <h2 className="m-0 flex items-center gap-2 text-[clamp(1.15rem,2.3vw,1.55rem)] tracking-[-.035em] text-[var(--text-color)]">{category}</h2>
          <p className="mt-1 text-[.76rem] text-[var(--text-color2)]">
            Discover independent sellers in {category.toLowerCase()}.
          </p>
        </div>
        <Link
          href={categoryPaths[category] || "/products"}
          className="inline-flex shrink-0 items-center gap-[.35rem] text-[.78rem] font-bold text-[var(--accent-color2)]"
        >
          See all <ArrowRight size={16} />
        </Link>
      </div>

      {products.length > 0 && (
        <div
          ref={rowRef}
          className={productStyles.productRow}
          role="list"
          aria-label={`${category} products`}
        >
          {products.map((product) => {
            const sellerName =
              product.seller?.store_name ||
              product.seller?.name ||
              product.sellerName ||
              "Independent seller";
            const mrp = Number(product.mrp ?? product.price ?? 0);
            const sellingPrice = Number(
              product.sellingPrice ?? product.newPrice ?? mrp,
            );
            const price = sellingPrice < mrp ? sellingPrice : mrp;
            const discountPercentage =
              mrp > 0 && price < mrp
                ? Math.round(((mrp - price) / mrp) * 100)
                : 0;

            return (
              <Link
                href={`/products/${product.id || product._id || product.slug || encodeURIComponent(product.name)}`}
                key={product._id || product.id || product.slug || product.name}
                className={productStyles.productCard}
                role="listitem"
              >
                <div className={productStyles.productMedia}>
                  <ProductImage
                    src={product.imageUrl}
                    alt={product.name}
                    width={400}
                    height={400}
                    className={productStyles.productImage}
                  />
                </div>
                <div className={productStyles.productSummary}>
                  <span className={productStyles.category}>
                    {product.category}
                  </span>
                  <h3>{product.name}</h3>
                  {Number(product.reviewCount) > 0 && (
                    <span className={productStyles.productMeta}>
                      <Star size={12} fill="currentColor" />
                      {Number(
                        product.rating || product.averageRating || 0,
                      ).toFixed(1)}
                      {" · "}
                      {Number(product.reviewCount).toLocaleString("en-IN")}{" "}
                      reviews
                    </span>
                  )}
                  <span className={productStyles.seller}>
                    <Store size={13} /> {sellerName}
                  </span>
                  {product.boughtCount != null &&
                    product.stockQuantity != null && (
                      <span className={productStyles.productMeta}>
                        {Number(product.boughtCount).toLocaleString("en-IN")}{" "}
                        bought
                        {" · "}
                        {product.stockQuantity === 0
                          ? "Available for testing"
                          : `${product.stockQuantity} in stock`}
                      </span>
                    )}
                  <strong className={productStyles.price}>
                    ₹{price.toLocaleString("en-IN")}
                  </strong>
                  {discountPercentage > 0 && (
                    <span className={productStyles.priceMeta}>
                      MRP ₹{mrp.toLocaleString("en-IN")} · {discountPercentage}%
                      off
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
          {hasMore && (
            <span
              ref={sentinelRef}
              className={productStyles.loadMoreSentinel}
              aria-hidden="true"
            />
          )}
        </div>
      )}

      {error ? (
        <p className="py-[.85rem] text-[.82rem] text-[var(--text-color2)]">
          {error}{" "}
          <button type="button" onClick={retryLoading}>
            Try again
          </button>
        </p>
      ) : loading ? (
        <p className="py-[.85rem] text-[.82rem] text-[var(--text-color2)]" aria-live="polite">
          Loading {category.toLowerCase()} products...
        </p>
      ) : started && products.length === 0 ? (
        <p className="py-[.85rem] text-[.82rem] text-[var(--text-color2)]">
          Listings from independent sellers will appear here.
        </p>
      ) : null}
    </section>
  );
}

export default function HomepageProductSections() {
  return (
    <>
      <HomepageDiscovery />
      {["Clothing", "Electronics", "Jewelry", "Footwear", "Kitchen", "Beauty"].map(
        (category) => (
          <ProductShelf key={category} category={category} />
        ),
      )}
    </>
  );
}

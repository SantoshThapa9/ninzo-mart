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
import styles from "../page.module.scss";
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
  const className = `${styles.bentoTile} ${product ? "" : styles.bentoTileEmpty}`;
  const content = (
    <>
      {product && (
        <ProductImage
          src={product.imageUrl}
          alt=""
          width={700}
          height={700}
          className={styles.bentoImage}
        />
      )}
      {badge && (
        <span
          className={`${styles.bentoBadge} ${badgeTone === "coupon" ? styles.bentoCoupon : ""}`}
        >
          {BadgeIcon && <BadgeIcon size={13} aria-hidden="true" />}
          {badge}
        </span>
      )}
      <div className={styles.bentoCopy}>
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
        return data.products.length ? data.products : demoProducts;
      })
      .then((items) => {
        setProducts(items);
      })
      .catch((fetchError) => {
        if (fetchError.name === "AbortError") return;
        console.error("Failed to load homepage collections:", fetchError);
        setError("Curated products could not be loaded.");
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  const availableProducts = useMemo(
    () => products,
    [products],
  );
  const bentoTiles = useMemo(() => {
    const selectedIds = new Set();
    const pick = (predicate, compare) => {
      const product = [...availableProducts]
        .filter(predicate)
        .sort(compare)
        .find((item) => {
          const id = item.id || item._id || item.slug || item.name;
          return !selectedIds.has(String(id));
        });

      if (product) {
        selectedIds.add(
          String(product.id || product._id || product.slug || product.name),
        );
      }

      return product;
    };
    const byRating = (a, b) =>
      Number(b.rating || b.averageRating || 0) -
        Number(a.rating || a.averageRating || 0) ||
      Number(b.reviewCount || 0) - Number(a.reviewCount || 0);
    const byDiscount = (a, b) =>
      getDiscountPercentage(b) - getDiscountPercentage(a);

    const headphones = pick(
      (product) => /headphones?|headsets?/i.test(product.name || ""),
      byRating,
    );
    const shoes = pick(
      (product) =>
        /footwear|shoes|sneakers|sandals|boots/i.test(
          `${product.category || ""} ${product.name || ""}`,
        ),
      byRating,
    );
    const trusted = pick(
      (product) =>
        Number(product.reviewCount) > 0 &&
        Number(product.rating || product.averageRating) > 0,
      byRating,
    );
    const topSales = pick(
      (product) =>
        product.boughtCount != null &&
        product.boughtCount !== "" &&
        Number.isFinite(Number(product.boughtCount)),
      (a, b) => Number(b.boughtCount) - Number(a.boughtCount),
    );
    const discount = pick(
      (product) => getDiscountPercentage(product) > 0,
      byDiscount,
    );
    const value = pick(
      (product) => getSellingPrice(product) <= 499,
      (a, b) => getSellingPrice(a) - getSellingPrice(b),
    );
    const beauty = pick(
      (product) => String(product.category || "").toLowerCase() === "beauty",
      byRating,
    );
    const jewelry = pick(
      (product) => String(product.category || "").toLowerCase() === "jewelry",
      byRating,
    );
    const kitchen = pick(
      (product) => String(product.category || "").toLowerCase() === "kitchen",
      byRating,
    );
    const clothing = pick(
      (product) => String(product.category || "").toLowerCase() === "clothing",
      byRating,
    );
    const electronics = pick(
      (product) =>
        String(product.category || "").toLowerCase() === "electronics",
      byRating,
    );
    const recentlyViewed = recentProducts.find((product) => {
      const id = String(
        product.id || product._id || product.slug || product.name,
      );
      return !selectedIds.has(id);
    });

    if (recentlyViewed) {
      selectedIds.add(
        String(
          recentlyViewed.id ||
            recentlyViewed._id ||
            recentlyViewed.slug ||
            recentlyViewed.name,
        ),
      );
    }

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
        href: "/products/electronics",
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
      <section className={styles.discovery} aria-label="Curated products">
        <div className={styles.loadingLine} />
      </section>
    );
  }

  if (error) {
    return (
      <section className={styles.discovery} aria-label="Curated products">
        <p className={styles.noShelfItems} role="status">
          {error}
        </p>
      </section>
    );
  }

  return (
    <section className={styles.discovery} aria-label="Curated products">
      <div className={styles.discoveryIntro}>
        <span className={styles.eyebrow}>Curated for your next find</span>
        <h2>Good finds, picked for you.</h2>
        <p>Fresh deals, trusted favourites, and everyday essentials.</p>
      </div>
      <div
        className={styles.bentoGrid}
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

        if (
          page === 1 &&
          data.products.length === 0 &&
          fallbackProducts.length
        ) {
          const nextOffset = Math.min(PAGE_SIZE, fallbackProducts.length);
          setProducts(fallbackProducts.slice(0, nextOffset));
          setUsingFallback(true);
          fallbackModeRef.current = true;
          fallbackOffsetRef.current = nextOffset;
          setFallbackOffset(nextOffset);
          const moreFallback = nextOffset < fallbackProducts.length;
          hasMoreRef.current = moreFallback;
          setHasMore(moreFallback);
          return;
        }

        setProducts((current) =>
          page === 1 ? data.products : [...current, ...data.products],
        );
        hasMoreRef.current = Boolean(data.hasMore);
        setHasMore(Boolean(data.hasMore));
      })
      .catch((fetchError) => {
        if (!active || fetchError.name === "AbortError") return;
        console.error(`Failed to load ${category} products:`, fetchError);
        hasMoreRef.current = false;
        setHasMore(false);
        setError("Products could not be loaded.");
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
    <section ref={shelfRef} className={styles.productForHover}>
      <div className={styles.shelfHeader}>
        <div>
          <h2 className={styles.sectionTitle}>{category}</h2>
          <p className={styles.sectionSubtitle}>
            Discover independent sellers in {category.toLowerCase()}.
          </p>
        </div>
        <Link
          href={categoryPaths[category] || "/products"}
          className={styles.viewAll}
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
        <p className={styles.noShelfItems}>
          {error}{" "}
          <button type="button" onClick={retryLoading}>
            Try again
          </button>
        </p>
      ) : loading ? (
        <p className={styles.noShelfItems} aria-live="polite">
          Loading {category.toLowerCase()} products...
        </p>
      ) : started && products.length === 0 ? (
        <p className={styles.noShelfItems}>
          Listings from independent sellers will appear here.
        </p>
      ) : null}
    </section>
  );
}

export default function HomepageProductSections() {
  return <HomepageDiscovery />;
}

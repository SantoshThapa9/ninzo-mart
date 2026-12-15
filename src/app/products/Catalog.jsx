"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import Swal from "sweetalert2";
import Button from "@mui/material/Button";
import {
  ArrowRight,
  CookingPot,
  Footprints,
  Gem,
  Search,
  Shirt,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Smartphone,
  Star,
  Store,
  X,
} from "lucide-react";
import ProductImage from "@/app/components/ProductImage";
import { useSupabaseAuth } from "@/lib/supabase/AuthProvider";
import { useShopping } from "@/lib/supabase/ShoppingProvider";
import { demoProducts } from "@/lib/demoProducts";
import Loader from "../components/loader/loader";
import styles from "./products.module.scss";

const departments = [
  { name: "All", href: "/products", icon: Store },
  { name: "Clothing", href: "/products/clothing", icon: Shirt },
  { name: "Electronics", href: "/products/electronics", icon: Smartphone },
  { name: "Jewelry", href: "/products/jewelry", icon: Gem },
  { name: "Footwear", href: "/products/footwear", icon: Footprints },
  { name: "Kitchen", href: "/products/kitchen", icon: CookingPot },
  { name: "Beauty", href: "/products/beauty", icon: Sparkles },
];

const priceRanges = [
  { label: "Any price", min: 0, max: Infinity },
  { label: "Under ₹99", min: 0, max: 99 },
  { label: "Under ₹499", min: 0, max: 499 },
  { label: "Under ₹999", min: 0, max: 999 },
  { label: "Under ₹4,999", min: 0, max: 4999 },
];

const sortOptions = [
  { value: "default", label: "Recommended" },
  { value: "newest", label: "Newest arrivals" },
  { value: "lowToHigh", label: "Price: low to high" },
  { value: "highToLow", label: "Price: high to low" },
  { value: "topSales", label: "Top sales" },
];

const ratingOptions = [
  { value: "", label: "Any rating" },
  { value: "4", label: "4+ rating" },
  { value: "3", label: "3+ rating" },
  { value: "2", label: "2+ rating" },
];

function getProductHref(product) {
  return `/products/${product.id || product._id || product.slug || encodeURIComponent(product.name)}`;
}

function getProductMrp(product) {
  return Number(product.mrp ?? product.price ?? 0);
}

function getProductSellingPrice(product) {
  const mrp = getProductMrp(product);
  const price = Number(product.sellingPrice ?? product.newPrice ?? mrp);
  return price < mrp ? price : mrp;
}

function getProductDiscountPercentage(product) {
  const mrp = getProductMrp(product);
  const sellingPrice = getProductSellingPrice(product);
  return mrp > 0 && sellingPrice < mrp
    ? Math.round(((mrp - sellingPrice) / mrp) * 100)
    : 0;
}

function ProductCard({ product, onQuickView, onAddToCart }) {
  const mrp = getProductMrp(product);
  const sellingPrice = getProductSellingPrice(product);
  const discountPercentage = getProductDiscountPercentage(product);
  const discounted = discountPercentage > 0;
  const sellerLabel =
    product.seller?.store_name || product.seller?.name || "Independent seller";

  return (
    <article className={styles.productCard} key={product._id || product.slug}>
      <Link href={getProductHref(product)} className={styles.productOpen}>
        <div className={styles.imageContainer}>
          {discounted && (
            <span className={styles.offerBadge}>{discountPercentage}% OFF</span>
          )}
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            width={480}
            height={480}
            className={styles.productImage}
          />
        </div>
        <div className={styles.productInfo}>
          <span className={styles.productCategory}>{product.category}</span>
          <h2 className={styles.pName}>{product.name}</h2>
          <span className={styles.series}>{product.series}</span>
          {(!product.isDemo || Number(product.reviewCount) > 0) && (
            <div className={styles.rating}>
              <span>{Number(product.rating || 0).toFixed(1)}</span>
              <Star size={14} fill="currentColor" />
              <small>({product.reviewCount || 0})</small>
            </div>
          )}
          <div className={styles.productPrice}>
            <strong>
              ₹{sellingPrice.toLocaleString("en-IN")}
            </strong>
            {discounted && (
              <span className={styles.oldPrice}>
                ₹{mrp.toLocaleString("en-IN")}
              </span>
            )}
          </div>
          {(product.salesCount != null ||
            (product.boughtCount != null && product.stockQuantity != null)) && (
            <span className={styles.productMeta}>
              {Number(product.salesCount ?? product.boughtCount).toLocaleString("en-IN")} bought
              {product.stockQuantity != null && (
                <>
                  {" · "}
                  {product.stockQuantity === 0
                    ? "Available for testing"
                    : `${product.stockQuantity} in stock`}
                </>
              )}
            </span>
          )}
        </div>
      </Link>
      <div className={styles.sellerRow}>
        <Store size={14} />
        {product.sellerId ? (
          <Link href={`/stores/${product.sellerId}`} aria-label={`Visit ${sellerLabel}`}>
            {sellerLabel}
          </Link>
        ) : (
          <span>{sellerLabel}</span>
        )}
      </div>
      <div className={styles.cardActions}>
        <button
          type="button"
          className={styles.quickViewButton}
          onClick={() => onQuickView(product)}
        >
          Quick view
        </button>
        <button
          type="button"
          className={styles.addButton}
          onClick={() => onAddToCart(product)}
          aria-label={`Add ${product.name} to cart`}
        >
          <ShoppingCart size={16} />
        </button>
      </div>
    </article>
  );
}

export default function ProductsCatalog({
  initialCategory,
  initialMinimumRating = "",
  initialPriceRange = "Any price",
  initialSortOrder,
  initialSearch = "",
}) {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(initialSearch);
  const [priceRange, setPriceRange] = useState(initialPriceRange);
  const defaultSortOrder = initialCategory === "All" ? "newest" : "default";
  const [sortOrder, setSortOrder] = useState(
    initialSortOrder || defaultSortOrder,
  );
  const [minimumRating, setMinimumRating] = useState(initialMinimumRating);
  const [page, setPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const loadingRef = useRef(false);
  const requestIdRef = useRef(0);
  const router = useRouter();
  const { status } = useSupabaseAuth();
  const { addToCart } = useShopping();
  const selectedPriceRange =
    priceRanges.find((range) => range.label === priceRange) || priceRanges[0];
  const matchingDemoProducts = demoProducts.filter((product) => {
    const categoryMatches =
      initialCategory === "All" || product.category === initialCategory;
    const searchMatches =
      !debouncedSearchTerm ||
      `${product.name} ${product.category} ${product.sellerName}`
        .toLowerCase()
        .includes(debouncedSearchTerm.toLowerCase());
    const priceMatches =
      getProductSellingPrice(product) >= selectedPriceRange.min &&
      getProductSellingPrice(product) < selectedPriceRange.max;
    const ratingMatches =
      !minimumRating || Number(product.rating) >= Number(minimumRating);
    return (
      categoryMatches &&
      searchMatches &&
      priceMatches &&
      ratingMatches
    );
  });
  const visibleProducts = [...products, ...matchingDemoProducts].sort((a, b) => {
    if (sortOrder === "lowToHigh") {
      return getProductSellingPrice(a) - getProductSellingPrice(b);
    }
    if (sortOrder === "highToLow") {
      return getProductSellingPrice(b) - getProductSellingPrice(a);
    }
    if (sortOrder === "topSales") {
      return (
        Number(b.salesCount ?? b.boughtCount ?? 0) -
        Number(a.salesCount ?? a.boughtCount ?? 0)
      );
    }
    if (sortOrder === "newest") {
      return (
        Date.parse(b.createdAt || b.created_at || 0) -
        Date.parse(a.createdAt || a.created_at || 0)
      );
    }
    return 0;
  });

  const loadPage = useCallback(
    async (pageNumber, append = false) => {
      if (append && loadingRef.current) return;

      const requestId = ++requestIdRef.current;
      const selectedRange =
        priceRanges.find((range) => range.label === priceRange) ||
        priceRanges[0];
      const params = new URLSearchParams({
        category: initialCategory,
        sort: sortOrder,
        page: String(pageNumber),
        limit: "12",
        minPrice: String(selectedRange.min),
        maxPrice: String(Infinity),
        maxPriceExclusive:
          selectedRange.max === Infinity ? "" : String(selectedRange.max),
        minRating: minimumRating,
        search: debouncedSearchTerm,
      });

      loadingRef.current = true;
      setLoading(true);
      setError("");

      try {
        const { data } = await axios.get(`/api/products?${params.toString()}`);
        if (requestId !== requestIdRef.current) return;

        const nextProducts = Array.isArray(data.products) ? data.products : [];
        setProducts((current) =>
          append ? [...current, ...nextProducts] : nextProducts,
        );
        setTotalProducts(Number(data.total) || 0);
        setHasMore(Boolean(data.hasMore));
        setPage(pageNumber);
      } catch (loadError) {
        if (requestId === requestIdRef.current) {
          setError(loadError.message || "Products could not be loaded.");
        }
      } finally {
        if (requestId === requestIdRef.current) {
          loadingRef.current = false;
          setLoading(false);
        }
      }
    },
    [
      initialCategory,
      debouncedSearchTerm,
      minimumRating,
      priceRange,
      sortOrder,
    ],
  );

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearchTerm(searchTerm.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    setMinimumRating(initialMinimumRating);
    setPriceRange(initialPriceRange);
    setSortOrder(initialSortOrder || defaultSortOrder);
  }, [
    defaultSortOrder,
    initialMinimumRating,
    initialPriceRange,
    initialSortOrder,
  ]);

  useEffect(() => {
    setPage(1);
    loadPage(1);
  }, [loadPage]);

  const clearAllFilters = () => {
    setSearchTerm("");
    setDebouncedSearchTerm("");
    setSortOrder(defaultSortOrder);
    setPriceRange("Any price");
    setMinimumRating("");
  };

  const handleQuickView = (product) => {
    Swal.fire({
      title: product.name,
      text: product.description || "Explore this listing from an independent seller.",
      imageUrl: product.imageUrl || undefined,
      imageAlt: product.name,
      showConfirmButton: false,
      showCancelButton: true,
      cancelButtonText: "Close",
    });
  };

  const handleAddToCart = (product) => {
    if (status !== "authenticated") {
      Swal.fire({
        icon: "info",
        title: "Login required",
        text: "Please login before adding products to your cart.",
        confirmButtonText: "Login",
      }).then((result) => {
        if (result.isConfirmed) {
          router.push("/login?callbackUrl=/products");
        }
      });
      return;
    }

    addToCart(product, 1)
      .then(() => {
        Swal.fire({
          icon: "success",
          title: "Added to cart",
          text: `${product.name} was added to your cart.`,
          timer: 1000,
          showConfirmButton: false,
        });
      })
      .catch((error) => {
        Swal.fire({
          icon: "error",
          title: "Could not add to cart",
          text: error.message,
        });
      });
  };

  return (
    <main className={styles.container}>
      <header className={styles.catalogHero}>
        <div>
          <span className={styles.eyebrow}><Store size={15} /> Shop independent</span>
          <h1>Shop {initialCategory}</h1>
          <p>Explore useful finds and special pieces from sellers worth knowing.</p>
        </div>
      </header>

      <nav className={styles.departmentNav} aria-label="Product categories">
        {departments.map(({ name, href, icon: Icon }) => (
          <Button
            component={Link}
            href={href}
            key={name}
            aria-current={initialCategory === name ? "page" : undefined}
            className={`${styles.departmentButton} ${initialCategory === name ? styles.departmentActive : ""}`}
            variant={initialCategory === name ? "contained" : "outlined"}
            startIcon={<Icon size={17} />}
            sx={{
              minHeight: 40,
              px: 1.6,
              borderRadius: "999px",
              borderColor: initialCategory === name ? "#355a43" : "var(--border-color)",
              backgroundColor: initialCategory === name ? "#355a43" : "var(--background-color2)",
              color: initialCategory === name ? "#fff" : "var(--text-color)",
              fontSize: "0.83rem",
              fontWeight: 700,
              textTransform: "none",
              "&:hover": {
                borderColor: "#355a43",
                backgroundColor: initialCategory === name ? "#294733" : "var(--text-bg)",
              },
            }}
          >
            {name}
          </Button>
        ))}
      </nav>

      <div className={styles.searchRow}>
        <label className={styles.searchBox}>
          <Search size={19} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search products, categories, or sellers"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            aria-label="Search marketplace"
          />
          {searchTerm && (
            <button type="button" onClick={() => setSearchTerm("")} aria-label="Clear search">
              <X size={17} />
            </button>
          )}
        </label>
      </div>

      <div className={styles.resultsToolbar}>
        <div className={styles.resultsLabel}>
          <span>
            <strong>{totalProducts + matchingDemoProducts.length}</strong> results
          </span>
          <span className={styles.activeFilter}>{initialCategory}</span>
        </div>
        <button
          type="button"
          className={styles.mobileFilterButton}
          onClick={() => setIsSidebarOpen((open) => !open)}
        >
          <SlidersHorizontal size={17} /> Filters
        </button>
      </div>

      <div className={styles.layout}>
        <aside
          className={`${styles.sidebar} ${isSidebarOpen ? styles.openSidebar : ""}`}
          aria-label="Product filters"
        >
          <div className={styles.sidebarHeading}>
            <div><SlidersHorizontal size={18} /><h2>Filters</h2></div>
            <button
              type="button"
              className={styles.sidebarClose}
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Close filters"
            >
              <X size={19} />
            </button>
          </div>

          <div className={styles.filterGroup}>
            <h3>Price</h3>
            {priceRanges.map((range) => (
              <label key={range.label}>
                <input
                  type="radio"
                  name="priceRange"
                  checked={priceRange === range.label}
                  onChange={() => setPriceRange(range.label)}
                />
                {range.label}
              </label>
            ))}
          </div>

          <div className={styles.filterGroup}>
            <h3>Sort by</h3>
            {sortOptions.map((option) => (
              <label key={option.value}>
                <input
                  type="radio"
                  name="sortOrder"
                  checked={sortOrder === option.value}
                  onChange={() => setSortOrder(option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>

          <div className={styles.filterGroup}>
            <h3>Customer rating</h3>
            {ratingOptions.map((option) => (
              <label key={option.value || "any"}>
                <input
                  type="radio"
                  name="minimumRating"
                  checked={minimumRating === option.value}
                  onChange={() => setMinimumRating(option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>

          <button type="button" className={styles.resetButton} onClick={clearAllFilters}>
            Clear all filters
          </button>
        </aside>
        {isSidebarOpen && (
          <button
            className={styles.filterBackdrop}
            type="button"
            aria-label="Close filters"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <section className={styles.mainContent} aria-label="Marketplace products">
          {error && <div className={styles.errorMessage}>{error}</div>}
          {loading && products.length === 0 && matchingDemoProducts.length === 0 ? (
            <div className={styles.loadingState}><Loader /></div>
          ) : products.length > 0 || matchingDemoProducts.length > 0 ? (
            <>
              <div className={styles.productsGrid}>
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product._id || product.slug}
                    product={product}
                    onQuickView={handleQuickView}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
              {loading && <div className={styles.loadingMore}><Loader /></div>}
              {!loading && hasMore && (
                <button
                  type="button"
                  className={styles.loadMoreButton}
                  onClick={() => loadPage(page + 1, true)}
                >
                  Load more products <ArrowRight size={17} />
                </button>
              )}
            </>
          ) : (
            <div className={styles.emptyState}>
              <span><Search size={24} /></span>
              <h2>No products found</h2>
              <p>Try another search or clear some filters to see more products.</p>
              <button type="button" className={styles.emptyAction} onClick={clearAllFilters}>
                Clear filters
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

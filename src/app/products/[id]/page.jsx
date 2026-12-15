"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./product-detail.module.scss";
import Loader from "../../components/loader/loader";
import ProductImage from "@/app/components/ProductImage";
import { demoProducts } from "@/lib/demoProducts";
import { useSupabaseAuth } from "@/lib/supabase/AuthProvider";
import { useShopping } from "@/lib/supabase/ShoppingProvider";
import { rememberRecentlyViewedProduct } from "@/lib/recentlyViewed";
import Button from "@/app/components/button/button";
import pStyles from "@/app/components/productRow.module.scss";
import Swal from "sweetalert2";
import axios from "axios";
import { FaStar } from "react-icons/fa";
import {
  Heart,
  ShoppingCart,
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  Share2,
  Minus,
  Plus,
  ChevronLeft,
  ChevronRight,
  Store,
} from "lucide-react";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { status } = useSupabaseAuth();
  const { wishlistItems, addToCart, toggleWishlist } = useShopping();
  const [error, setError] = useState();
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const wishlist = Boolean(
    product &&
      wishlistItems.some(
        (item) => item.id === String(product.id || product._id),
      ),
  );

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const loadProduct = async () => {
      try {
        setLoading(true);
        setError(undefined);
        const { data } = await axios.get(`/api/products/${params.id}`, {
          signal: controller.signal,
        });
        if (!active) return;
        setProduct(data);

        if (data.isDemo) {
          setRelatedProducts(
            demoProducts
              .filter(
                (candidate) =>
                  candidate.category === data.category &&
                  candidate.id !== data.id,
              )
              .slice(0, 8),
          );
          return;
        }

        setLoading(false);
        try {
          const relatedResponse = await axios.get(
            `/api/products?category=${encodeURIComponent(data.category)}&limit=9&sort=newest`,
            { signal: controller.signal },
          );
          if (active) {
            setRelatedProducts(relatedResponse.data.products || []);
          }
        } catch (relatedError) {
          if (active && !axios.isCancel(relatedError)) {
            console.error(
              "Related products could not be loaded:",
              relatedError,
            );
          }
        }
      } catch (loadError) {
        if (active && !axios.isCancel(loadError)) {
          setError(loadError?.response?.data?.error);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    window.scrollTo(0, 0);
    setProduct(null);
    setRelatedProducts([]);
    setError(undefined);
    loadProduct();
    return () => {
      active = false;
      controller.abort();
    };
  }, [params.id]);

  useEffect(() => {
    if (product) rememberRecentlyViewedProduct(product);
  }, [product]);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    // Support optional gallery array if present; otherwise fall back to single image
    const base =
      product.images &&
      Array.isArray(product.images) &&
      product.images.length > 0
        ? product.images
        : [product.imageUrl || product.image];
    // Filter falsy and duplicates
    return Array.from(new Set(base.filter(Boolean)));
  }, [product]);

  const handleDelete = async () => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to undo this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#b95d2d",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        await axios.delete(`/api/products/${params.id}`);
        Swal.fire("Deleted!", "Your item has been removed.", "success");
        router.push("/products");
      }
    });
  };

  const addToCartHandler = async (newItem, qty = 1) => {
    if (status !== "authenticated") {
      await Swal.fire({
        icon: "info",
        title: "Login required",
        text: "Please login before adding products to your cart.",
        confirmButtonText: "Login",
      }).then((result) => {
        if (result.isConfirmed) {
          router.push(`/login?callbackUrl=/products/${params.id}`);
        }
      });
      return false;
    }
    await addToCart(newItem, qty);
    Swal.fire({
      icon: "success",
      title: "Added to cart",
      text: `${newItem.name} ×${qty}`,
      timer: 1400,
      showConfirmButton: false,
    });
    return true;
  };

  const handleBuyNow = async (item, qty = 1) => {
    const added = await addToCartHandler(item, qty);
    if (added) router.push("/checkout");
  };

  const discountPercentage = useMemo(() => {
    if (!product) return 0;
    const { newPrice, price } = product;
    if (!newPrice || newPrice >= price) return 0;
    return Math.round(((price - newPrice) / price) * 100);
  }, [product]);

  const formatPrice = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value || 0));

  const shareProduct = async () => {
    try {
      const shareData = {
        title: product?.name || "Product",
        text: product?.description?.slice(0, 80) || "Check this out",
        url: typeof window !== "undefined" ? window.location.href : "",
      };
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareData.url);
        Swal.fire({
          icon: "success",
          title: "Link copied",
          timer: 1000,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      console.error("Error sharing product:", error);
    }
  };

  if (loading) return <Loader />;

  if (!product) {
    return (
      <div className={styles.error}>
        <h2>{error}</h2>
        <p>The product you are looking for does not exist.</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.productDetail}>
        {/* Gallery */}
        <div className={styles.gallery}>
          <div className={styles.thumbs}>
            {galleryImages.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                className={`${styles.thumb} ${
                  idx === activeImageIndex ? styles.activeThumb : ""
                }`}
                onClick={() => setActiveImageIndex(idx)}
                aria-label={`View image ${idx + 1}`}
              >
                <ProductImage
                  src={src}
                  alt={`${product.name} thumbnail ${idx + 1}`}
                  width={72}
                  height={72}
                />
              </button>
            ))}
          </div>
          <div className={styles.mainImage}>
            <button
              className={styles.navLeft}
              onClick={() =>
                setActiveImageIndex((prev) =>
                  prev === 0 ? galleryImages.length - 1 : prev - 1,
                )
              }
              aria-label="Previous image"
            >
              <ChevronLeft size={18} />
            </button>
            <ProductImage
              src={galleryImages[activeImageIndex]}
              alt={product.name || "product image"}
              width={800}
              height={800}
              priority
            />
            <button
              className={styles.navRight}
              onClick={() =>
                setActiveImageIndex((prev) =>
                  prev === galleryImages.length - 1 ? 0 : prev + 1,
                )
              }
              aria-label="Next image"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Info / Purchase Panel */}
        <div className={styles.infoSection}>
          <h1 className={styles.header}>{product.name}</h1>

          {product.seller && (
            <p>
              Sold by{" "}
              {product.seller.id ? (
                <Link href={`/stores/${product.seller.id}`}>
                  {product.seller.store_name || product.seller.name}
                </Link>
              ) : (
                product.seller.store_name || product.seller.name
              )}
            </p>
          )}

          <div className={styles.metaRow}>
            <span className={styles.category}>{product.category}</span>
            <span className={styles.dot}>•</span>
            <span className={styles.series}>{product.series}</span>
          </div>

          <div className={styles.ratingRow}>
            <div className={styles.stars}>
              {Array.from({ length: 5 }).map((_, i) => (
                <FaStar
                  key={i}
                  size={16}
                  className={
                    i < Math.floor(product.rating)
                      ? styles.starFilled
                      : i < product.rating
                        ? styles.starHalf
                        : ""
                  }
                />
              ))}
            </div>
            <span className={styles.reviewCount}>
              {product.reviewCount} reviews
            </span>
          </div>

          <div className={styles.priceRow}>
            <span className={styles.currentPrice}>
              {formatPrice(
                product.newPrice && product.newPrice < product.price
                  ? product.newPrice
                  : product.price,
              )}
            </span>
            {product.newPrice && product.newPrice < product.price && (
              <>
                <span className={styles.oldPrice}>
                  {formatPrice(product.price)}
                </span>
                <span className={styles.badgeOffer}>
                  {discountPercentage}% OFF
                </span>
              </>
            )}
          </div>

          <div className={styles.purchasePanel}>
            <div className={styles.quantityControl}>
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, Number(e.target.value) || 1))
                }
                aria-label="Quantity"
              />
              <button
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
            <div className={styles.ctaButtons}>
              <Button onClick={() => addToCartHandler(product, quantity)}>
                <ShoppingCart size={16} /> Add to Cart
              </Button>
              <Button
                onClick={() => handleBuyNow(product, quantity)}
                variant="outlined"
              >
                Buy Now
              </Button>
              <button className={styles.iconButton} onClick={shareProduct}>
                <Share2 size={16} />
              </button>{" "}
              <button
                className={`${styles.iconButton} ${
                  wishlist ? styles.wishActive : ""
                }`}
                onClick={() => {
                  if (status !== "authenticated") {
                    router.push(`/login?callbackUrl=/products/${params.id}`);
                    return;
                  }
                  toggleWishlist(product).catch((error) =>
                    Swal.fire({
                      icon: "error",
                      title: "Wishlist update failed",
                      text: error.message,
                    }),
                  );
                }}
                aria-label="Toggle wishlist"
                title="Add to wishlist"
              >
                <Heart size={18} />
              </button>
            </div>
          </div>

          <div className={styles.uspRow}>
            <div className={styles.uspItem}>
              <Truck size={18} /> Free Express Shipping
            </div>
            <div className={styles.uspItem}>
              <RotateCcw size={18} /> 30-Day Returns
            </div>
            <div className={styles.uspItem}>
              <ShieldCheck size={18} /> 1-Year Warranty
            </div>
          </div>

          <div className={styles.accordion}>
            <details open>
              <summary>Description</summary>
              <p>{product.description}</p>
            </details>
            <details>
              <summary>Specifications</summary>
              <ul>
                <li>
                  <strong>Product ID:</strong> {product._id}
                </li>
                {product.createdAt && (
                  <li>
                    <strong>Launched:</strong>{" "}
                    {new Date(product.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </li>
                )}
                <li>
                  <strong>Series:</strong> {product.series}
                </li>
              </ul>
            </details>
          </div>

          {/* {isAuthenticated && (
            <div className={styles.adminActions}>
              <Button onClick={handleDelete}>Delete Product</Button>
            </div>
          )} */}
        </div>
      </div>

      <div className={styles.moreSimiler}>
        <h2 className={styles.heading}>You May Also Like</h2>
        <section
          className={pStyles.productRow}
          role="list"
          aria-label="Related products"
        >
          {relatedProducts
            .filter((p) => p._id !== product._id)
            .slice(0, 8)
            .map((p) => {
              const mrp = Number(p.mrp ?? p.price ?? 0);
              const listedPrice = Number(p.sellingPrice ?? p.newPrice ?? mrp);
              const sellingPrice = listedPrice < mrp ? listedPrice : mrp;
              const discountPercentage =
                mrp > 0 && sellingPrice < mrp
                  ? Math.round(((mrp - sellingPrice) / mrp) * 100)
                  : 0;
              const reviewCount = Number(p.reviewCount || 0);
              const salesCount = Number(p.salesCount ?? p.boughtCount ?? 0);
              const sellerName =
                p.seller?.store_name ||
                p.seller?.name ||
                p.sellerName ||
                "Independent seller";

              return (
                <Link
                  href={`/products/${p.id || p._id || p.slug || encodeURIComponent(p.name)}`}
                  key={p._id || p.id || p.slug || p.name}
                  className={pStyles.productCard}
                  role="listitem"
                >
                  <div className={pStyles.productMedia}>
                    {discountPercentage > 0 && (
                      <span className={pStyles.discountBadge}>
                        {discountPercentage}% OFF
                      </span>
                    )}
                    <ProductImage
                      src={p.imageUrl}
                      alt={p.name}
                      width={400}
                      height={400}
                      className={pStyles.productImage}
                    />
                  </div>
                  <div className={pStyles.productSummary}>
                    <span className={pStyles.category}>{p.category}</span>
                    <h3>{p.name}</h3>
                    {reviewCount > 0 && (
                      <span className={pStyles.productMeta}>
                        <Star size={12} fill="currentColor" />
                        {Number(p.rating || p.averageRating || 0).toFixed(1)}
                        {" · "}
                        {reviewCount.toLocaleString("en-IN")} reviews
                      </span>
                    )}
                    <span className={pStyles.seller}>
                      <Store size={13} /> {sellerName}
                    </span>
                    {salesCount > 0 && (
                      <span className={pStyles.productMeta}>
                        {salesCount.toLocaleString("en-IN")} bought
                      </span>
                    )}
                    <div className={pStyles.priceLine}>
                      <strong className={pStyles.price}>
                        {formatPrice(sellingPrice)}
                      </strong>
                      {discountPercentage > 0 && (
                        <del className={pStyles.originalPrice}>
                          {formatPrice(mrp)}
                        </del>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
        </section>
      </div>
    </div>
  );
}

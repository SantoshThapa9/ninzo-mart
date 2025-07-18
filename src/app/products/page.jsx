"use client";

import { useState, useEffect, useMemo } from "react";
import styles from "./products.module.scss";
import Image from "next/image";
import Link from "next/link";
import { Range } from "react-range";
import Marquee from "react-fast-marquee";
import dynamic from "next/dynamic";
const FeaturedProducts = dynamic(() => import("@/app/components/productRow"));
import axios from "axios";
// Categories and collections used for filters
const categories = ["All", "Rings", "Earrings", "Necklace"];
const collections = ["All", "Casual", "Classic", "Engagement"];

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [collectionFilter, setCollectionFilter] = useState([]);
  const MIN = 0;
  const MAX = 10000000;
  const [priceRange, setPriceRange] = useState([MIN, MAX]);
  const [loading, setLoading] = useState(false);
  const [index, setIndex] = useState(0);
  const [fade, setFade] = useState(true);
  const [sortOrder, setSortOrder] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const images = ["/productHero1.webp", "/productHero2.webp"];

  useEffect(() => {
    // Scroll to the top of the page
    window.scrollTo(0, 0);
    //hero image change effect
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % images.length);
        setFade(true);
      }, 500);
    }, 5000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const fetchProducts = async (page) => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await axios.get(`/api/products?page=${page}&limit=6`);
      const data = await res.data;
      // intentional delay for loading effect
      await new Promise((resolve) => setTimeout(resolve, 1000));
      if (Array.isArray(data)) {
        //set and add products
        setProducts((prev) => [...prev, ...data]);
        if (data.length < 6) setHasMore(false);
      } else {
        setHasMore(false);
      }
    } catch {
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    //check if user reach bottom of page and load more products
    if (!hasMore || loading) return;

    const sentinel = document.getElementById("sentinel");
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setPage((prev) => prev + 1);
          fetchProducts(page);
        }
      },
      { root: null, rootMargin: "100px", threshold: 1.0 }
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [hasMore, loading]);

  const toggleCollection = (item) => {
    if (item === "All") {
      setCollectionFilter(["All"]);
    } else {
      setCollectionFilter((prev) => {
        const withoutAll = prev.filter((i) => i !== "All");
        return prev.includes(item)
          ? withoutAll.filter((i) => i !== item)
          : [...withoutAll, item];
      });
    }
  };

  const clearAllFilters = () => {
    setSearchTerm("");
    setSelectedCategory("All");
    setCollectionFilter([]);
    setPriceRange([MIN, MAX]);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const name = product.name?.toString().toLowerCase() || "";
      const desc = product.description?.toString().toLowerCase() || "";
      const search = searchTerm.toLowerCase();

      const matchesSearch = name.includes(search) || desc.includes(search);

      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      const inPriceRange =
        product.price >= priceRange[0] && product.price <= priceRange[1];

      const inCollection =
        collectionFilter.includes("All") ||
        collectionFilter.length === 0 ||
        (product.collection && collectionFilter.includes(product.collection));

      return matchesSearch && matchesCategory && inPriceRange && inCollection;
    });
  }, [products, searchTerm, selectedCategory, collectionFilter, priceRange]);

  const sortedProducts = useMemo(() => {
    const sorted = [...filteredProducts];
    if (sortOrder === "lowToHigh") {
      sorted.sort((a, b) => (a.newPrice || a.price) - (b.newPrice || b.price));
    } else if (sortOrder === "highToLow") {
      sorted.sort((a, b) => (b.newPrice || b.price) - (a.newPrice || a.price));
    }
    return sorted;
  }, [filteredProducts, sortOrder]);

  const calculateDiscount = (newPrice, price) => {
    return Math.round(((price - newPrice) / price) * 100);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.heroImage}>
          <Image
            src={images[index]}
            alt="hero image"
            width={3000}
            height={650}
            quality={100}
            priority
            fetchPriority="high"
            style={{
              transition: "opacity 0.5s ease-in-out",
              opacity: fade ? 1 : 0,
            }}
          />
        </div>

        <Marquee speed={50} gradient={false} className={styles.Marquee}>
          <span> 10% OFF on Diamonds + 50% OFF on Making Charges.</span>{" "}
          <span> 10% OFF on Diamonds + 50% OFF on Making Charges.</span>{" "}
          <span> 10% OFF on Diamonds + 50% OFF on Making Charges.</span>{" "}
          <span> 10% OFF on Diamonds + 50% OFF on Making Charges.</span>
        </Marquee>
        <h3 className={styles.pageHeading}>Our Products</h3>
        <p>Discover amazing deals on premium diamond jewelry</p>
      </div>
      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          {filteredProducts.length} product
          {filteredProducts.length !== 1 && "s"} found
          <div className={styles.filterGroup}>
            <h4>Collection</h4>
            {collections.map((item) => (
              <label key={item}>
                <input
                  type="checkbox"
                  checked={collectionFilter.includes(item)}
                  onChange={() => toggleCollection(item)}
                />
                {item}
              </label>
            ))}
          </div>
          <h4>Price Range</h4>
          <div className={styles.range}>
            <Range
              step={1000}
              min={MIN}
              max={MAX}
              values={priceRange}
              className={styles.range}
              onChange={(values) => setPriceRange(values)}
              renderTrack={({ props, children }) => {
                const { key, ...restProps } = props;
                return (
                  <div key={key} {...restProps} className={styles.track}>
                    {children}
                  </div>
                );
              }}
              renderThumb={({ props }) => {
                const { key, ...restProps } = props;
                return (
                  <div key={key} {...restProps} className={styles.thumb} />
                );
              }}
            />
          </div>
          <div className={styles.priceLabel}>
            ₹{priceRange[0]} - ₹{priceRange[1]}
          </div>
        </aside>

        <section className={styles.mainContent}>
          <div className={styles.filters}>
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
            <div className={styles.dropDowns}>
              <div className={styles.customSelectWrapper}>
                <button className={styles.customSelectTrigger}>
                  {selectedCategory}
                </button>
                <ul className={styles.customOptions}>
                  {categories.map((cat) => (
                    <li
                      key={cat}
                      className={styles.customOption}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
                    </li>
                  ))}
                </ul>
              </div>
              <div className={styles.customSelectWrapper}>
                <button className={styles.customSelectTrigger}>
                  {sortOrder === "lowToHigh"
                    ? "Price: Low to High"
                    : sortOrder === "highToLow"
                    ? "Price: High to Low"
                    : "Sort By"}
                </button>
                <ul className={styles.customOptions}>
                  <li onClick={() => setSortOrder("lowToHigh")}>
                    Price: Low to High
                  </li>
                  <li onClick={() => setSortOrder("highToLow")}>
                    Price: High to Low
                  </li>
                  <li onClick={() => setSortOrder("")}>Reset Sort</li>
                </ul>
              </div>
              <div
                onClick={clearAllFilters}
                className={styles.customSelectWrapper}
              >
                <button className={styles.customSelectTrigger}>
                  Hide Filters
                </button>
              </div>
            </div>
          </div>

          <div className={styles.productsGrid}>
            {sortedProducts.length === 0 && !loading ? (
              <div className={styles.noMatch}>No products found.</div>
            ) : (
              sortedProducts.map((product, idx) => {
                const hasDiscount =
                  product.newPrice && product.newPrice < product.price;
                const discountPercentage = hasDiscount
                  ? calculateDiscount(product.newPrice, product.price)
                  : 0;
                return (
                  <Link
                    key={`${product._id}-${idx}`}
                    href={`/products/${product._id}`}
                    className={styles.productCard}
                  >
                    <div className={styles.productImage}>
                      {hasDiscount && (
                        <div className={styles.offerBadge}>
                          {discountPercentage}% OFF
                        </div>
                      )}
                      <Image
                        src={
                          product.imageUrl ||
                          "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b"
                        }
                        alt={product.name}
                        width={400}
                        height={400}
                      />
                    </div>

                    <div className={styles.productInfo}>
                      <p className={styles.pName}>{product.name}</p>
                      <p className={styles.detail}>{product.category}</p>
                      <span className={styles.collection}>
                        {product.collection}
                      </span>
                      <div className={styles.productPrice}>
                        <span className={styles.newPrice}>
                          MRP : ₹{" "}
                          {hasDiscount ? product.newPrice : product.price}
                        </span>

                        {hasDiscount && (
                          <span className={styles.oldPrice}>
                            {product.price}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
          <div id="sentinel" />
          {loading && (
            <div className={styles.loadingProductCtn}>
              <div className={styles.loadingProduct} />
            </div>
          )}
        </section>
      </div>
      {!hasMore && (
        <div className={styles.moreSimiler}>
          <h4 className={styles.heading}>Related Products</h4>
          <FeaturedProducts />
        </div>
      )}
    </div>
  );
}

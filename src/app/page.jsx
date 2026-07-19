"use client";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import styles from "./page.module.scss";
import dynamic from "next/dynamic";
import { useState, useEffect } from "react";
import Loader from "./components/loader/loader";
const Testimonials = dynamic(() => import("./components/Testimonials"));
import Button from "@/app/components/button/button";
const FeaturedProducts = dynamic(() => import("./components/productRow"));
import clsx from "clsx";
import pStyles from "@/app/components/productRow.module.scss";
import axios from "axios";
import {
  FaShippingFast,
  FaMedal,
  FaGem,
  FaLock,
  FaUsers,
  FaHandshake,
} from "react-icons/fa";

export default function Home() {
  const navItems = ["Rings", "Necklaces", "Earrings"];
  const [newProducts, setNewProducts] = useState([]);
  const shapes = [
    { name: "Round", img: "/photos/shapes/round.webp" },
    { name: "Peer", img: "/photos/shapes/pear.webp" },
    { name: "Oval", img: "/photos/shapes/oval.webp" },
    { name: "Emerald", img: "/photos/shapes/emerald.webp" },
    { name: "Heart", img: "/photos/shapes/heart.webp" },
    { name: "Princess", img: "/photos/shapes/princess.webp" },
    { name: "Asscher", img: "/photos/shapes/asscher.webp" },
    { name: "Cushion", img: "/photos/shapes/cushion.webp" },
    { name: "Marquise", img: "/photos/shapes/marquise.webp" },
    { name: "Radiant", img: "/photos/shapes/radiant.webp" },
  ];

  const category = [
    {
      name: "Rings",
      img: "/photos/category/Rings.webp",
      desc: "Elegant designs for every occasion.",
    },
    {
      name: "Earrings",
      img: "/photos/category/Earring.webp",
      desc: "Chic and timeless ear accents.",
    },
    {
      name: "Pendants",
      img: "/photos/category/Pendants.webp",
      desc: "Graceful centerpieces for your look.",
    },
    {
      name: "Bracelets",
      img: "/photos/category/Bracelets.webp",
      desc: "Delicate wrist adornments.",
    },
    {
      name: "Bangles",
      img: "/photos/category/Bangles.webp",
      desc: "Bold, circular statements.",
    },
    {
      name: "Necklaces",
      img: "/photos/category/Necklaces.webp",
      desc: "Striking neckwear that shines.",
    },
  ];

  const features = [
    {
      icon: <FaShippingFast size={30} />,
      title: "Fast Delivery",
      desc: "Get your jewelry delivered swiftly and safely.",
    },
    {
      icon: <FaMedal size={30} />,
      title: "Certified Quality",
      desc: "Every piece is certified for authenticity.",
    },
    {
      icon: <FaGem size={30} />,
      title: "Exclusive Designs",
      desc: "Handcrafted, limited-edition collections.",
    },
    {
      icon: <FaLock size={30} />,
      title: "Secure Payments",
      desc: "Your transactions are safe and encrypted.",
    },
    {
      icon: <FaUsers size={30} />,
      title: "Customer Support",
      desc: "24/7 dedicated support to assist you.",
    },
    {
      icon: <FaHandshake size={30} />,
      title: "Satisfaction Guarantee",
      desc: "We stand behind every product you buy.",
    },
  ];

  const [index, setIndex] = useState(0);
  const [fade, setFade] = useState(true);
  const images = ["/hero1.webp", "/hero2.webp"];

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % images.length);
        setFade(true);
      }, 500);
    }, 5000);
    return () => clearInterval(interval);
  }, []);


  const getNewProducts = async () => {
    try {
      const res = await fetch("/api/products?sort=newest&limit=6");
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.error || "Failed to fetch products");
      }

      setNewProducts(Array.isArray(data?.products) ? data.products : []);
    } catch (error) {
      console.log("Status:", error.response?.status);
      console.log("Data:", error.response?.data);
      console.log(error);
    }
  };

  useEffect(() => {
    getNewProducts();
  }, []);

  return (
    <main className={styles.page}>
      <Suspense fallback={<Loader />}>
        <section className={styles.hero}>
          <p className={styles.topLink}>
            Shop the finest collection of diamond rings, earrings, necklaces,
            bangles, and more.
            <Link href="/products" className={styles.customBtn}>
              Shop Now
            </Link>
          </p>

          <ul className={styles.miniNav}>
            {navItems.map((item, i) => (
              <li key={i}>
                <Link href="/products" className={styles.customBtn}>
                  {item}
                </Link>
              </li>
            ))}
          </ul>

          <div className={styles.heroImage}>
            <Image
              src={images[index]}
              alt="hero image"
              width={1920}
              height={1080}
              priority
              style={{
                transition: "opacity 0.5s ease-in-out",
                opacity: fade ? 1 : 0,
              }}
            />
          </div>
          <h1 className={styles.heroTitle}>
            Discover Exquisite
            <span className={styles.brand}> Diamond Jewellery </span>
          </h1>
          <div className={styles.heroActions}>
            <Link href="/products">
              <Button aria-label="Shop Diamonds">Shop Diamonds </Button>
            </Link>
            <Link href="/products">
              <Button variant="outlined" aria-label="Browse Diamonds">
                Browse Collection{" "}
              </Button>
            </Link>
          </div>
        </section>
        <section className={styles.shopByShape}>
          <h2 className={styles.sectionTitle}>Shop by Shape</h2>
          <div className={styles.shapesRow}>
            {shapes.map(({ name, img }) => (
              <Link href="/products" key={name} className={styles.shapeCard}>
                <Image
                  src={img || "/image/imageFail.jpg"}
                  alt={name}
                  width={200}
                  height={200}
                  className={styles.shapeImg}
                />

                <span>{name}</span>
              </Link>
            ))}
          </div>
        </section>
        <section className={styles.shopByCategory}>
          <h2 className={styles.sectionTitle}>Shop By Category</h2>
          <div className={styles.categoryRow}>
            {category.map(({ name, img, desc }) => (
              <Link href="/products" key={name} className={styles.shapeCard}>
                <Image
                  src={img || "/image/imageFail.jpg"}
                  alt={name}
                  width={300}
                  height={700}
                  className={styles.shapeImg}
                />
                <div>
                  <span>{name}</span>
                  <p>{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <div className={styles.productForHover}>
          <h3 className={styles.sectionTitle}>Featured Products</h3>
          <FeaturedProducts />
        </div>
        <div className={styles.productForHover}>
          <h3 className={styles.sectionTitle}>New Arrivals</h3>

          <section
            className={clsx(pStyles.featuredProducts99, styles.newArrivals)}
          >
            <div className={pStyles.productRow}>
              {Array.isArray(newProducts) &&
                newProducts.map((p, idx) => (
                  <div
                    key={idx}
                    className={clsx(pStyles.productCard, styles.card)}
                  >
                    <Link href={`/products/${p._id}`}>
                      <div>
                        <Image
                          src={p.imageUrl || "/image/imageFail.jpg"}
                          alt={p.name}
                          width={400}
                          height={400}
                        />
                      </div>

                      <h4>{p.name}</h4>
                      <span>{p.category}</span>
                      <p>MRP: ₹{p.newPrice || p.price}.00</p>
                    </Link>
                  </div>
                ))}
            </div>
          </section>
        </div>
        <section className={styles.featuresSection}>
          <h2 className={styles.sectionTitle}>Why Choose Us?</h2>
          <div className={styles.featuresGrid}>
            {features.map(({ icon, title, desc }) => (
              <div key={title} className={styles.featureCard}>
                <div className={styles.iconWrapper}>{icon}</div>
                <div className={styles.featureContent}>
                  <h3 className={styles.featureTitle}>{title}</h3>
                  <p className={styles.featureDesc}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </Suspense>

      <Testimonials />
      <section className={styles.cta}>
        <div className={styles.ctaContent}>
          <h2>Ready to Shine?</h2>
          <p>Explore our exclusive diamond jewellery collection now.</p>
          <Link href="/products" className={styles.ctaButton}>
            <Button aria-label="View All Jewellery"> View All Jewellery</Button>
          </Link>
        </div>
      </section>
    </main>
  );
}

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
export default function Home() {
  const navItems = ["Rings", "Necklaces", "Earrings"];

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
      image: "https://images.unsplash.com/photo-1742402983116-190c24ecc181",
      title: "Certified Diamonds",
      desc: "Authenticity and quality you can trust.",
    },
    {
      image:
        "https://plus.unsplash.com/premium_photo-1664288966397-1888544fadd7",
      title: "Luxury Packaging",
      desc: "Elegant wrapping for special moments.",
    },
    {
      image:
        "https://plus.unsplash.com/premium_photo-1676057875345-e49ca1c10dee",
      title: "Insured Shipping",
      desc: "Fast, safe & insured delivery.",
    },
    {
      image:
        "https://plus.unsplash.com/premium_photo-1733699160085-64fd24e996e9",
      title: "Lifetime Exchange",
      desc: "Forever assurance with every piece.",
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

    return () => {
      clearInterval(interval);
    };
  }, []);

  const featuredProducts = [
    {
      id: "f1",
      name: "Elegant Diamond Ring",
      subTitle: "Sparkle with timeless beauty",
      img: "https://images.unsplash.com/photo-1605100804567-1ffe942b5cd6",
      price: 95000,
    },
    {
      id: "f2",
      name: "Classic Diamond Necklace",
      subTitle: "Perfect blend of elegance and class",
      img: "https://images.unsplash.com/photo-1581344947734-faed9fc80bf9",
      price: 185000,
    },
    {
      id: "f3",
      name: "Stylish Earrings",
      subTitle: "Minimal yet stunning look",
      img: "https://images.unsplash.com/photo-1724937798223-720f8956cb12",
      price: 45000,
    },
    {
      id: "f4",
      name: "Delicate Bracelet",
      subTitle: "Graceful touch for your wrist",
      img: "https://images.unsplash.com/photo-1639065643006-e217c4fee12e",
      price: 70000,
    },
    {
      id: "f5",
      name: "Luxury Pendant",
      subTitle: "Statement piece for any occasion",
      img: "https://images.unsplash.com/photo-1724937721228-f7bf3df2a4d8",
      price: 85000,
    },
    {
      id: "f6",
      name: "Luxury Ring",
      subTitle: "Bold and refined design",
      img: "https://plus.unsplash.com/premium_photo-1678749105251-b15e8fd164bf",
      price: 78000,
    },
  ];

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
              height={720}
              width={1280}
              quality={90}
              fetchPriority="high"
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
            <Link href="/products" passHref>
              <Button aria-label="Shop Diamonds">Shop Diamonds </Button>
            </Link>
            <Link href="/products" passHref>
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
                  src={img}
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
                  src={img}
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
            <Link href="/products">
              <div className={pStyles.productRow}>
                {featuredProducts.map(({ id, name, subTitle, img, price }) => (
                  <div
                    key={id}
                    className={clsx(pStyles.productCard, styles.card)}
                  >
                    <div>
                      <Image src={img} alt={name} width={400} height={400} />
                    </div>

                    <h4>{name}</h4>
                    <span>{subTitle}</span>
                    <p>MRP: ₹ {price}.00</p>
                  </div>
                ))}
              </div>
            </Link>
          </section>
        </div>
        <section className={styles.featuresSection}>
          <h2 className={styles.sectionTitle}>Why Choose Us?</h2>
          <div className={styles.featuresGrid}>
            {features.map(({ image, title, desc }) => (
              <div key={title} className={styles.featureCard}>
                <div className={styles.imageWrapper}>
                  <Image
                    width={400}
                    height={400}
                    src={image}
                    alt={title}
                    className={styles.featureImage}
                  />
                </div>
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

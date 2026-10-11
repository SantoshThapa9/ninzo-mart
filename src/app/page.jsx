import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import dynamic from "next/dynamic";
import styles from "./page.module.scss";
import Loader from "./components/loader/loader";
import HeroCarousel from "./components/HeroCarousel";
import HomepageProductSections from "./components/HomepageProductSections";
import Button from "@/app/components/button/button";
import {
  FaShippingFast,
  FaMedal,
  FaGem,
  FaLock,
  FaUsers,
  FaHandshake,
} from "react-icons/fa";

const Testimonials = dynamic(() => import("./components/Testimonials"));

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

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <p className={styles.topLink}>
          Shop the finest collection of diamond rings, earrings, necklaces,
          bangles, and more.
          <Link href="/products" className={styles.customBtn}>
            Shop Now
          </Link>
        </p>

        <ul className={styles.miniNav}>
          {navItems.map((item) => (
            <li key={item}>
              <Link href="/products" className={styles.customBtn}>
                {item}
              </Link>
            </li>
          ))}
        </ul>

        <HeroCarousel />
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
      <Suspense fallback={<Loader />}>
        <HomepageProductSections />
      </Suspense>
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
      <Testimonials />
      <section className={styles.cta}>
        <div className={styles.ctaContent}>
          <h2>Ready to Shine?</h2>
          <p>Explore our exclusive diamond jewellery collection now.</p>
          <Link href="/products" className={styles.ctaButton}>
            <Button aria-label="View All Jewellery">View All Jewellery</Button>
          </Link>
        </div>
      </section>
    </main>
  );
}

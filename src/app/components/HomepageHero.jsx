"use client";

import Link from "next/link";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CookingPot,
  Footprints,
  Gem,
  Shirt,
  Smartphone,
  Sparkles,
} from "lucide-react";
import styles from "./HomepageHero.module.scss";

const departments = [
  {
    name: "Clothing",
    href: "/products/clothing",
    icon: Shirt,
    position: "clothingChip",
  },

  {
    name: "Jewelry",
    href: "/products/jewelry",
    icon: Gem,
    position: "jewelryChip",
  },
  {
    name: "Footwear",
    href: "/products/footwear",
    icon: Footprints,
    position: "footwearChip",
  },

  {
    name: "Beauty",
    href: "/products/beauty",
    icon: Sparkles,
    position: "beautyChip",
  },
];

export default function HomepageHero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className={styles.hero} aria-labelledby="homepage-hero-title">
      <motion.div
        className={styles.heroCopy}
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className={styles.eyebrow}>
          <Sparkles size={15} aria-hidden="true" />
          Shop independent finds
        </span>
        <h1 id="homepage-hero-title">
          Good finds. <span>Better prices.</span>
        </h1>
        <p className={styles.description}>
          One-of-a-kind picks from independent stores, all in one place.
        </p>

        <div className={styles.actions}>
          <Button
            component={Link}
            href="/products"
            variant="contained"
            endIcon={<ArrowRight size={17} />}
            sx={{
              minHeight: 48,
              px: 2.1,
              borderRadius: "10px",
              backgroundColor: "#294733",
              boxShadow: "0 12px 25px rgba(34, 65, 45, 0.18)",
              fontSize: "0.92rem",
              fontWeight: 750,
              textTransform: "none",
              transition:
                "background-color 160ms ease, box-shadow 160ms ease, transform 160ms ease",
              "&:hover": {
                transform: "translateY(-2px)",
                backgroundColor: "#1d3828",
                boxShadow: "0 16px 30px rgba(34, 65, 45, 0.24)",
              },
            }}
          >
            Start exploring
          </Button>
          <Button
            component={Link}
            href="/seller/apply"
            variant="text"
            endIcon={<ArrowRight size={16} />}
            sx={{
              minHeight: 46,
              px: 1.2,
              color: "#294733",
              fontWeight: 700,
              textTransform: "none",
              "&:hover": { backgroundColor: "rgba(41, 71, 51, 0.08)" },
            }}
          >
            Sell on Ninzo Mart
          </Button>
        </div>
      </motion.div>

      <nav
        className={styles.heroArt}
        aria-label="Browse marketplace departments"
      >
        <motion.div
          className={styles.marketplaceMark}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.55, ease: "easeOut" }}
        >
          <span className={styles.markEyebrow}>A LITTLE BIT OF EVERYTHING</span>
          <strong>Find your next favourite.</strong>
          <span className={styles.markCaption}>
            Fashion, tech, home and more
          </span>
        </motion.div>

        <div className={styles.departmentChips}>
          {departments.map(({ name, href, icon: Icon, position }, index) => (
            <motion.div
              key={name}
              className={`${styles.departmentChip} ${styles[position]}`}
              animate={reduceMotion ? undefined : { y: [0, -4, 0] }}
              transition={{
                duration: 4.5 + index * 0.4,
                delay: index * 0.15,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              whileHover={reduceMotion ? undefined : { scale: 1.06, y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            >
              <Chip
                component={Link}
                href={href}
                clickable
                icon={<Icon size={17} />}
                label={name}
                sx={{
                  height: { xs: 34, sm: 40, md: 44 },
                  px: { xs: 0.35, sm: 0.5, md: 0.6 },
                  border: "1px solid rgba(255,255,255,0.82)",
                  borderRadius: "14px",
                  backgroundColor: "rgba(255,255,255,0.88)",
                  color: "#263c2e",
                  boxShadow: "0 12px 30px rgba(30, 48, 36, 0.12)",
                  backdropFilter: "blur(12px)",
                  fontSize: { xs: "0.7rem", sm: "0.78rem", md: "0.84rem" },
                  fontWeight: 750,
                  "& .MuiChip-icon": { color: "#41694d" },
                  "&:hover": {
                    backgroundColor: "#fff",
                    boxShadow: "0 16px 34px rgba(30, 48, 36, 0.18)",
                  },
                }}
              />
            </motion.div>
          ))}
        </div>
      </nav>
    </section>
  );
}

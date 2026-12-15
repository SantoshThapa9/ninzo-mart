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
    <section
      className="relative isolate grid min-h-[300px] grid-cols-[minmax(0,1.15fr)_minmax(260px,.85fr)] items-center gap-[clamp(1.25rem,4vw,3rem)] overflow-hidden rounded-[22px] border border-[rgba(69,92,72,.12)] p-[clamp(1.5rem,4.5vw,3.5rem)] max-[760px]:min-h-[50svh] max-[760px]:grid-cols-1 max-[760px]:content-center max-[760px]:gap-0 max-[760px]:rounded-[17px] max-[760px]:px-[1.1rem] max-[760px]:pt-4 max-[760px]:pb-2 max-[390px]:px-[.8rem] max-[390px]:pb-2 max-[390px]:pt-[.85rem]"
      style={{
        background:
          "radial-gradient(circle at 78% 45%, rgba(218,147,103,.16), transparent 28%), radial-gradient(circle at 55% 12%, rgba(135,163,128,.18), transparent 28%), linear-gradient(118deg,#fbf7f0 0%,#f0f3eb 100%)",
      }}
      aria-labelledby="homepage-hero-title"
    >
      <motion.div
        className="relative z-[1] max-w-[650px]"
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="inline-flex items-center gap-2 text-[.72rem] font-extrabold uppercase tracking-[.11em] text-[#a45b37] max-[760px]:text-[.64rem]">
          <Sparkles size={15} aria-hidden="true" />
          Shop independent finds
        </span>
        <h1
          id="homepage-hero-title"
          className="mt-[.85rem] mb-[.65rem] max-w-[650px] text-[clamp(2.4rem,5vw,4.1rem)] font-[780] leading-[.99] tracking-[-.065em] text-[#1d3125] max-[760px]:mt-2 max-[760px]:mb-[.4rem] max-[760px]:max-w-[500px] max-[760px]:text-[clamp(1.9rem,7vw,2.8rem)]"
        >
          Good finds. <span className="text-[#a95f3b]">Better prices.</span>
        </h1>
        <p className="m-0 max-w-[450px] text-[clamp(.92rem,1.3vw,1.02rem)] leading-[1.6] text-[#647168] max-[760px]:max-w-[460px] max-[760px]:text-[.86rem] max-[760px]:leading-[1.45]">
          One-of-a-kind picks from independent stores, all in one place.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-[.45rem] max-[760px]:mt-[.65rem] max-[760px]:gap-1 max-[390px]:gap-[.1rem]">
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
        className="relative grid min-h-[270px] place-items-center max-[760px]:mt-[.15rem] max-[760px]:min-h-[155px]"
        aria-label="Browse marketplace departments"
      >
        <motion.div
          className="relative flex min-h-[180px] w-[min(72%,300px)] flex-col items-center justify-center rounded-[26px] border border-[rgba(255,255,255,.92)] p-6 text-center shadow-[0_26px_65px_rgba(36,57,42,.12),inset_0_1px_0_rgba(255,255,255,.9)] backdrop-blur-[14px] max-[760px]:min-h-[108px] max-[760px]:w-[min(64%,250px)] max-[760px]:rounded-[20px] max-[760px]:p-[.85rem] max-[390px]:min-h-[96px] max-[390px]:w-[58%] max-[390px]:p-[.6rem]"
          style={{
            background:
              "radial-gradient(circle at 85% 12%,rgba(194,123,79,.18),transparent 38%),linear-gradient(145deg,rgba(255,255,255,.94),rgba(250,246,237,.82))",
          }}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.55, ease: "easeOut" }}
        >
          <span className="text-[.64rem] font-[850] tracking-[.14em] text-[#a45b37] max-[760px]:text-[.55rem]">
            A LITTLE BIT OF EVERYTHING
          </span>
          <strong className="mt-2 text-[clamp(1.25rem,2.4vw,1.65rem)] tracking-[-.045em] text-[#24382a] max-[760px]:mt-[.3rem] max-[760px]:text-[1.05rem]">
            Find your next favourite.
          </strong>
          <span className="mt-[.4rem] text-[.76rem] text-[#738077] max-[760px]:mt-[.2rem] max-[760px]:text-[.68rem]">
            Fashion, tech, home and more
          </span>
        </motion.div>

        <div className="contents">
          {departments.map(({ name, href, icon: Icon, position }, index) => (
            <motion.div
              key={name}
              className={`absolute z-[2] filter drop-shadow-[0_10px_16px_rgba(34,50,39,.08)] ${
                position === "clothingChip"
                  ? "top-[10%] left-[1%]"
                  : position === "jewelryChip"
                    ? "top-1/2 left-[3%] max-[760px]:top-[42%]"
                    : position === "footwearChip"
                      ? "top-[8%] right-[1%] max-[760px]:top-[10%] max-[760px]:right-[2%]"
                      : "right-[4%] bottom-[30%]"
              }`}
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

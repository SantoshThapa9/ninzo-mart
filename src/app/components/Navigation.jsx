"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Navigation.module.scss";
import { useDispatch, useSelector } from "react-redux";
import { toggleTheme } from "../../store/SliceTheme";
import { RxCross2, RxHamburgerMenu } from "react-icons/rx";
import dynamic from "next/dynamic";
import { useState } from "react";
import Swal from "sweetalert2";
import { IoIosLogOut } from "react-icons/io";
import { useSupabaseAuth } from "@/lib/supabase/AuthProvider";
import { useShopping } from "@/lib/supabase/ShoppingProvider";
import Image from "next/image";

const PiSunLight = dynamic(() =>
  import("react-icons/pi").then((mod) => mod.PiSunLight),
);
const PiMoonStarsLight = dynamic(() =>
  import("react-icons/pi").then((mod) => mod.PiMoonStarsLight),
);

export default function Navigation() {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.theme.mode);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { cartItems, wishlistItems } = useShopping();
  const { user, accountType, status, signOut } = useSupabaseAuth();
  const itemCount = cartItems.reduce(
    (sum, item) => sum + (item.quantity || 0),
    0,
  );
  const isAuthenticated = status === "authenticated";
  const userEmail = user?.email || "";
  const isProductsPath =
    pathname === "/products" || pathname.startsWith("/products/");

  const navItems = [
    { href: "/", label: "Home", match: pathname === "/" },
    {
      href: "/products",
      label: "Products",
      match: isProductsPath,
    },
    {
      href: "/cart",
      label: "Cart",
      match: pathname === "/cart",
    },
    {
      href: "/wishlist",
      label: "Wishlist",
      match: pathname === "/wishlist",
    },
    {
      href: "/addresses",
      label: "Addresses",
      match: pathname === "/addresses",
    },
    { href: "/contact", label: "Contact", match: pathname === "/contact" },
    { href: "/orders", label: "Orders", match: pathname === "/orders" },
  ];
  if (accountType === "seller") {
    navItems.push({
      href: "/seller",
      label: "Seller dashboard",
      match: pathname === "/seller",
    });
  }
  if (accountType === "admin") {
    navItems.push({
      href: "/admin",
      label: "Admin dashboard",
      match: pathname === "/admin",
    });
  }
  const mainNavItems = navItems.filter(
    (item) =>
      item.label !== "Wishlist" &&
      item.label !== "Addresses" &&
      item.label !== "Contact",
  );
  // useEffect(() => {
  //   if (
  //     pathname === "/admin" ||
  //     pathname === "/contact" ||
  //     pathname === "/login"
  //   ) {
  //     if (theme !== "light") {
  //       dispatch(toggleTheme());
  //     }
  //   }
  // }, [pathname, theme, dispatch]);

  // const handleMui = () => {
  //   if (
  //     pathname === "/admin" ||
  //     pathname === "/contact" ||
  //     pathname === "/login"
  //   ) {
  //     Swal.fire({
  //       icon: "info",
  //       title: "Theme Locked",
  //       text: "You cannot change theme on the Form page.",
  //     });
  //   }
  // };
  const handleLogout = async () => {
    try {
      await signOut();
      setSidebarOpen(false);
      Swal.fire({
        icon: "success",
        title: "Logged out",
        text: "You have been signed out successfully.",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Logout failed",
        text: error.message || "Please try again.",
      });
    }
  };
  return (
    <>
      <nav className={styles.nav}>
        {pathname === "/" && (
          <div className={styles.offerBanner}>
            Discover products and offers from independent sellers.
          </div>
        )}

        <div className={styles.container}>
          <Link
            href="/"
            className={styles.logo}
            aria-label="Ninzo Mart home"
          >
            <Image
              src="/ninzomart.png"
              width={44}
              height={44}
              alt="Ninzo Mart"
              className={styles.brandLogo}
              priority
            />
            <span className={styles.brand}>Ninzo Mart</span>
          </Link>

          <button
            className={styles.menuToggle}
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            aria-expanded={sidebarOpen}
            aria-controls="account-side-menu"
          >
            <RxHamburgerMenu />
          </button>

          <div className={styles.mainLinks}>
            {isAuthenticated && userEmail && (
              <span className={styles.userEmail}>{userEmail}</span>
            )}
            {mainNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${
                  item.match ? styles.active : ""
                }`}
              >
                {item.label}{" "}
                {item.label === "Cart" && (
                  <span className={styles.cartCount}>{itemCount}</span>
                )}
              </Link>
            ))}

            {!isAuthenticated && (
              <Link href="/login" className={styles.themeToggle}>
                Login
              </Link>
            )}
          </div>
        </div>
      </nav>

      <div
        id="account-side-menu"
        className={`${styles.sidebar} ${sidebarOpen ? styles.open : ""}`}
      >
        <button
          className={styles.closeButton}
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        >
          <RxCross2 />
        </button>
        <div className={styles.sidebarHeader}>
          <span>NINZO MART</span>
          <h2>Explore</h2>
          <p>Explore products from independent sellers.</p>
        </div>
        {isAuthenticated && userEmail && (
          <span className={styles.userEmail}>{userEmail}</span>
        )}
        {navItems.filter(Boolean).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`${styles.sidebarLink} ${
              item.match ? styles.active : ""
            }`}
            aria-current={item.match ? "page" : undefined}
            onClick={() => setSidebarOpen(false)}
          >
            {item.label}{" "}
            {item.label === "Cart" && (
              <span className={styles.cartCount}>{itemCount}</span>
            )}
            {item.label === "Wishlist" && (
              <span className={styles.cartCount}>
                {wishlistItems.length}
              </span>
            )}
          </Link>
        ))}

        <button
          className={styles.sidebarLink}
          onClick={() => {
            setSidebarOpen(false);
            dispatch(toggleTheme());
            // handleMui();
          }}
        >
          {theme === "light" ? <PiSunLight /> : <PiMoonStarsLight />} Theme
        </button>

        {isAuthenticated ? (
          <button onClick={handleLogout} className={styles.sidebarLink}>
            <IoIosLogOut />
            Logout
          </button>
        ) : (
          <Link href="/login" className={styles.sidebarLink}>
            Login
          </Link>
        )}
      </div>
      {sidebarOpen && (
        <div
          className={styles.sidebarBackdrop}
          onClick={() => setSidebarOpen(false)}
          role="button"
          aria-hidden="true"
        />
      )}
    </>
  );
}

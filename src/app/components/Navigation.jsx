"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Navigation.module.scss";
import { useDispatch, useSelector } from "react-redux";
import { toggleTheme } from "../../store/SliceTheme";
import { RxCross2, RxHamburgerMenu } from "react-icons/rx";
import dynamic from "next/dynamic";
import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { IoIosLogOut } from "react-icons/io";
import { logout } from "@/store/authSlice";

const PiSunLight = dynamic(() =>
  import("react-icons/pi").then((mod) => mod.PiSunLight)
);
const PiMoonStarsLight = dynamic(() =>
  import("react-icons/pi").then((mod) => mod.PiMoonStarsLight)
);

export default function Navigation() {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.theme.mode);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const cartItems = useSelector((state) => state.cart.items || []);
  const itemCount = cartItems.reduce(
    (sum, item) => sum + (item.quantity || 0),
    0
  );
  const isAuthenticated = useSelector((state) => state.auth?.isAuthenticated);

  const navItems = [
    { href: "/", label: "Home", match: pathname === "/" },
    {
      href: "/products",
      label: "Products",
      match: pathname === "/products",
    },
    {
      href: "/cart",
      label: "Cart",
      match: pathname === "/cart",
    },
    { href: "/contact", label: "Contact", match: pathname === "/contact" },
    { href: "/admin", label: "Admin", match: pathname === "/admin" },

    !isAuthenticated && {
      href: "/login",
      label: "Login",
      match: pathname === "/login",
    },
  ];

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
  const handleLogout = () => {
    dispatch(logout());
    Swal.fire({
      icon: "success",
      title: "You are now an user",
      text: "You cannot add and delete products.",
    });
  };
  return (
    <>
      <nav className={styles.nav}>
        {pathname === "/" && (
          <div className={styles.offerBanner}>
            10% OFF on Diamonds + 50% OFF on Making Charges.
          </div>
        )}

        <div className={styles.container}>
          <Link href="/" className={styles.logo}>
            <p className={styles.gradientText}>Geer.</p>
            <span className={styles.gradientText}>in</span>
          </Link>

          <button
            className={styles.menuToggle}
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <RxHamburgerMenu />
          </button>

          <div className={styles.mainLinks}>
            {navItems.filter(Boolean).map((item) => (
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

            <button
              onClick={() => {
                // handleMui();
                dispatch(toggleTheme());
              }}
              className={styles.themeToggle}
            >
              {theme === "light" ? <PiSunLight /> : <PiMoonStarsLight />}
              <span>Theme</span>
            </button>
            {isAuthenticated && (
              <button onClick={handleLogout} className={styles.themeToggle}>
                <IoIosLogOut />
                Logout
              </button>
            )}
          </div>
        </div>
      </nav>

      <div className={`${styles.sidebar} ${sidebarOpen ? styles.open : ""}`}>
        <button
          className={styles.closeButton}
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        >
          <RxCross2 />
        </button>

        {navItems.filter(Boolean).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={styles.sidebarLink}
            onClick={() => setSidebarOpen(false)}
          >
            {item.label}{" "}
            {item.label === "Cart" && (
              <span className={styles.cartCount}>{itemCount}</span>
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
        {isAuthenticated && (
          <button onClick={handleLogout} className={styles.sidebarLink}>
            <IoIosLogOut />
            Logout
          </button>
        )}
      </div>
    </>
  );
}

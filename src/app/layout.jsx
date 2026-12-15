import "./globals.scss";
import dynamic from "next/dynamic";
import Navigation from "./components/Navigation";
import { ReduxProvider } from "../store/ReduxProvider";
const Chatbot = dynamic(() => import("./components/Chatbot"));
const Footer = dynamic(() => import("./components/Footer"));

export const metadata = {
  metadataBase: new URL("https://ninzomart.vercel.app"),
  title: {
    default: "Ninzo Mart | Multi-Vendor Online Marketplace",
    template: "%s | Ninzo Mart",
  },
  description:
    "Shop online at Ninzo Mart, a multi-vendor marketplace connecting you with independent sellers and products across categories.",
  keywords: [
    "Ninzo Mart",
    "Ninzo Mart online shopping",
    "multi-vendor marketplace India",
    "online marketplace India",
    "shop from independent sellers",
    "buy products online India",
    "online shopping",
  ],
  author: "Santosh Thapa",
  creator: "Santosh Thapa",
  icons: {
    icon: "/ninzomart.png",
    apple: "/ninzomart.png",
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "Ninzo Mart",
    title: "Ninzo Mart | Multi-Vendor Online Marketplace",
    description:
      "Discover products across categories from independent sellers on Ninzo Mart's online marketplace.",
    images: [
      {
        url: "/ninzomart.png",
        alt: "Products available from sellers on Ninzo Mart",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ninzo Mart | Multi-Vendor Online Marketplace",
    description:
      "Discover products across categories from independent sellers on Ninzo Mart's online marketplace.",
    images: ["/ninzomart.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ReduxProvider>
          <Navigation />
          {children}
          <Footer />
          <Chatbot />
        </ReduxProvider>
      </body>
    </html>
  );
}

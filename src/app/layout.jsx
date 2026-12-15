import "./globals.css";
import dynamic from "next/dynamic";
import Navigation from "./components/Navigation";
import { ReduxProvider } from "../store/ReduxProvider";
const Chatbot = dynamic(() => import("./components/Chatbot"));
const Footer = dynamic(() => import("./components/Footer"));

export const metadata = {
  metadataBase: new URL("https://ninzomart.vercel.app"),
  applicationName: "Ninzo Mart",
  title: {
    default: "Ninzo Mart | Buy and Sell Online in India",
    template: "%s | Ninzo Mart Marketplace",
  },
  description:
    "Discover clothing, electronics, jewelry, footwear, kitchenware, beauty products and more from independent sellers on Ninzo Mart.",
  keywords: [
    "Ninzo Mart",
    "Ninzo Mart online shopping",
    "multi-vendor marketplace India",
    "buy online in India",
    "independent sellers marketplace",
    "online clothing store",
    "electronics store",
    "jewelry store",
    "seller marketplace",
  ],
  author: "Santosh Thapa",
  creator: "Santosh Thapa",
  publisher: "Ninzo Mart",
  category: "ecommerce",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: "/ninzomart.png",
    shortcut: "/ninzomart.png",
    apple: "/ninzomart.png",
  },
  alternates: {
    canonical: "/",
    languages: {
      "en-IN": "/",
    },
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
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
    title: "Ninzo Mart | Buy and Sell Online in India",
    description:
      "Shop curated products and grow an independent store on a secure multi-vendor marketplace.",
    images: [
      {
        url: "/ninzomart.png",
        width: 512,
        height: 512,
        alt: "Ninzo Mart multi-vendor online marketplace",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ninzo Mart | Buy and Sell Online in India",
    description:
      "Shop curated products and support independent sellers across India.",
    images: ["/ninzomart.png"],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f7fa" },
    { media: "(prefers-color-scheme: dark)", color: "#111820" },
  ],
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  "@id": "https://ninzomart.vercel.app/#store",
  name: "Ninzo Mart",
  url: "https://ninzomart.vercel.app/",
  logo: "https://ninzomart.vercel.app/ninzomart.png",
  image: "https://ninzomart.vercel.app/ninzomart.png",
  description:
    "A multi-vendor online marketplace for buyers and independent sellers.",
  address: {
    "@type": "PostalAddress",
    addressCountry: "IN",
  },
  contactPoint: {
    "@type": "ContactPoint",
    email: "st8493510@gmail.com",
    contactType: "customer support",
  },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://ninzomart.vercel.app/#website",
  url: "https://ninzomart.vercel.app/",
  name: "Ninzo Mart",
  inLanguage: "en-IN",
  publisher: {
    "@id": "https://ninzomart.vercel.app/#store",
  },
  potentialAction: {
    "@type": "SearchAction",
    target:
      "https://ninzomart.vercel.app/products?search={search_term_string}",
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationSchema, websiteSchema]),
          }}
        />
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

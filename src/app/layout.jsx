import "./globals.scss";
import dynamic from "next/dynamic";
import Navigation from "./components/Navigation";
import { ReduxProvider } from "../store/ReduxProvider";
const Chatbot = dynamic(() => import("./components/Chatbot"));
const Footer = dynamic(() => import("./components/Footer"));

export const metadata = {
  metadataBase: new URL("https://geer.vercel.app"),
  title: {
    default: "Geer | Santosh's E-commerce Store in India",
    template: "%s | Geer",
  },
  description:
    "Shop jewellery online at Geer, Santosh Thapa's e-commerce store in India. Explore rings, earrings, necklaces, and more from the Geer project.",
  keywords: [
    "Santosh e-commerce",
    "Santosh shop",
    "Santosh store",
    "India best e-commerce site",
    "Santosh Geer",
    "Geer project",
    "online jewellery shopping India",
    "buy jewellery online India",
    "rings earrings necklaces",
  ],
  author: "Santosh Thapa",
  creator: "Santosh Thapa",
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
    siteName: "Geer",
    title: "Geer | Santosh's E-commerce Store in India",
    description:
      "Shop jewellery online at Geer, Santosh Thapa's e-commerce store in India.",
    images: [
      {
        url: "/hero/1.webp",
        alt: "Jewellery collection at Geer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Geer | Santosh's E-commerce Store in India",
    description:
      "Shop jewellery online at Geer, Santosh Thapa's e-commerce store in India.",
    images: ["/hero/1.webp"],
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

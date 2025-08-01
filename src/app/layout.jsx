import "./globals.scss";
import dynamic from "next/dynamic";
import Navigation from "./components/Navigation";
import { Roboto, Dancing_Script } from "next/font/google";
import { ReduxProvider } from "../store/ReduxProvider";
const Chatbot = dynamic(() => import("./components/Chatbot"));
const Footer = dynamic(() => import("./components/Footer"));

const dancing = Dancing_Script({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-dancing",
  display: "swap",
  preconnect: true,
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  display: "swap",
  variable: "--font-roboto",
  preconnect: true,
});

export const metadata = {
  title: "Geer - Premium Diamond Rings, Earrings, Necklaces & More",
  description:
    "Shop exquisite diamond jewellery at Geer. Elegant rings, earrings, necklaces & bangles. E-commerce site created by Santosh Thapa.",
  keywords:
    "e-commerce, online shopping, best deals, fast shipping, modern store, Santosh Thapa, affordable products",
  author: "Santosh Thapa",
  creator: "Santosh Thapa",
  robots: "index, follow",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${roboto.variable} ${dancing.variable}`}>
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

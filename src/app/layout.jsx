import "./globals.scss";
import dynamic from "next/dynamic";
import Navigation from "./components/Navigation";
import { ReduxProvider } from "../store/ReduxProvider";
const Chatbot = dynamic(() => import("./components/Chatbot"));
const Footer = dynamic(() => import("./components/Footer"));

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

"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";
import styles from "./ProductImage.module.scss";
import { isAllowedProductImageUrl } from "@/lib/productImages";

export default function ProductImage({
  src,
  alt = "Product photo",
  width = 400,
  height = 400,
  className = "",
  priority = false,
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!isAllowedProductImageUrl(src) || failed) {
    return (
      <div
        className={`${styles.placeholder} product-photo-placeholder ${className}`}
        role="img"
        aria-label={`${alt} unavailable`}
      >
        <ImageOff size={28} strokeWidth={1.5} />
        <span>Photo unavailable</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      priority={priority}
      onError={() => setFailed(true)}
    />
  );
}

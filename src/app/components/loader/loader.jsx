import styles from "./loader.module.scss";
import Image from "next/image";
export default function loader() {
  return (
    <div className={styles.loadingCtn}>
      <Image
        src={"/photos/shapes/oval.webp"}
        width={100}
        height={100}
        quality={100}
        priority
        alt="loading"
      />
    </div>
  );
}

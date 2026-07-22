import Image from "next/image";
import Link from "next/link";
import styles from "./console-dashboard.module.css";

export function ConsoleBrand() {
  return (
    <Link className={styles.brand} href="/" aria-label="Home Vision">
      <Image
        className={styles.brandLogo}
        src="/brand/home-vision-logo-horizontal.svg"
        alt="Home Vision"
        width={300}
        height={94}
        priority
      />
    </Link>
  );
}

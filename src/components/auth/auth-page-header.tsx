import Image from "next/image";
import Link from "next/link";
import { AppearanceControls } from "@/components/ui/appearance-controls";
import styles from "./auth-page-header.module.css";

export function AuthPageHeader() {
  return <header className={styles.header}>
    <Link href="/" aria-label="Home Vision"><Image src="/brand/home-vision-logo-horizontal.svg" alt="Home Vision" width={180} height={56} priority /></Link>
        <AppearanceControls locale="vi" alternateHref="/en" />
  </header>;
}

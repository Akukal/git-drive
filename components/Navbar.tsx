import { Clock3, Folder, House, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import NewButton from "./NewButton";
import styles from "../app/drive/page.module.css";

type NavbarProps = {
  activePage: "home" | "my-drive";
};

export default function Navbar({ activePage }: NavbarProps) {
  return (
    <>
      <div className={styles.brand}>GitDrive</div>
      <NewButton />
      <nav aria-label="Main navigation" className={styles.navigation}>
        <Link
          aria-current={activePage === "home" ? "page" : undefined}
          className={`${styles.navItem} ${
            activePage === "home" ? styles.active : ""
          }`}
          href="/drive"
        >
          <House aria-hidden="true" />
          Home
        </Link>
        <Link
          aria-current={activePage === "my-drive" ? "page" : undefined}
          className={`${styles.navItem} ${
            activePage === "my-drive" ? styles.active : ""
          }`}
          href="/drive/my-drive"
        >
          <Folder aria-hidden="true" />
          My Drive
        </Link>
        <Link className={styles.navItem} href="/drive/recent">
          <Clock3 aria-hidden="true" />
          Recent
        </Link>
        <a className={styles.navItem} href="#">
          <Star aria-hidden="true" />
          Starred
        </a>
        <a className={styles.navItem} href="#">
          <Trash2 aria-hidden="true" />
          Trash
        </a>
      </nav>
    </>
  );
}

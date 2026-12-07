import { Clock3, Folder, House, Star, Trash2 } from "lucide-react";
import NewButton from "./NewButton";
import styles from "../app/page.module.css";

export default function HomeNavbar() {
  return (
    <>
      <div className={styles.brand}>GitDrive</div>
      <NewButton />
      <nav aria-label="Main navigation" className={styles.navigation}>
        <a className={`${styles.navItem} ${styles.active}`} href="#">
          <House aria-hidden="true" />
          Home
        </a>
        <a className={styles.navItem} href="/my-drive">
          <Folder aria-hidden="true" />
          My Drive
        </a>
        <a className={styles.navItem} href="#">
          <Clock3 aria-hidden="true" />
          Recent
        </a>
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

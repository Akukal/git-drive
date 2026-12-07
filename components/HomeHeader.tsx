import { Search } from "lucide-react";
import styles from "../app/page.module.css";

export default function HomeHeader() {
  return (
    <header className={styles.toolbar}>
      <label className={styles.globalSearch}>
        <Search aria-hidden="true" />
        <input aria-label="Search" placeholder="Search in Drive" />
      </label>
      <a className={styles.connectButton} href="/login">
        Connect
      </a>
    </header>
  );
}

import type { ReactNode } from "react";
import { Search } from "lucide-react";
import styles from "../app/drive/page.module.css";

type HeaderProps = {
  children: ReactNode;
  onSearchChange?: (value: string) => void;
  searchValue?: string;
};

export default function Header({
  children,
  onSearchChange,
  searchValue,
}: HeaderProps) {
  return (
    <header className={styles.toolbar}>
      <label className={styles.globalSearch}>
        <Search aria-hidden="true" />
        <input
          aria-label="Search"
          onChange={(event) => onSearchChange?.(event.target.value)}
          placeholder="Search in Drive"
          value={searchValue}
        />
      </label>
      {children}
    </header>
  );
}

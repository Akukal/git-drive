import { Plus } from "lucide-react";
import styles from "./NewButton.module.css";

export default function NewButton() {
  return (
    <button className={styles.button} type="button">
      <Plus aria-hidden="true" />
      New
    </button>
  );
}

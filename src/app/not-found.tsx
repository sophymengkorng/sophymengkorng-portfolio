import Link from "next/link";
import styles from "./status.module.css";

export default function NotFound() {
  return (
    <div className={styles.wrap}>
      <div className={styles.panel}>
        <h1 className={styles.code}>404</h1>
        <p className={styles.line}>This page doesn&apos;t exist.</p>
        <p className={styles.line}>It may have moved, or the link is mistyped.</p>
        <div className={styles.actions}>
          <Link className={styles.button} href="/">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

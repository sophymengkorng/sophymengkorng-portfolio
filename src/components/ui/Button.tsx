import styles from "./Button.module.css";

interface ButtonProps {
  href: string;
  children: React.ReactNode;
  /** `solid` is the primary call to action; `outline` the secondary one. */
  variant?: "solid" | "outline";
  external?: boolean;
}

/** A link styled as a button. */
export function Button({ href, children, variant = "outline", external = false }: ButtonProps) {
  return (
    <a
      href={href}
      className={`${styles.button} ${styles[variant]}`}
      // A08/A02: `noopener` denies the opened page access to `window.opener`.
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

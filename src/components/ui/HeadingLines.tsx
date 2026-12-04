import styles from "./HeadingLines.module.css";

interface HeadingLinesProps {
  lines: readonly string[];
  /** Paints the last line in the accent colour. */
  accentLast?: boolean;
  /** `inline` runs the lines on as words that wrap; `stack` breaks after each. */
  layout?: "stack" | "inline";
}

/** A heading's lines, each its own span, so they can stack or run on and the last can take the accent. */
export function HeadingLines({ lines, accentLast = false, layout = "stack" }: HeadingLinesProps) {
  return (
    <span className={`${styles.lines} ${styles[layout]}`}>
      {lines.map((line, index) => {
        const accent = accentLast && index === lines.length - 1;
        return (
          <span key={index} className={`${styles.line} ${accent ? styles.accent : ""}`}>
            {line}
          </span>
        );
      })}
    </span>
  );
}

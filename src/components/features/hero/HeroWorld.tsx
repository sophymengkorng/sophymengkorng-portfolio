import { blockTextures, islandSize, islandTiles, TILE, type Block } from "@/modules/scene/pixelIsland";
import styles from "./HeroWorld.module.css";

const TEXTURES = blockTextures();
const TILES = islandTiles();
const { cols, rows } = islandSize();
const BLOCKS = Object.keys(TEXTURES) as Block[];

/**
 * The hero's backdrop, all flat 2D: a square sun (day) or moon and stars
 * (night), a few flat clouds, and a floating pixel-art island. A server
 * component: the island is one static SVG in the HTML, so there is no WebGL,
 * no client JS and no frame loop. Each block texture is drawn once in `<defs>`
 * and placed with `<use>`. Day and night are pure CSS on `data-theme`. The only
 * motion is the island's slow float and the clouds' sway: transform-only, a
 * handful of elements, off under reduced motion.
 */
export function HeroSky() {
  return (
    <div className={styles.sky} aria-hidden="true">
      <span className={styles.stars} />
      <span className={styles.sun} />
      <span className={styles.moon} />
      <span className={`${styles.cloud} ${styles.cloudA}`} />
      <span className={`${styles.cloud} ${styles.cloudB}`} />
      <span className={`${styles.cloud} ${styles.cloudC}`} />
    </div>
  );
}

export function HeroIsland() {
  return (
    <div className={styles.island} aria-hidden="true">
      <svg
        className={styles.art}
        viewBox={`0 0 ${cols * TILE} ${rows * TILE}`}
        shapeRendering="crispEdges"
        focusable="false"
      >
        <defs>
          {BLOCKS.map((block) => {
            const { base, texels } = TEXTURES[block];
            return (
              <g key={block} id={`hero-block-${block}`}>
                <rect width={TILE} height={TILE} fill={base} />
                {texels.map(([x, y, color]) => (
                  <rect key={`${x},${y}`} x={x} y={y} width={1} height={1} fill={color} />
                ))}
              </g>
            );
          })}
        </defs>
        {TILES.map(({ x, y, block }) => (
          <use
            key={`${x},${y}`}
            href={`#hero-block-${block}`}
            x={x * TILE}
            y={y * TILE}
            className={block === "glow" || block === "command" ? styles.lit : undefined}
          />
        ))}
      </svg>
    </div>
  );
}

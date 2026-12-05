import Image from "next/image";
import { Section } from "@/components/ui/Section";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { consoleApiUrl } from "@/config/console";
import { getProjects } from "@/modules/portfolio/api";
import { SECTION_IDS } from "@/modules/portfolio/constants";
import { PROJECTS_EMPTY, SECTION_COPY, SOCIAL_LINKS } from "@/modules/portfolio/content";
import {
  CARD_MAX_TAGS,
  COLLAPSED_COUNT,
  FILTER_MIN_PROJECTS,
  splitFeatured,
  stackFilters,
  tagsAttribute,
} from "@/modules/portfolio/projects";
import type { Project } from "@/modules/portfolio/types";
import { ProjectClickTracker } from "./ProjectClickTracker";
import { ProjectFilter } from "./ProjectFilter";
import styles from "./Projects.module.css";

type Variant = "spotlight" | "row";

const GITHUB = SOCIAL_LINKS.find((link) => link.label === "GitHub");

/**
 * The projects, as published in the console (`getProjects`), in the order
 * arranged there. Featured ones lead as framed plates (screenshot beside the
 * details); the rest form a ruled index, one row per project, like the
 * register of a drawing set. With enough projects a stack filter appears
 * above them, and the index folds after `COLLAPSED_COUNT` behind a "Show all"
 * button.
 *
 * Everything is server-rendered and complete without JS: every card shows and
 * the toolbar stays `hidden`. `ProjectFilter` adds the filter and the fold
 * over the same markup — cards are shown and hidden, never re-mounted.
 * Following a card's link or its source link is counted in the console
 * (`ProjectClickTracker`).
 */
export async function Projects() {
  const projects = await getProjects();
  const { spotlight, grid } = splitFeatured(projects);
  // A filter needs at least two choices besides "All" to be worth showing.
  const stacks = projects.length >= FILTER_MIN_PROJECTS ? stackFilters(projects) : [];
  const filters = stacks.length >= 2 ? stacks : [];
  const folds = grid.length > COLLAPSED_COUNT;

  return (
    <Section id={SECTION_IDS.projects} copy={SECTION_COPY.projects}>
      {projects.length === 0 ? (
        <p className={styles.empty}>
          {PROJECTS_EMPTY}{" "}
          {GITHUB && (
            <a className={styles.inlineLink} href={GITHUB.href} target="_blank" rel="noopener noreferrer">
              github.com/cachewraith
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </p>
      ) : (
        <div className={styles.projects} data-projects>
          <ProjectClickTracker endpoint={`${consoleApiUrl().href}/portfolio/projects`} />
          <ProjectFilter />
          {(filters.length > 0 || folds) && (
            <div className={styles.toolbar} data-projects-toolbar hidden>
              {filters.length > 0 && (
                <div className={styles.filters} role="group" aria-label="Filter projects by stack">
                  <button type="button" className={styles.chip} data-filter="" aria-pressed="true">
                    All <span className={styles.count}>{projects.length}</span>
                  </button>
                  {filters.map((filter) => (
                    <button
                      key={filter.key}
                      type="button"
                      className={styles.chip}
                      data-filter={filter.key}
                      aria-pressed="false"
                    >
                      {filter.label} <span className={styles.count}>{filter.count}</span>
                    </button>
                  ))}
                </div>
              )}
              <p className={styles.status} data-projects-status role="status">
                {projects.length} projects
              </p>
            </div>
          )}

          {spotlight.length > 0 && (
            <ol className={styles.spotlights}>
              {spotlight.map((project) => (
                <li key={project.slug} data-project data-tags={tagsAttribute(project)}>
                  <ProjectCard project={project} variant="spotlight" />
                </li>
              ))}
            </ol>
          )}

          {grid.length > 0 && (
            <ol className={styles.index}>
              {grid.map((project, position) => (
                <li
                  key={project.slug}
                  data-project
                  data-tags={tagsAttribute(project)}
                  data-extra={position >= COLLAPSED_COUNT || undefined}
                >
                  <ProjectCard project={project} variant="row" />
                </li>
              ))}
            </ol>
          )}

          <div className={styles.footer}>
            {folds && (
              <button type="button" className={styles.moreButton} data-projects-more hidden>
                Show all {grid.length} projects
              </button>
            )}
            {GITHUB && (
              <a className={styles.githubLink} href={GITHUB.href} target="_blank" rel="noopener noreferrer">
                More on GitHub
                <ArrowUpRightIcon />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      )}
    </Section>
  );
}

/** `https://www.example.com/x` → `example.com`. */
function hostOf(href: string | null): string | null {
  if (!href) return null;
  try {
    return new URL(href).host.replace(/^www\./, "");
  } catch {
    return null;
  }
}

/**
 * One project: a framed plate (`spotlight`) or a ruled index row (`row`).
 * The name is the link and stretches over the whole entry, so it is one click
 * target and one tab stop; a repo link, when the entry already points at the
 * live site, is layered above that stretch, since a second anchor can't nest
 * inside the first. The stack is plain text, not pills. Hover is CSS only.
 */
function ProjectCard({ project, variant }: { project: Project; variant: Variant }) {
  const linked = project.href !== null;
  const host = hostOf(project.href);
  const spotlight = variant === "spotlight";
  const tags = spotlight ? project.stack : project.stack.slice(0, CARD_MAX_TAGS);
  const hiddenTags = project.stack.slice(tags.length);

  return (
    <article
      className={`${styles.entry} ${styles[variant]}`}
      data-linked={linked || undefined}
      data-project-slug={project.slug}
    >
      {/* No cover: diagonal hatching, the drawing-sheet sign for "no image here". */}
      <div className={`${styles.media} ${project.coverUrl ? "" : styles.hatch}`} aria-hidden="true">
        {project.coverUrl && (
          <Image
            src={project.coverUrl}
            alt=""
            fill
            sizes={spotlight ? "(max-width: 800px) 100vw, 520px" : "(max-width: 600px) 96px, 152px"}
          />
        )}
      </div>

      <div className={styles.body}>
        {spotlight && <p className={styles.badge}>Featured</p>}
        <h3 className={styles.name}>
          {linked ? (
            <a
              className={styles.link}
              href={project.href!}
              data-project-link={project.hrefLink ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
            >
              {project.name}
              {spotlight && <ArrowUpRightIcon className={styles.arrow} />}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            project.name
          )}
        </h3>
        {host && <p className={styles.host}>{host}</p>}
        {project.description && <p className={styles.description}>{project.description}</p>}
        {(project.stack.length > 0 || project.repoHref) && (
          <div className={styles.foot}>
            {project.stack.length > 0 && (
              <p className={styles.stack}>
                <span className="sr-only">Built with: </span>
                {tags.join(" · ")}
                {hiddenTags.length > 0 && (
                  <span title={hiddenTags.join(", ")}>
                    <span aria-hidden="true"> · +{hiddenTags.length}</span>
                    <span className="sr-only">, {hiddenTags.join(", ")}</span>
                  </span>
                )}
              </p>
            )}
            {project.repoHref && (
              <a
                className={styles.source}
                href={project.repoHref}
                data-project-link="repo"
                target="_blank"
                rel="noopener noreferrer"
              >
                Source
                <span className="sr-only"> code for {project.name} (opens in a new tab)</span>
              </a>
            )}
          </div>
        )}
      </div>

      {linked && !spotlight && <ArrowUpRightIcon className={styles.arrow} />}
    </article>
  );
}

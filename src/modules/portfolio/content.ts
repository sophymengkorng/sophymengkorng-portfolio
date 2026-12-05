import type {
  ContactLink,
  CoreSkill,
  Fact,
  SectionCopy,
  SectionId,
  SkillGroup,
  SkillLevel,
  SpokenLanguage,
  Strength,
  TimelineNode,
} from "./types";

/**
 * Every word on the page lives here, so a wording change is a one-file edit.
 * Projects are the exception: they come from the console (see `api.ts`).
 */

export const IDENTITY = {
  name: "Somonor Hong",
  firstName: "Somonor",
  lastName: "Hong",
  handle: "cachewraith",
  role: "Backend Software Engineer",
  /** Shown on the hero's top line, next to the local time. */
  location: "Phnom Penh, Cambodia",
  /** The line above the name. Keep it true — recruiters read it first. */
  availability: { label: "Available", detail: "for backend roles & freelance work" },
  /** The hero statement, one sentence. */
  headline: "I build reliable backend systems: APIs, real-time services and the infrastructure behind them.",
  intro:
    "Software engineer at Scholarar Cambodia, working across Laravel, NestJS and Spring Boot. " +
    "I care about clean architecture, secure defaults and services that stay fast under real traffic.",
  /** One-line summary used in metadata, the footer and `llms.txt`. */
  pitch:
    "Backend software engineer from Cambodia building APIs, real-time services and microservices with Laravel, NestJS and Spring Boot.",
  photoAlt: "Portrait of Somonor Hong",
} as const;

/** The hero's local clock, for remote recruiters. */
export const LOCAL_TIME = { zone: "Asia/Phnom_Penh", offset: "UTC+7" } as const;

/** The label/value cells in the ruled strip that closes the hero. */
export const HERO_FACTS: readonly Fact[] = [
  { label: "Currently", value: "Scholarar Cambodia" },
  { label: "Focus", value: "APIs · Microservices" },
  { label: "Open to", value: "Full-time · Remote · Freelance" },
];

export const SECTION_COPY = {
  about: { title: "About" },
  experience: { title: "Experience" },
  skills: { title: "Skills" },
  projects: { title: "Projects" },
  contact: { title: "Contact" },
} as const satisfies Record<SectionId, SectionCopy>;

/** Short labels for the navigation bar, in page order. */
export const NAV_LABELS = {
  about: "About",
  experience: "Experience",
  skills: "Skills",
  projects: "Projects",
  contact: "Contact",
} as const satisfies Record<SectionId, string>;

export const ABOUT_PARAGRAPHS: readonly string[] = [
  "I'm a backend-focused software engineer from Cambodia. Day to day I design REST APIs, build administrative portals, develop real-time communication services, integrate payment systems and move slow work into asynchronous background jobs.",
  "I work mainly in PHP, TypeScript and Java: Laravel, NestJS and Spring Boot on the server, and Next.js when a project needs a front end. Outside work I ship my own products end to end, from the database schema to the CI pipeline and the Linux server they run on.",
  "I also use AI-assisted engineering seriously: Claude Code and Codex CLI with custom agents, reusable skills and multi-agent workflows for implementation, code review and testing. It lets me move faster without lowering the bar on what ships.",
];

export const ABOUT_STRENGTHS: readonly Strength[] = [
  {
    title: "API & service design",
    body: "REST and WebSocket APIs with clear contracts, solid authentication and authorization, and business logic that is easy to test and change.",
  },
  {
    title: "Real-time & async systems",
    body: "WebSocket communication, RabbitMQ-driven background processing and Redis caching that keep products responsive under load.",
  },
  {
    title: "Production mindset",
    body: "Docker, Linux and CI/CD from day one, security reviewed against the OWASP Top Ten, and attention to query and endpoint performance.",
  },
  {
    title: "Maintainable code",
    body: "SOLID, Clean Architecture and Domain-Driven Design, so a codebase stays readable as the team and the feature list grow.",
  },
];

/**
 * The experience tree, newest first: work, own products, training and
 * education on one trunk. Each node's `branches` hang off it; a branch with a
 * `title` and `points` is a sub-project with its own branches.
 */
export const TIMELINE: readonly TimelineNode[] = [
  {
    kind: "work",
    title: "Software Engineer (Backend)",
    org: "Scholarar Cambodia",
    period: "Nov 2025 – Present",
    current: true,
    summary:
      "Building backend services for Scholarar's education platform: the APIs behind its mobile app, website and admin portal.",
    branches: [
      { text: "Migrate a production Laravel API to NestJS and TypeScript, keeping the same routes, auth, validation, responses and database writes so both can run side by side. Parity is checked with request-replay tests." },
      { text: "Build admin-portal features and REST APIs in Laravel: role-based authorization, queued spreadsheet imports with in-browser row fixing, booking and scheduling flows, and subscription plans." },
      { text: "Build community features (groups, posts, follows and ranked feeds), including AI-assisted content moderation with a capped token budget." },
      { text: "Build a notification microservice in Spring Boot, fed through RabbitMQ with an outbox hand-off from the main API." },
      { text: "Build read-only internal tooling that lets AI assistants inspect the database, routes and logs safely, behind a read-only database role, an SQL guard and secret redaction." },
      { text: "Design PostgreSQL schemas and indexes, and use Redis for caching, temporary data and queues." },
    ],
    stack: ["NestJS", "TypeScript", "Bun", "Laravel", "Spring Boot", "PostgreSQL", "Redis", "RabbitMQ", "Docker"],
  },
  {
    kind: "projects",
    title: "Builder & Maintainer",
    org: "Open source & own products",
    orgHref: "https://github.com/cachewraith",
    period: "Ongoing",
    current: true,
    summary: "Designing, building and running my own products end to end. 100+ public repositories on GitHub.",
    branches: [
      {
        title: "Wraithgrid",
        text: "A cross-platform desktop app for running many Claude Code, Gemini CLI and Antigravity sessions side by side, backed by a TypeScript server on Bun, Hono and PostgreSQL for sign-in, devices, sharing and subscriptions.",
      },
      {
        title: "WraithVim",
        text: "A lightweight, VS Code-inspired Neovim distribution with LSP, a Git graph and a terminal: 19 ms startup, zero idle CPU.",
      },
      {
        title: "CacheWraith Desktop Pet",
        text: "A Tauri 2 desktop companion in Rust and React with PixiJS animation and a fully offline mode.",
      },
      {
        title: "Laravel 10 RESTful Blog API",
        points: [
          "Full CRUD for posts, categories and comments, every endpoint secured with OAuth2 tokens via Laravel Passport.",
          "PostgreSQL schema for users, posts, categories and comments, connected through Eloquent relationships.",
          "Validation and authorization logic tested end to end in Postman.",
        ],
      },
      {
        title: "This website",
        text: "Content served from my Laravel 13 + Inertia console and deployed to my own VPS by a Jenkins pipeline with automatic rollback.",
      },
    ],
    stack: ["TypeScript", "Rust", "Tauri", "Bun", "Hono", "Laravel", "PostgreSQL", "Next.js", "Jenkins"],
  },
  {
    kind: "training",
    title: "Web Development (ReactJS & PHP)",
    org: "ETEC Center",
    period: "Jan – Aug 2024",
    summary: "An eight-month course in front-end and back-end web development with React and PHP.",
    stack: ["React", "PHP", "JavaScript", "HTML & CSS"],
  },
  {
    kind: "education",
    title: "Bachelor of Computer Science",
    org: "Royal University of Phnom Penh",
    period: "2023 – Present",
    current: true,
    status: "Exams passed · awaiting graduation",
    summary: "Completed all coursework and final exams; the degree is awarded at the upcoming graduation.",
    branches: [
      {
        title: "Full-stack team project: fast-food website",
        points: [
          "Owned the backend: a Laravel REST API on MySQL, consumed by a Next.js and Tailwind CSS front end.",
          "Built the admin dashboard for creating, editing and removing menu items.",
          "Developed and tested the API in Postman, with Docker for the local environment.",
        ],
      },
    ],
    stack: ["Laravel", "MySQL", "Next.js", "Tailwind CSS", "Docker"],
  },
  {
    kind: "education",
    title: "High-school diploma",
    org: "Hun Sen Oreang Ov High School",
    period: "2019 – 2022",
  },
];

export const SPOKEN_LANGUAGES: readonly SpokenLanguage[] = [
  { name: "Khmer", level: "native" },
  { name: "English", level: "intermediate" },
];

/**
 * How well I know each tool, shown as a plain label.
 * Edit freely — keep it honest; interviewers will ask.
 */
export const SKILL_LEVELS = {
  advanced: { label: "Advanced" },
  proficient: { label: "Proficient" },
  intermediate: { label: "Intermediate" },
} as const satisfies Record<SkillLevel, { label: string }>;

/** The headline technologies, each with how it is used. Every name needs a logo in `skillIcons.ts`. */
export const CORE_SKILLS: readonly CoreSkill[] = [
  { name: "Laravel", level: "advanced", usage: "Admin portals and REST APIs: auth, authorization, business logic and payment gateways." },
  { name: "NestJS", level: "advanced", usage: "API services for mobile apps, websites and admin portals, organised into clean modules." },
  { name: "Spring Boot", level: "proficient", usage: "Notification microservices inside a distributed architecture." },
  { name: "PostgreSQL", level: "proficient", usage: "Relational schema design, SQL, indexing and query tuning." },
  { name: "Redis", level: "proficient", usage: "Caching hot data, temporary state and lightweight queues." },
  { name: "RabbitMQ", level: "proficient", usage: "Asynchronous messaging that decouples services and runs background jobs." },
  { name: "Docker", level: "proficient", usage: "Containerised development and Docker Compose deployments on my own VPS." },
  { name: "Next.js", level: "proficient", usage: "Front ends and dashboards wired to the APIs I build." },
];

/**
 * The whole toolbox by category, each item with a level. The page lists the
 * ones not already in `CORE_SKILLS`, grouped by level; `llms.txt` lists all.
 * Every item needs a logo in `skillIcons.ts`.
 */
export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    heading: "Languages",
    items: [
      { name: "PHP", level: "advanced" },
      { name: "TypeScript", level: "advanced" },
      { name: "Java", level: "proficient" },
      { name: "Python", level: "intermediate" },
      { name: "Rust", level: "intermediate" },
    ],
  },
  {
    heading: "Frameworks",
    items: [
      { name: "Laravel", level: "advanced" },
      { name: "NestJS", level: "advanced" },
      { name: "Spring Boot", level: "proficient" },
      { name: "Next.js", level: "proficient" },
      { name: "React", level: "proficient" },
      { name: "Hono", level: "intermediate" },
      { name: "Tauri", level: "intermediate" },
    ],
  },
  {
    heading: "Data & messaging",
    items: [
      { name: "PostgreSQL", level: "proficient" },
      { name: "Redis", level: "proficient" },
      { name: "RabbitMQ", level: "proficient" },
    ],
  },
  {
    heading: "DevOps & tools",
    items: [
      { name: "Git", level: "advanced" },
      { name: "Docker", level: "proficient" },
      { name: "Linux", level: "proficient" },
      { name: "Jenkins", level: "intermediate" },
      { name: "Neovim", level: "proficient" },
    ],
  },
];

/** Ways of working, shown as one plain line. */
export const PRACTICES: readonly string[] = [
  "REST API design",
  "WebSocket",
  "Microservices",
  "Clean Architecture",
  "SOLID",
  "Domain-Driven Design",
  "OWASP Top Ten",
  "AI-assisted engineering",
];

export const CONTACT_COPY = {
  lead: "I'm open to full-time backend roles, remote positions and freelance projects. Tell me about the team or the problem. Email is the fastest way to reach me.",
  copyLabel: "Copy email",
  copiedLabel: "Copied",
} as const;

/** The contact section's headline link. */
export const EMAIL: ContactLink = {
  label: "Email",
  href: "mailto:somonorhong011@gmail.com",
  handle: "somonorhong011@gmail.com",
  external: false,
};

/** Profiles shown in Contact and the hero. */
export const SOCIAL_LINKS: readonly ContactLink[] = [
  { label: "GitHub", href: "https://github.com/cachewraith", handle: "@cachewraith", external: true },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/somonor-hong-9b44902b0/",
    handle: "Somonor Hong",
    external: true,
  },
  { label: "Telegram", href: "https://t.me/somonor", handle: "@somonor", external: true },
  { label: "X", href: "https://x.com/cachewraith", handle: "@cachewraith", external: true },
  {
    label: "Bluesky",
    href: "https://bsky.app/profile/cachewraith.bsky.social",
    handle: "@cachewraith.bsky.social",
    external: true,
  },
  { label: "Facebook", href: "https://www.facebook.com/hongsomonor", handle: "hongsomonor", external: true },
  { label: "Instagram", href: "https://www.instagram.com/somonor.hong/", handle: "@somonor.hong", external: true },
];

/**
 * Profiles that are not shown on the page but still belong to the same person
 * for search engines (JSON-LD `sameAs`).
 */
export const OTHER_PROFILES: readonly string[] = ["https://www.reddit.com/user/Outrageous-Pilot-943/"];

/** Discord has no URL, so it renders as a plain row rather than a link. */
export const DISCORD = { label: "Discord", handle: "cachewraith.com" } as const;

export const FOOTER = {
  builtWith: "Designed and built with Next.js. Self-hosted.",
} as const;

/** Shown in the projects section when the console has nothing published. */
export const PROJECTS_EMPTY =
  "Projects are being updated. In the meantime, see my work on GitHub.";

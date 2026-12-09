import type {
  ContactLink,
  CoreSkill,
  Fact,
  Project,
  SectionCopy,
  SectionId,
  SkillGroup,
  SkillLevel,
  SpokenLanguage,
  Strength,
  TimelineNode,
} from "./types";
import studentAssistantImage from "@/assets/projects/student-assistant-dashboard.png";
import pokemonEcommerceImage from "@/assets/projects/pokemon-marketplace.png";
import personalPortfolioImage from "@/assets/projects/midterm-portfolio.png";

/** All portfolio copy is kept here so the site stays consistent across the page and metadata. */
export const IDENTITY = {
  name: "Sophy Mengkorng",
  firstName: "Sophy",
  lastName: "Mengkorng",
  handle: "sophymengkorng",
  role: "Junior Frontend Developer",
  location: "Russey Keo, Phnom Penh",
  availability: { label: "Available", detail: "for internships & collaborations" },
  headline: "I build thoughtful, responsive web experiences while studying Management Information Systems.",
  intro: "Frontend developer and MIS student at SETEC Institute, building with Next.js, Angular, Supabase and APIs while growing stronger in software and information systems.",
  pitch: "Frontend developer and Management Information Systems student from Phnom Penh building thoughtful digital experiences with modern web tools.",
  photoAlt: "Portrait of Sophy Mengkorng",
} as const;

export const LOCAL_TIME = { zone: "Asia/Phnom_Penh", offset: "UTC+7" } as const;

export const HERO_FACTS: readonly Fact[] = [
  { label: "Currently", value: "SETEC Institute" },
  { label: "Focus", value: "Frontend · UI design" },
  { label: "Open to", value: "Internships · Collaborations" },
];

export const SECTION_COPY = {
  about: { title: "About" },
  experience: { title: "Experience" },
  skills: { title: "Skills" },
  projects: { title: "Projects" },
  contact: { title: "Contact" },
} as const satisfies Record<SectionId, SectionCopy>;

export const NAV_LABELS = { about: "About", experience: "Experience", skills: "Skills", projects: "Projects", contact: "Contact" } as const satisfies Record<SectionId, string>;

export const ABOUT_PARAGRAPHS: readonly string[] = [
  "I'm a Management Information Systems student at SETEC Institute who enjoys turning ideas into useful digital products. My focus is frontend engineering and interface design.",
  "I'm developing my knowledge through advanced web development, C# programming, networking, database server applications and multimedia design while continuing to build with Next.js, Angular, Supabase and APIs.",
  "My goal is to become a capable software and information-systems professional who creates practical, reliable solutions for real-world needs.",
];

export const ABOUT_STRENGTHS: readonly Strength[] = [
  { title: "Frontend engineering", body: "Building responsive interfaces with HTML, CSS, JavaScript, TypeScript, React, Next.js and Angular." },
  { title: "Interface design", body: "Turning ideas into clear, thoughtful digital experiences with attention to hierarchy, usability and detail." },
  { title: "Data & systems", body: "Growing practical experience with relational databases, SQL, Supabase, networking and system analysis." },
  { title: "Curious collaboration", body: "A research-minded teammate who communicates clearly, solves problems thoughtfully and keeps learning." },
];

export const TIMELINE: readonly TimelineNode[] = [
  {
    kind: "work",
    title: "Data Entry Developer",
    org: "Scholarar",
    period: "June 2026 – Present",
    current: true,
    summary: "Supported accurate education-data entry and verification while developing stronger research, organization and quality-control habits.",
    branches: [{ text: "Data entry · Research · Accuracy · Teamwork" }],
  },
  {
    kind: "work",
    title: "Data Entry Intern",
    org: "Scholarar",
    period: "Oct 2025 – Feb 2026",
    summary: "Supported accurate education-data entry and verification while developing stronger research, organization and quality-control habits.",
    branches: [{ text: "Data entry · Research · Accuracy · Teamwork" }],
  },
  {
    kind: "education",
    title: "Bachelor's Degree in Management Information System",
    org: "SETEC Institute",
    period: "2025 – Present",
    current: true,
    status: "Year 2 · Semester 2",
    summary: "Currently completing Year 2, Semester 2 with coursework spanning advanced web development, C# programming, networking, database server applications and multimedia design.",
    branches: [{ title: "Current coursework", points: ["Networking II", "C# Programming III", "Web Development III", "Drawing Skills for Multimedia", "Database Server Application II", "Studio Multimedia I", "3D Graphic Design", "Studio Photography II", "Applied Computer Design"] }],
    stack: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Angular", "C#", "SQL"],
  },
  { kind: "training", title: "Intensive English for Academic Purposes", org: "Paññāsāstra University of Cambodia", period: "2024 – 2025", summary: "Completed Core English and Writing Skills through the Intensive English for Academic Purposes program." },
  { kind: "education", title: "High School", org: "Hun Sen Khcao High School", period: "2021 – 2023", summary: "Completed high school education with a strong academic foundation and growing interest in technology." },
  { kind: "education", title: "Secondary School", org: "Hun Sen Khcao Secondary School", period: "2018 – 2020", summary: "Completed secondary education and developed the learning foundation for further academic study." },
  { kind: "education", title: "Primary School", org: "Thlock Chrov Primary School", period: "2012 – 2017", summary: "Completed primary education and established a strong foundation for continued learning." },
];

export const SPOKEN_LANGUAGES: readonly SpokenLanguage[] = [
  { name: "Khmer", level: "native" },
  { name: "English", level: "developing professional proficiency" },
];

export const SKILL_LEVELS = { advanced: { label: "Advanced" }, proficient: { label: "Proficient" }, intermediate: { label: "Developing" } } as const satisfies Record<SkillLevel, { label: string }>;

export const CORE_SKILLS: readonly CoreSkill[] = [
  { name: "HTML", level: "advanced", usage: "Semantic structure for accessible, responsive web experiences." },
  { name: "CSS", level: "advanced", usage: "Responsive layouts, visual systems and polished interface details." },
  { name: "JavaScript", level: "proficient", usage: "Interactive frontend behavior and API-connected experiences." },
  { name: "TypeScript", level: "proficient", usage: "Safer, maintainable application code for modern frontend projects." },
  { name: "React", level: "proficient", usage: "Reusable component systems for focused, responsive interfaces." },
  { name: "Next.js", level: "proficient", usage: "Full-stack web experiences with routing, data and deployment workflows." },
  { name: "Angular", level: "intermediate", usage: "Structured frontend applications and component-driven development." },
  { name: "Figma", level: "intermediate", usage: "Exploring interface ideas, layouts and visual direction before building." },
];

export const SKILL_GROUPS: readonly SkillGroup[] = [
  { heading: "Frontend", items: [{ name: "HTML", level: "advanced" }, { name: "CSS", level: "advanced" }, { name: "JavaScript", level: "proficient" }, { name: "TypeScript", level: "proficient" }, { name: "React", level: "proficient" }, { name: "Next.js", level: "proficient" }, { name: "Angular", level: "intermediate" }] },
  { heading: "Programming", items: [{ name: "Python", level: "intermediate" }] },
  { heading: "UI & data", items: [{ name: "Figma", level: "intermediate" }] },
  { heading: "Tools", items: [{ name: "Git", level: "proficient" }] },
];

export const PRACTICES: readonly string[] = ["Responsive Design", "C#", "C++", "Bootstrap", "Supabase", "SQL", "Database Management", "Network Fundamentals", "Git & GitHub Workflows", "Data Structures & Algorithms", "Problem Solving", "Research", "Teamwork", "Communication"];

export const PORTFOLIO_PROJECTS: readonly Project[] = [
  { index: "01", slug: "student-assistant", name: "Student Assistant", description: "A secure student assistant for managing schedules, tasks, documents, profiles and deadline notifications in one responsive workspace.", stack: ["Next.js", "TypeScript", "Supabase", "Vercel"], href: "https://github.com/sophymengkorng/classworkmanagement", hrefLink: "repo", repoHref: null, coverUrl: studentAssistantImage.src, featured: true },
  { index: "02", slug: "pokemon-ecommerce", name: "Pokemon Ecommerce", description: "A responsive Pokémon ecommerce storefront with product discovery, search, filtering, favorites, cart management and a simulated checkout flow.", stack: ["HTML", "CSS", "JavaScript", "PokeAPI"], href: "https://github.com/sophymengkorng/Ecommerce", hrefLink: "repo", repoHref: null, coverUrl: pokemonEcommerceImage.src, featured: true },
  { index: "03", slug: "personal-portfolio", name: "Personal Portfolio", description: "A responsive personal website presenting my background, education, projects, skills and contact information through a clean Bootstrap interface.", stack: ["HTML", "CSS", "JavaScript", "Bootstrap"], href: "https://github.com/sophymengkorng/midterm-portfolio", hrefLink: "repo", repoHref: null, coverUrl: personalPortfolioImage.src, featured: false },
];

export const CONTACT_COPY = { lead: "I'm open to internships, collaborations and meaningful frontend projects. If you have an opportunity or idea, I'd be happy to hear from you.", copyLabel: "Copy email", copiedLabel: "Copied" } as const;
export const EMAIL: ContactLink = { label: "Email", href: "mailto:sophymengkorng@gmail.com", handle: "sophymengkorng@gmail.com", external: false };
export const SOCIAL_LINKS: readonly ContactLink[] = [
  { label: "Telegram", href: "https://t.me/sophymengkorng", handle: "@sophymengkorng", external: true },
  { label: "GitHub", href: "https://github.com/sophymengkorng", handle: "github.com/sophymengkorng", external: true },
  { label: "Facebook", href: "https://www.facebook.com/sophymengkorng168", handle: "Sophy Mengkorng", external: true },
];
export const OTHER_PROFILES: readonly string[] = [];
export const DISCORD = { label: "Location", handle: "Russey Keo, Phnom Penh" } as const;
export const FOOTER = { builtWith: "Designed and built by Sophy Mengkorng." } as const;
export const PROJECTS_EMPTY = "Projects are being updated. In the meantime, see my work on GitHub.";

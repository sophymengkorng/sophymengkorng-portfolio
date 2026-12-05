import { siBluesky, siDiscord, siFacebook, siGithub, siInstagram, siTelegram, siX } from "simple-icons";
import { MailIcon } from "./Icons";

/**
 * Brand marks for the contact links. Server-only (nothing client-side imports
 * this), so the path data is rendered into the HTML and never bundled.
 * LinkedIn is no longer in Simple Icons, so its mark is drawn here.
 */
const LINKEDIN =
  "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z";

const PATHS: Readonly<Record<string, string>> = {
  GitHub: siGithub.path,
  LinkedIn: LINKEDIN,
  Telegram: siTelegram.path,
  X: siX.path,
  Bluesky: siBluesky.path,
  Facebook: siFacebook.path,
  Instagram: siInstagram.path,
  Discord: siDiscord.path,
};

/** The icon for a contact link by its label, or nothing for an unknown one. */
export function SocialIcon({ label, className }: { label: string; className?: string }) {
  if (label === "Email") return <MailIcon className={className} />;
  if (!Object.hasOwn(PATHS, label)) return null;

  return (
    <svg className={className} width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={PATHS[label]} />
    </svg>
  );
}

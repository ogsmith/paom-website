import { getSite } from "@/lib/content";

const ICONS = {
  facebook: (
    <path fillRule="evenodd" d="M12 1a11 11 0 1 0 0 22a11 11 0 1 0 0-22Z M13.3 22.7V14.6h2.6l.4-3h-3V9.8c0-.9.3-1.5 1.5-1.5h1.6V5.6c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.1H7.6v3h2.6v8.1Z" />
  ),
  instagram: (
    <>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.3" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.4" cy="6.6" r="1.25" />
    </>
  ),
  linkedin: (
    <path fillRule="evenodd" d="M3 1h18a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Z M5 9.5h3V19H5Z M6.5 4.55a1.75 1.75 0 1 0 0 3.5a1.75 1.75 0 1 0 0-3.5Z M10.5 9.5h2.9v1.3c.5-.9 1.7-1.6 3.1-1.6 2.6 0 3.5 1.6 3.5 4.2V19h-3v-5c0-1.2-.3-2.1-1.5-2.1s-1.9.9-1.9 2.2V19h-3.1Z" />
  ),
};

/** PAOM's social accounts as icon links. The links come from admin Settings; an empty one is hidden. */
export async function SocialLinks({ labels = false, className = "social" }: { labels?: boolean; className?: string }) {
  const s = await getSite();
  const links = [
    { key: "facebook", name: "Facebook", href: s.facebookUrl },
    { key: "instagram", name: "Instagram", href: s.instagramUrl },
    { key: "linkedin", name: "LinkedIn", href: s.linkedinUrl },
  ] as const;
  const shown = links.filter((l) => l.href);
  if (!shown.length) return null;
  return (
    <ul className={className}>
      {shown.map((l) => (
        <li key={l.key}>
          <a href={l.href!} target="_blank" rel="noopener noreferrer" aria-label={labels ? undefined : `PAOM on ${l.name}`}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">{ICONS[l.key]}</svg>
            {labels && <span>{l.name}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}

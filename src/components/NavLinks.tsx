"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  ["/about", "About"],
  ["/board", "Board"],
  ["/news", "News"],
  ["/membership", "Membership"],
  ["/education", "Education"],
  ["/events", "Events"],
  ["/conference", "Conference"],
  ["/contact", "Contact"],
] as const;

// The admin portal is reached at /admin (admins land there after signing in), so it has no nav link.
export function NavLinks({ signedIn }: { signedIn: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const cur = (href: string) => (path === href || path.startsWith(href + "/") ? "page" : undefined);
  return (
    <>
      <button className="menu-btn" aria-expanded={open} aria-controls="mainNav" onClick={() => setOpen(!open)}>
        Menu
      </button>
      <nav className={`main${open ? " open" : ""}`} id="mainNav" aria-label="Main">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} aria-current={cur(href)}>
            {label}
          </Link>
        ))}
        <Link href="/members" aria-current={cur("/members")}>{signedIn ? "Member area" : "Member sign in"}</Link>
        {!signedIn && <Link href="/join" className="cta">Join PAOM</Link>}
      </nav>
    </>
  );
}

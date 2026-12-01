"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  ["/about", "About"],
  ["/membership", "Membership"],
  ["/education", "Education"],
  ["/events", "Events"],
  ["/conference", "Conference"],
  ["/contact", "Contact"],
] as const;

export function NavLinks({ signedIn, isAdmin }: { signedIn: boolean; isAdmin: boolean }) {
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
        {isAdmin && <Link href="/admin" aria-current={cur("/admin")}>Admin</Link>}
        <Link href="/members" aria-current={cur("/members")}>{signedIn ? "Member area" : "Member sign in"}</Link>
        {!signedIn && <Link href="/join" className="cta">Join PAOM</Link>}
      </nav>
    </>
  );
}

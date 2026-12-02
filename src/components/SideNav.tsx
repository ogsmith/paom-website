"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SideNav({ label, links }: { label: string; links: [string, string][] }) {
  const path = usePathname();
  const root = links[0][0];
  return (
    <nav className="side" aria-label={label}>
      {links.map(([href, text]) => {
        const on = href === root ? path === href : path === href || path.startsWith(href + "/");
        return <Link key={href} href={href} aria-current={on ? "page" : undefined}>{text}</Link>;
      })}
    </nav>
  );
}

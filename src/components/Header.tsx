import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { NavLinks } from "./NavLinks";

export function Logo() {
  return (
    <svg className="mark" viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="9" fill="#0e7f80" />
      <circle cx="20" cy="20" r="11" fill="none" stroke="#fff" strokeWidth="2.6" />
      <path d="M20 9v22M9 20h22" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity=".55" />
      <circle cx="20" cy="20" r="3.6" fill="#fff" />
    </svg>
  );
}

export async function Header() {
  const user = await getCurrentUser();
  return (
    <header className="site">
      <div className="wrap bar">
        <Link className="brand" href="/" aria-label="PAOM home">
          <Logo />
          <span>
            <b>PAOM</b>
            <small>PAs in Obesity Medicine</small>
          </span>
        </Link>
        <NavLinks signedIn={!!user} isAdmin={user?.role === "ADMIN"} />
      </div>
    </header>
  );
}

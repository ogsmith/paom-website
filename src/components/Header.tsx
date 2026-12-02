import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { NavLinks } from "./NavLinks";

export function Logo() {
  // Official PAOM logo mark (public/brand). Plain img: it's a small static PNG.
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="mark" src="/brand/paom-mark.png" alt="" width={44} height={44} />;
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

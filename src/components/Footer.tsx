import Link from "next/link";
import { getText } from "@/lib/pagetext";
import { RichText } from "./RichText";

export async function Footer() {
  const t = await getText("footer");
  return (
    <footer className="site">
      <div className="wrap">
        <div className="stack" style={{ gap: ".6rem" }}>
          <b style={{ color: "#fff", fontFamily: "var(--display)", fontSize: "1.3rem" }}>PAOM</b>
          <RichText text={t("tagline")} />
          <p>© {new Date().getFullYear()} PAOM</p>
        </div>
        <div>
          <h4>Organization</h4>
          <ul>
            <li><Link href="/about">About PAOM</Link></li>
            <li><Link href="/board">Board of Directors</Link></li>
            <li><Link href="/membership">Membership</Link></li>
            <li><Link href="/education">Education Hub</Link></li>
            <li><Link href="/events">Events</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4>Members</h4>
          <ul>
            <li><Link href="/login">Member sign in</Link></li>
            <li><Link href="/join">Join or renew</Link></li>
            <li><Link href="/conference">Annual conference</Link></li>
          </ul>
        </div>
        <div>
          <h4>Follow PAOM</h4>
          <ul>
            <li><a href="https://www.facebook.com/groups/PAsinObesityMedicine" target="_blank" rel="noopener noreferrer">Facebook group</a></li>
            <li><a href="https://www.instagram.com/pasinobesitymedicine" target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a href="https://www.linkedin.com/in/pasinobesitymedicine/" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

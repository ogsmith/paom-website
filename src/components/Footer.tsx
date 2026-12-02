import Link from "next/link";
import { getText } from "@/lib/pagetext";
import { RichText } from "./RichText";
import { SocialLinks } from "./SocialLinks";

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
            <li><Link href="/news">News</Link></li>
            <li><Link href="/obesity-resources">Obesity Resources</Link></li>
            <li><Link href="/membership">Membership</Link></li>
            <li><Link href="/education">Events &amp; Education</Link></li>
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
          <SocialLinks labels className="social labeled" />
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { requireUser } from "@/lib/session";
import { logout } from "@/app/actions/auth";
import { SideNav } from "@/components/SideNav";

export default async function MembersLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/members");
  return (
    <>
      <section className="band" style={{ paddingBlock: "2rem" }}>
        <div className="wrap" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
          <div className="stack" style={{ gap: ".3rem" }}>
            <div className="eyebrow">Member area</div>
            <h2 style={{ color: "#fff" }}>Welcome, {user.name.split(" ")[0]}</h2>
          </div>
          <div className="formrow">
            {user.role === "ADMIN" && <Link className="btn light small" href="/admin">Admin portal</Link>}
            <form action={logout}><button className="btn light small" type="submit">Sign out</button></form>
          </div>
        </div>
      </section>
      <section>
        <div className="wrap member-shell">
          <SideNav label="Member area" links={[["/members", "Live webinars"], ["/members/recordings", "Recorded webinars"], ["/members/resources", "Resources"], ["/members/account", "My membership"]]} />
          <div style={{ minWidth: 0 }}>{children}</div>
        </div>
      </section>
    </>
  );
}

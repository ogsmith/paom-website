import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import { logout } from "@/app/actions/auth";
import { SideNav } from "@/components/SideNav";

export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <>
      <section className="band admin-band" style={{ paddingBlock: "2rem" }}>
        <div className="wrap" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
          <div className="stack" style={{ gap: ".3rem" }}>
            <div className="eyebrow">Admin portal</div>
            <h2 style={{ color: "#fff" }}>PAOM site and membership</h2>
          </div>
          <div className="formrow">
            <span style={{ color: "var(--on-navy-muted)", fontSize: ".9rem" }}>{admin.username ?? admin.email}</span>
            <Link className="btn light small" href="/">View site</Link>
            <form action={logout}><button className="btn light small" type="submit">Sign out</button></form>
          </div>
        </div>
      </section>
      <section>
        <div className="wrap member-shell">
          <SideNav label="Admin" links={[
            ["/admin", "Overview"], ["/admin/members", "Members"], ["/admin/activity", "Activity"], ["/admin/posts", "News posts"],
            ["/admin/events", "Live events"], ["/admin/recordings", "Recorded webinars"], ["/admin/resources", "Member resources"], ["/admin/links", "Obesity resources"],
            ["/admin/board", "Board of Directors"], ["/admin/content", "Pages and settings"], ["/admin/messages", "Messages"],
          ]} />
          <div style={{ minWidth: 0 }}>{children}</div>
        </div>
      </section>
    </>
  );
}

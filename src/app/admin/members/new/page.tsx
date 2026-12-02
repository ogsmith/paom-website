import Link from "next/link";
import { addYear, isoDate } from "@/lib/format";
import { Flash, SectionHead } from "@/components/ui";
import { addMember } from "@/app/actions/admin";

export default function NewMember({ searchParams }: { searchParams: { err?: string } }) {
  return (
    <>
      <Link href="/admin/members" className="hint">← All members</Link>
      <SectionHead title="Add a member" hint="For members who paid another way or get a complimentary membership. They set a password with “Set or reset your password”." />
      <form className="panel" action={addMember}>
        <div className="fields">
          <label htmlFor="n-name">Full name<input id="n-name" name="name" required /></label>
          <label htmlFor="n-email">Email<input id="n-email" name="email" type="email" required /></label>
          <label htmlFor="n-cred">Role<select id="n-cred" name="credential"><option>Practicing PA</option><option>PA student</option><option>Other clinician</option></select></label>
          <label htmlFor="n-state">State<input id="n-state" name="state" /></label>
          <label htmlFor="n-exp">Membership valid through<input id="n-exp" name="expiresAt" type="date" defaultValue={isoDate(addYear(new Date()))} /></label>
        </div>
        <Flash err={searchParams.err} />
        <div><button className="btn" type="submit">Add member</button></div>
      </form>
    </>
  );
}

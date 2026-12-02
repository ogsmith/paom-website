import Link from "next/link";
import { db } from "@/lib/db";
import { requireMember } from "@/lib/session";
import { recordings } from "@/lib/queries";
import { ArchiveList, SectionHead } from "@/components/ui";

export const metadata = { title: "Recorded webinars" };

export default async function Recordings({ searchParams }: { searchParams: { topic?: string } }) {
  await requireMember("/members/recordings");
  const topics = (await db.recording.findMany({ select: { topic: true }, distinct: ["topic"], orderBy: { topic: "asc" } })).map((t) => t.topic);
  const items = await recordings(searchParams.topic);
  return (
    <>
      <SectionHead title="Recorded webinars" hint="Every recorded PAOM webinar, newest first." />
      <div className="filters">
        <Link className="pill" aria-current={!searchParams.topic ? "true" : undefined} href="/members/recordings">All</Link>
        {topics.map((t) => <Link key={t} className="pill" aria-current={searchParams.topic === t ? "true" : undefined} href={`/members/recordings?topic=${encodeURIComponent(t)}`}>{t}</Link>)}
      </div>
      <ArchiveList items={items} canWatch />
    </>
  );
}

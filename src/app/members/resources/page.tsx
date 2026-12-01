import { requireMember } from "@/lib/session";
import { resources } from "@/lib/queries";
import { ResourceGroups, SectionHead } from "@/components/ui";

export const metadata = { title: "Resources" };

export default async function Resources() {
  await requireMember("/members/resources");
  return (
    <>
      <SectionHead title="Resources" hint="CE links, clinic tools, and patient education. Please don't share member files outside PAOM." />
      <ResourceGroups items={await resources()} isMember />
    </>
  );
}

import { notFound } from "next/navigation";
import OpportunityDetail from "@/components/opportunity-detail";
import { getCurrentUser } from "@/lib/auth";
import {
  getDatabase,
  opportunitiesCollection,
  toOpportunityRecord,
} from "@/lib/mongodb";

export default async function OpportunityPage({
  params,
}: PageProps<"/opportunities/[id]">) {
  const { id } = await params;
  const db = await getDatabase();
  const opportunity = await opportunitiesCollection(db).findOne({
    _id: id,
    status: "Active",
  });
  if (!opportunity) notFound();
  const user = await getCurrentUser();
  return (
    <OpportunityDetail
      opportunity={toOpportunityRecord(opportunity)}
      user={user}
    />
  );
}

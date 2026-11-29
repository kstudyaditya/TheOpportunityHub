import { requireRole } from "@/lib/auth";
import {
  applicationsCollection,
  getDatabase,
  opportunitiesCollection,
  toApplicationRecord,
  toOpportunityRecord,
} from "@/lib/mongodb";

export async function GET() {
  const { user, response } = await requireRole("company");
  if (!user) return response;

  try {
    const db = await getDatabase();
    const listings = await opportunitiesCollection(db)
      .find({ companyId: user.id })
      .sort({ createdAt: -1 })
      .toArray();
    const applications = await applicationsCollection(db)
      .find({ opportunityId: { $in: listings.map((listing) => listing._id) } })
      .sort({ createdAt: -1 })
      .toArray();
    return Response.json({
      listings: listings.map(toOpportunityRecord),
      applications: applications.map(toApplicationRecord),
    });
  } catch (error) {
    console.error("Failed to load company data:", error);
    return Response.json({ error: "Unable to load company data." }, { status: 503 });
  }
}

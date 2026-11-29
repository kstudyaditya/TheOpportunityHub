import {
  applicationsCollection,
  getDatabase,
  membersCollection,
  opportunitiesCollection,
  toApplicationRecord,
  toMemberRecord,
  toOpportunityRecord,
} from "@/lib/mongodb";
import { requireRole } from "@/lib/auth";

export async function GET() {
  const { user, response } = await requireRole("admin");
  if (!user) return response;
  try {
    const db = await getDatabase();
    const [listings, members, applications] = await Promise.all([
      opportunitiesCollection(db).find().sort({ createdAt: -1 }).toArray(),
      membersCollection(db).find().sort({ joinedAt: -1 }).toArray(),
      applicationsCollection(db).find().sort({ createdAt: -1 }).toArray(),
    ]);

    return Response.json({
      listings: listings.map(toOpportunityRecord),
      members: members.map(toMemberRecord),
      applications: applications.map(toApplicationRecord),
    });
  } catch (error) {
    console.error("Failed to load admin data from MongoDB:", error);
    return Response.json({ error: "Unable to load admin data from the database." }, { status: 503 });
  }
}

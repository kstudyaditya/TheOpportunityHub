import {
  getDatabase,
  opportunitiesCollection,
  toOpportunityRecord,
} from "@/lib/mongodb";

export async function GET() {
  try {
    const db = await getDatabase();
    const documents = await opportunitiesCollection(db)
      .find({ status: "Active" })
      .sort({ createdAt: -1 })
      .toArray();

    return Response.json(documents.map(toOpportunityRecord));
  } catch (error) {
    console.error("Failed to load public opportunities from MongoDB:", error);
    return Response.json({ error: "Unable to load opportunities from the database." }, { status: 503 });
  }
}

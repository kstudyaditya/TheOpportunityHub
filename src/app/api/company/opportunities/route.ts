import { randomUUID } from "node:crypto";
import { requireRole } from "@/lib/auth";
import { getDatabase, opportunitiesCollection, toOpportunityRecord } from "@/lib/mongodb";
import { isOpportunityType } from "@/lib/mongodb";

export async function POST(request: Request) {
  const { user, response } = await requireRole("company");
  if (!user) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (typeof body !== "object" || body === null) {
    return Response.json({ error: "Opportunity details are required." }, { status: 400 });
  }
  const data = body as Record<string, unknown>;
  const type = data.type;
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const location = typeof data.location === "string" ? data.location.trim() : "";
  const description = typeof data.description === "string" ? data.description.trim() : "";
  const requirements = typeof data.requirements === "string" ? data.requirements.trim() : "";
  const schedule = typeof data.schedule === "string" ? data.schedule.trim() : "";
  const shadowDay = data.shadowDay === true;

  if (
    !isOpportunityType(type) ||
    !title || title.length > 90 ||
    !location || location.length > 100 ||
    !description || description.length > 3000 ||
    requirements.length > 2000 ||
    schedule.length > 200 ||
    (shadowDay && !schedule)
  ) {
    return Response.json(
      { error: "Provide a valid type, title, location, description, and schedule. Shadow days require a schedule." },
      { status: 400 },
    );
  }

  try {
    const db = await getDatabase();
    const document = {
      _id: randomUUID(),
      companyId: user.id,
      type,
      title,
      organization: user.organization ?? user.name,
      location,
      description,
      requirements,
      schedule,
      shadowDay,
      status: "Pending" as const,
      createdAt: new Date(),
    };
    await opportunitiesCollection(db).insertOne(document);
    return Response.json(toOpportunityRecord(document), { status: 201 });
  } catch (error) {
    console.error("Failed to save company opportunity:", error);
    return Response.json({ error: "Unable to save the opportunity." }, { status: 503 });
  }
}

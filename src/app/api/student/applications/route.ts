import { randomUUID } from "node:crypto";
import { requireRole } from "@/lib/auth";
import {
  applicationsCollection,
  getDatabase,
  opportunitiesCollection,
  toApplicationRecord,
} from "@/lib/mongodb";

export async function GET() {
  const { user, response } = await requireRole("student");
  if (!user) return response;
  try {
    const db = await getDatabase();
    const applications = await applicationsCollection(db)
      .find({ studentId: user.id })
      .sort({ createdAt: -1 })
      .toArray();
    return Response.json(applications.map(toApplicationRecord));
  } catch (error) {
    console.error("Failed to load student applications:", error);
    return Response.json({ error: "Unable to load your applications." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const { user, response } = await requireRole("student");
  if (!user) return response;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (typeof body !== "object" || body === null) {
    return Response.json({ error: "Application details are required." }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const opportunityId = typeof data.opportunityId === "string" ? data.opportunityId : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";
  const guardianConsent = data.guardianConsent === true;
  if (!opportunityId || message.length > 2000) {
    return Response.json({ error: "Provide a valid opportunity and a message under 2,000 characters." }, { status: 400 });
  }

  try {
    const db = await getDatabase();
    const opportunity = await opportunitiesCollection(db).findOne({
      _id: opportunityId,
      status: "Active",
    });
    if (!opportunity) {
      return Response.json({ error: "This opportunity is no longer available." }, { status: 404 });
    }
    if (opportunity.shadowDay && !guardianConsent) {
      return Response.json({ error: "Parent or guardian consent is required for shadow days." }, { status: 400 });
    }
    const application = {
      _id: randomUUID(),
      opportunityId,
      opportunityTitle: opportunity.title,
      organization: opportunity.organization,
      studentId: user.id,
      studentName: user.name,
      studentEmail: user.email,
      message,
      guardianConsent: opportunity.shadowDay ? guardianConsent : false,
      status: "Submitted" as const,
      createdAt: new Date(),
    };
    await applicationsCollection(db).insertOne(application);
    return Response.json(toApplicationRecord(application), { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return Response.json({ error: "You have already applied to this opportunity." }, { status: 409 });
    }
    console.error("Failed to save application:", error);
    return Response.json({ error: "Unable to save your application." }, { status: 503 });
  }
}

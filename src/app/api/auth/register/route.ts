import { randomBytes, randomUUID } from "node:crypto";
import { hashPassword, isAccountRole, isValidEmail } from "@/lib/auth";
import {
  getDatabase,
  membersCollection,
  usersCollection,
} from "@/lib/mongodb";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return Response.json({ error: "Account details are required." }, { status: 400 });
  }
  const data = body as Record<string, unknown>;
  const role = data.role;
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const password = typeof data.password === "string" ? data.password : "";
  const organization = typeof data.organization === "string" ? data.organization.trim() : "";

  if (
    !isAccountRole(role) ||
    !name ||
    name.length > 100 ||
    !isValidEmail(email) ||
    password.length < 10 ||
    password.length > 128 ||
    (role === "company" && (!organization || organization.length > 100))
  ) {
    return Response.json(
      { error: "Provide a valid name, email, password (10–128 characters), and company name when applicable." },
      { status: 400 },
    );
  }

  const id = randomUUID();
  const passwordSalt = randomBytes(16).toString("hex");
  const passwordHash = await hashPassword(password, passwordSalt);
  const db = await getDatabase();

  try {
    await usersCollection(db).insertOne({
      _id: id,
      name,
      email,
      role,
      ...(role === "company" ? { organization } : {}),
      passwordSalt,
      passwordHash,
      createdAt: new Date(),
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return Response.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    console.error("Failed to create account:", error);
    return Response.json({ error: "Unable to create the account." }, { status: 503 });
  }

  try {
    await membersCollection(db).insertOne({
      _id: id,
      name,
      organization: role === "company" ? organization : "Student community",
      role: role === "company" ? "Company account" : "Student account",
      joinedAt: new Date(),
    });
  } catch (error) {
    console.error("Failed to record new member:", error);
  }

  return Response.json({ success: true }, { status: 201 });
}

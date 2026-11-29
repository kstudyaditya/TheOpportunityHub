import { createSession, hashPassword, isAccountRole, isValidEmail, passwordsMatch } from "@/lib/auth";
import { getDatabase, usersCollection } from "@/lib/mongodb";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (typeof body !== "object" || body === null) {
    return Response.json({ error: "Email, password, and account type are required." }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const role = data.role;
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const password = typeof data.password === "string" ? data.password : "";
  if (
    !isValidEmail(email) ||
    !password ||
    password.length > 128 ||
    (role !== "admin" && !isAccountRole(role))
  ) {
    return Response.json({ error: "Enter a valid email, password, and account type." }, { status: 400 });
  }

  const db = await getDatabase();
  const account = await usersCollection(db).findOne({ email });
  const passwordHash = account
    ? await hashPassword(password, account.passwordSalt)
    : await hashPassword(password, "opportunity-hub-missing-account-salt");
  if (!account || account.role !== role || !passwordsMatch(passwordHash, account.passwordHash)) {
    return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  await createSession(account._id);
  const redirectTo = role === "admin" ? "/admin" : role === "company" ? "/company" : "/student";
  return Response.json({ success: true, redirectTo });
}

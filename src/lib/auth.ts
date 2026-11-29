import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { AccountRole, SessionUser } from "@/lib/opportunity-types";
import {
  getDatabase,
  sessionsCollection,
  usersCollection,
} from "@/lib/mongodb";

const sessionCookie = "opportunity_hub_session";
const sessionLifetimeSeconds = 60 * 60 * 24 * 7;

export function hashPassword(password: string, salt: string) {
  return new Promise<string>((resolve, reject) => {
    scryptCallback(password, salt, 64, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(derivedKey.toString("hex"));
    });
  });
}

export function passwordsMatch(candidate: string, expected: string) {
  const candidateBuffer = Buffer.from(candidate);
  const expectedBuffer = Buffer.from(expected);
  return candidateBuffer.length === expectedBuffer.length &&
    timingSafeEqual(candidateBuffer, expectedBuffer);
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + sessionLifetimeSeconds * 1000);
  const db = await getDatabase();
  await sessionsCollection(db).insertOne({
    _id: createHash("sha256").update(token).digest("hex"),
    userId,
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(sessionCookie, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionLifetimeSeconds,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookie)?.value;
  if (token) {
    const db = await getDatabase();
    await sessionsCollection(db).deleteOne({
      _id: createHash("sha256").update(token).digest("hex"),
    });
  }
  cookieStore.delete(sessionCookie);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) return null;

  const db = await getDatabase();
  const session = await sessionsCollection(db).findOne({
    _id: createHash("sha256").update(token).digest("hex"),
    expiresAt: { $gt: new Date() },
  });
  if (!session) return null;

  if (session.userId.startsWith("admin:")) {
    const email = session.userId.slice("admin:".length);
    if (email !== process.env.ADMIN_EMAIL?.trim().toLowerCase()) return null;
    return { id: session.userId, email, name: "Administrator", role: "admin" };
  }

  const account = await usersCollection(db).findOne({ _id: session.userId });
  if (!account) return null;
  return {
    id: account._id,
    name: account.name,
    email: account.email,
    role: account.role,
    ...(account.organization ? { organization: account.organization } : {}),
  };
}

export async function requireRole(role: AccountRole) {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      response: Response.json({ error: "Please sign in to continue." }, { status: 401 }),
    };
  }
  if (user.role !== role) {
    return {
      user: null,
      response: Response.json({ error: "You do not have permission to do that." }, { status: 403 }),
    };
  }
  return { user, response: null };
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

export function isAccountRole(value: unknown): value is "company" | "student" {
  return value === "company" || value === "student";
}

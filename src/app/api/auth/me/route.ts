import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    return Response.json({ user: await getCurrentUser() });
  } catch (error) {
    console.error("Failed to load session:", error);
    return Response.json({ error: "Unable to load session." }, { status: 503 });
  }
}

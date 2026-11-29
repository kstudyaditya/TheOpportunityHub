import { clearSession } from "@/lib/auth";

export async function POST() {
  try {
    await clearSession();
    return Response.json({ success: true });
  } catch (error) {
    console.error("Failed to end session:", error);
    return Response.json({ error: "Unable to sign out." }, { status: 503 });
  }
}

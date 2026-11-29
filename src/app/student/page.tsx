import { redirect } from "next/navigation";
import StudentDashboard from "@/components/student-dashboard";
import { getCurrentUser } from "@/lib/auth";

export default async function StudentPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "student") redirect("/login/student");
  return <StudentDashboard user={user} />;
}

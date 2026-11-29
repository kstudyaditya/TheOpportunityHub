import { redirect } from "next/navigation";
import CompanyDashboard from "@/components/company-dashboard";
import { getCurrentUser } from "@/lib/auth";

export default async function CompanyPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "company") redirect("/login/company");
  return <CompanyDashboard user={user} />;
}

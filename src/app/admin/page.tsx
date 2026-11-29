import AdminPanel from "@/components/admin-panel";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Admin workspace | Opportunity Hub",
  description: "Manage Opportunity Hub listings and community activity.",
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/login/admin");
  return <AdminPanel />;
}

import { notFound } from "next/navigation";
import AuthForm from "@/components/auth-form";
import type { AccountRole } from "@/lib/opportunity-types";

const roles: AccountRole[] = ["admin", "company", "student"];

export default async function LoginPage({
  params,
}: PageProps<"/login/[role]">) {
  const { role } = await params;
  if (!roles.includes(role as AccountRole)) notFound();
  return <AuthForm role={role as AccountRole} />;
}

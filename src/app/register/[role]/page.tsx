import { notFound } from "next/navigation";
import AuthForm from "@/components/auth-form";

export default async function RegisterPage({
  params,
}: PageProps<"/register/[role]">) {
  const { role } = await params;
  if (role !== "company" && role !== "student") notFound();
  return <AuthForm role={role} register />;
}

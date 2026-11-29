"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { AccountRole } from "@/lib/opportunity-types";

const roleLabels: Record<AccountRole, string> = {
  admin: "Administrator",
  company: "Business",
  student: "Student",
};

export default function AuthForm({
  role,
  register = false,
}: {
  role: AccountRole;
  register?: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch(register ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          name: formData.get("name"),
          organization: formData.get("organization"),
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });
      const result = await response.json() as { error?: string; redirectTo?: string };
      if (!response.ok) throw new Error(result.error ?? "Unable to sign in.");
      if (register) {
        router.push(`/login/${role}?registered=1`);
      } else {
        router.push(result.redirectTo ?? "/");
      }
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="account-page">
      <section className="account-card">
        <Link className="account-brand" href="/">Opportunity Hub <span>• Palatine</span></Link>
        <p className="account-eyebrow">{roleLabels[role]} workspace</p>
        <h1>{register ? "Create your account" : "Welcome back"}</h1>
        <p className="account-intro">
          {register
            ? role === "company"
              ? "Create a business account to submit openings for review and manage applications."
              : "Join the Hub to apply for local jobs, internships, and volunteering."
            : `Sign in to your ${roleLabels[role].toLowerCase()} account.`}
        </p>
        <form className="account-form" onSubmit={submit}>
          {register && (
            <label>
              {role === "company" ? "Your name" : "Full name"}
              <input name="name" autoComplete="name" maxLength={100} required />
            </label>
          )}
          {register && role === "company" && (
            <label>
              Business or organization
              <input name="organization" autoComplete="organization" maxLength={100} required />
            </label>
          )}
          <label>
            Email address
            <input name="email" type="email" autoComplete="email" maxLength={254} required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={register ? "new-password" : "current-password"}
              minLength={register ? 10 : 1}
              maxLength={128}
              required
            />
            {register && <small>Use at least 10 characters.</small>}
          </label>
          {error && <p className="data-error" role="alert">{error}</p>}
          <button className="button account-submit" type="submit" disabled={submitting}>
            {submitting ? "Please wait…" : register ? "Create account" : "Sign in"}
          </button>
        </form>
        {register ? (
          <p className="account-switch">Already registered? <Link href={`/login/${role}`}>Sign in</Link></p>
        ) : role !== "admin" ? (
          <p className="account-switch">New to the Hub? <Link href={`/register/${role}`}>Create an account</Link></p>
        ) : null}
        <div className="account-roles">
          {(["student", "company", "admin"] as const).filter((item) => item !== role).map((item) => (
            <Link key={item} href={`/login/${item}`}>{roleLabels[item]} sign in</Link>
          ))}
        </div>
        <Link className="account-home-link" href="/">← Back to the Opportunity Hub</Link>
      </section>
    </main>
  );
}

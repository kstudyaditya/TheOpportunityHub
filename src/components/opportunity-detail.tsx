"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { OpportunityRecord, SessionUser } from "@/lib/opportunity-types";

export default function OpportunityDetail({
  opportunity,
  user,
}: {
  opportunity: OpportunityRecord;
  user: SessionUser | null;
}) {
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  async function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setError("");
    setSaving(true);
    try {
      const response = await fetch("/api/student/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          opportunityId: opportunity.id,
          message: fields.get("message"),
          guardianConsent: fields.get("guardianConsent") === "on",
        }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Unable to submit your application.");
      setNotice("Your application has been sent to the business.");
      form.reset();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to submit your application.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="opportunity-detail-page">
      <header className="workspace-header">
        <Link className="account-brand" href="/">Opportunity Hub <span>• Palatine</span></Link>
        <nav><Link href="/opportunities">All opportunities</Link><Link href={user ? user.role === "student" ? "/student" : "/" : "/login/student"}>{user?.role === "student" ? "My dashboard" : "Student sign in"}</Link></nav>
      </header>
      <div className="opportunity-detail-content">
        <Link className="detail-back-link" href="/opportunities">← Back to opportunities</Link>
        <section className="workspace-panel opportunity-detail-card">
          <p className="account-eyebrow">{opportunity.type.toUpperCase()} · {opportunity.location}</p>
          <h1>{opportunity.title}</h1>
          <p className="detail-organization">{opportunity.organization}</p>
          <h2>About this opportunity</h2>
          <p className="detail-copy">{opportunity.description || "Contact the organization for more details about this opening."}</p>
          {opportunity.requirements && <><h2>Requirements</h2><p className="detail-copy">{opportunity.requirements}</p></>}
          {opportunity.schedule && <><h2>Schedule</h2><p className="detail-copy">{opportunity.schedule}</p></>}
          {opportunity.shadowDay && <p className="shadow-day-notice">This is a shadow day. It must take place during business hours, and parent/guardian consent is required.</p>}
        </section>
        <section className="workspace-panel application-panel">
          <h2>Apply for this opportunity</h2>
          {user?.role === "student" ? (
            <form className="workspace-form" onSubmit={apply}>
              <p>Your application will include your account name ({user.name}) and email ({user.email}).</p>
              <label>Message to the business<textarea name="message" rows={5} maxLength={2000} placeholder="Introduce yourself and share why you’re interested." /></label>
              {opportunity.shadowDay && (
                <label className="workspace-checkbox">
                  <input type="checkbox" name="guardianConsent" required />
                  I confirm my parent or guardian has given consent for this shadow day.
                </label>
              )}
              {error && <p className="data-error" role="alert">{error}</p>}
              {notice && <p className="workspace-notice" role="status">{notice} <Link href="/student">View your applications</Link></p>}
              <button className="button" type="submit" disabled={saving}>{saving ? "Sending…" : "Send application"}</button>
            </form>
          ) : user ? (
            <p className="workspace-empty">Sign in with a student account to apply.</p>
          ) : (
            <p className="workspace-empty">Create a student account or <Link href="/login/student">sign in</Link> to apply.</p>
          )}
        </section>
      </div>
    </main>
  );
}

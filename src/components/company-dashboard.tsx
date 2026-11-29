"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type {
  ApplicationRecord,
  OpportunityRecord,
  OpportunityType,
  SessionUser,
} from "@/lib/opportunity-types";

type CompanyData = { listings: OpportunityRecord[]; applications: ApplicationRecord[] };

export default function CompanyDashboard({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [data, setData] = useState<CompanyData>({ listings: [], applications: [] });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const response = await fetch("/api/company/data");
        const result = await response.json() as CompanyData & { error?: string };
        if (!response.ok) throw new Error(result.error ?? "Unable to load your company data.");
        if (active) {
          setData(result);
          setError("");
        }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load company data.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadData();
    return () => { active = false; };
  }, []);

  async function submitOpportunity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const type = fields.get("type");
    if (type !== "Job" && type !== "Internship" && type !== "Volunteering") {
      setError("Choose a valid opportunity type.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/company/opportunities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: type as OpportunityType,
          title: fields.get("title"),
          location: fields.get("location"),
          description: fields.get("description"),
          requirements: fields.get("requirements"),
          schedule: fields.get("schedule"),
          shadowDay: fields.get("shadowDay") === "on",
        }),
      });
      const result = await response.json() as OpportunityRecord & { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Unable to submit this opening.");
      setData((current) => ({ ...current, listings: [result, ...current.listings] }));
      setNotice("Opening submitted. It will appear publicly after admin review.");
      form.reset();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to submit this opening.");
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (!response.ok) {
      setError("Unable to sign out. Please try again.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <main className="workspace-page">
      <header className="workspace-header">
        <Link className="account-brand" href="/">Opportunity Hub <span>• Palatine</span></Link>
        <nav><Link href="/">View opportunities</Link><button type="button" onClick={signOut}>Sign out</button></nav>
      </header>
      <div className="workspace-content">
        <p className="account-eyebrow">BUSINESS WORKSPACE</p>
        <h1>Welcome, {user.name}</h1>
        <p className="workspace-lede">{user.organization} · Submit openings and follow up with interested students.</p>
        {error && <p className="data-error" role="alert">{error}</p>}
        {notice && <p className="workspace-notice" role="status">{notice}</p>}
        <div className="workspace-grid">
          <section className="workspace-panel">
            <p className="account-eyebrow">SHARE AN OPENING</p>
            <h2>Submit for review</h2>
            <form className="workspace-form" onSubmit={submitOpportunity}>
              <label>Opportunity type<select name="type" defaultValue="Job"><option>Job</option><option>Internship</option><option>Volunteering</option></select></label>
              <label>Opening title<input name="title" maxLength={90} required /></label>
              <label>Location<input name="location" maxLength={100} placeholder="Palatine, IL" required /></label>
              <label>Description<textarea name="description" rows={4} maxLength={3000} required /></label>
              <label>Requirements<textarea name="requirements" rows={3} maxLength={2000} placeholder="Skills, experience, or age requirements" /></label>
              <label>Schedule / business hours<input name="schedule" maxLength={200} placeholder="e.g. Weekdays, 9am–3pm" required /></label>
              <label className="workspace-checkbox"><input type="checkbox" name="shadowDay" /> This is a shadow day or similar activity</label>
              <p className="workspace-hint">Shadow days must take place during business hours and require parent/guardian consent from students.</p>
              <button className="button" type="submit" disabled={saving}>{saving ? "Submitting…" : "Submit for approval"}</button>
            </form>
          </section>
          <div className="workspace-column">
            <section className="workspace-panel">
              <p className="account-eyebrow">YOUR LISTINGS</p>
              <h2>Openings</h2>
              {loading ? <p>Loading listings…</p> : data.listings.length ? (
                <ul className="workspace-list">
                  {data.listings.map((listing) => (
                    <li key={listing.id}>
                      <strong>{listing.title}</strong><span>{listing.type} · {listing.location}</span>
                      <span className={`workspace-status status-${listing.status.toLowerCase()}`}>{listing.status} review</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="workspace-empty">Your submissions will appear here.</p>}
            </section>
            <section className="workspace-panel">
              <p className="account-eyebrow">STUDENT INTEREST</p>
              <h2>Applications ({data.applications.length})</h2>
              {data.applications.length ? (
                <ul className="workspace-list">
                  {data.applications.map((application) => (
                    <li key={application.id}>
                      <strong>{application.studentName} · {application.opportunityTitle}</strong>
                      <a href={`mailto:${encodeURIComponent(application.studentEmail)}`}>{application.studentEmail}</a>
                      {application.message && <p>{application.message}</p>}
                      {application.guardianConsent && <span className="workspace-status">Parent/guardian consent confirmed</span>}
                    </li>
                  ))}
                </ul>
              ) : <p className="workspace-empty">Applications for your approved listings will show here.</p>}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ApplicationRecord, SessionUser } from "@/lib/opportunity-types";

export default function StudentDashboard({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/student/applications")
      .then(async (response) => {
        const result = await response.json() as ApplicationRecord[] | { error?: string };
        if (!response.ok || !Array.isArray(result)) {
          throw new Error(!Array.isArray(result) ? result.error : "Unable to load applications.");
        }
        if (active) setApplications(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load applications.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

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
        <nav><Link href="/opportunities">Browse opportunities</Link><button type="button" onClick={signOut}>Sign out</button></nav>
      </header>
      <div className="workspace-content student-workspace">
        <p className="account-eyebrow">STUDENT WORKSPACE</p>
        <h1>Hi, {user.name}</h1>
        <p className="workspace-lede">Keep track of the local opportunities you’ve applied for.</p>
        <section className="workspace-panel">
          <h2>Your applications</h2>
          {error && <p className="data-error" role="alert">{error}</p>}
          {loading ? <p>Loading your applications…</p> : applications.length ? (
            <ul className="workspace-list">
              {applications.map((application) => (
                <li key={application.id}>
                  <strong>{application.opportunityTitle}</strong>
                  <span>{application.organization} · Applied {new Date(application.createdAt).toLocaleDateString()}</span>
                  <span className="workspace-status">{application.status}</span>
                  {application.guardianConsent && <span className="workspace-hint">Parent/guardian consent confirmed for this shadow day.</span>}
                </li>
              ))}
            </ul>
          ) : <p className="workspace-empty">No applications yet. <Link href="/opportunities">Explore local openings</Link>.</p>}
        </section>
      </div>
    </main>
  );
}

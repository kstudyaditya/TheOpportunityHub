import Link from "next/link";

const roles = [
  {
    name: "Students",
    detail: "Browse openings, apply, and check your application status.",
    login: "/login/student",
    register: "/register/student",
  },
  {
    name: "Businesses",
    detail: "Submit opportunities for review and view student applications.",
    login: "/login/company",
    register: "/register/company",
  },
  {
    name: "Administrator",
    detail: "Review listings and oversee applications and members.",
    login: "/login/admin",
  },
];

export default function LoginSelectionPage() {
  return (
    <main className="account-page">
      <section className="account-card account-chooser">
        <Link className="account-brand" href="/">Opportunity Hub <span>• Palatine</span></Link>
        <p className="account-eyebrow">WELCOME TO THE HUB</p>
        <h1>Choose your workspace</h1>
        <p className="account-intro">Sign in to continue to your Opportunity Hub account.</p>
        <div className="role-choice-list">
          {roles.map((role) => (
            <article key={role.name} className="role-choice">
              <div><h2>{role.name}</h2><p>{role.detail}</p></div>
              <div><Link href={role.login}>Sign in</Link>{role.register && <Link href={role.register}>Create account</Link>}</div>
            </article>
          ))}
        </div>
        <Link className="account-home-link" href="/">← Back to the Opportunity Hub</Link>
      </section>
    </main>
  );
}

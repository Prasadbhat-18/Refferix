import Link from "next/link";

export default function SignupPage() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="glass rounded-3xl p-8">
        <h1 className="text-3xl font-display">Create your Referrix profile.</h1>
        <p className="mt-3 text-sm text-muted">
          Pick your path to get the right onboarding flow.
        </p>
        <div className="mt-6 grid gap-4">
          <Link
            href="/signup/job-seeker"
            className="rounded-3xl border border-black/10 bg-white/80 p-5"
          >
            <p className="text-lg font-semibold text-foreground">Job seeker</p>
            <p className="mt-2 text-sm text-muted">
              Build your profile, set targets, and request referrals.
            </p>
          </Link>
          <Link
            href="/signup/employer"
            className="rounded-3xl border border-black/10 bg-white/80 p-5"
          >
            <p className="text-lg font-semibold text-foreground">Employer / Referrer</p>
            <p className="mt-2 text-sm text-muted">
              Set referral preferences, validate identity, and earn badges.
            </p>
          </Link>
        </div>
        <div className="mt-6 text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-foreground">
            Log in
          </Link>
        </div>
      </section>
      <aside className="glass rounded-3xl p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">
          Onboarding checklist
        </p>
        <div className="mt-4 space-y-3 text-sm text-muted">
          <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            Add skills, experience, and target companies
          </div>
          <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            Upload resume and portfolio links
          </div>
          <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            Verify identity for a trust badge
          </div>
        </div>
      </aside>
    </div>
  );
}

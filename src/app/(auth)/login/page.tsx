import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="glass rounded-3xl p-8">
        <h1 className="text-3xl font-display">Choose your login.</h1>
        <p className="mt-3 text-sm text-muted">
          Sign in based on your role to get the right dashboard and referral tools.
        </p>
        <div className="mt-6 grid gap-4">
          <Link
            href="/login/job-seeker"
            className="rounded-3xl border border-black/10 bg-white/80 p-5"
          >
            <p className="text-lg font-semibold text-foreground">Job seeker</p>
            <p className="mt-2 text-sm text-muted">
              Manage matches, send referral requests, and track outcomes.
            </p>
          </Link>
          <Link
            href="/login/employer"
            className="rounded-3xl border border-black/10 bg-white/80 p-5"
          >
            <p className="text-lg font-semibold text-foreground">Employer / Referrer</p>
            <p className="mt-2 text-sm text-muted">
              Review requests, protect your reputation, and earn referral points.
            </p>
          </Link>
        </div>
        <div className="mt-6 text-sm text-muted">
          New here?{" "}
          <Link href="/signup" className="font-semibold text-foreground">
            Create an account
          </Link>
        </div>
      </section>
      <aside className="glass rounded-3xl p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">
          Secure access
        </p>
        <h2 className="mt-3 text-2xl font-display">Privacy-first authentication.</h2>
        <p className="mt-3 text-sm text-muted">
          Connect with Google, email, or company login. Identity stays hidden until you approve a
          referral request.
        </p>
        <div className="mt-6 space-y-3 text-sm text-muted">
          <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            OAuth ready for Google and LinkedIn
          </div>
          <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            MFA and device checks supported
          </div>
        </div>
      </aside>
    </div>
  );
}

import Link from "next/link";

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <section className="glass rounded-3xl p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">
              Profile
            </p>
            <h1 className="mt-3 text-3xl font-display">Alicia M.</h1>
            <p className="mt-2 text-sm text-muted">
              Senior Product Designer · 8 yrs · Open to NYC or remote
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background">
              Upload resume
            </button>
            <button className="rounded-full border border-black/10 px-5 py-2 text-sm font-semibold">
              Edit profile
            </button>
          </div>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-[2fr_1fr]">
          <div className="rounded-2xl border border-black/5 bg-white/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
              About
            </p>
            <p className="mt-3 text-sm text-muted">
              Product designer with a focus on design systems, onboarding, and growth loops. Past
              work spans fintech and consumer wellness.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
              {[
                "Design systems",
                "Figma",
                "Product strategy",
                "Growth",
                "User research",
              ].map((skill) => (
                <span key={skill} className="rounded-full bg-black/5 px-2 py-1">
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-black/5 bg-white/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
              Credibility score
            </p>
            <p className="mt-3 text-3xl font-semibold text-foreground">82</p>
            <p className="mt-2 text-sm text-muted">
              High profile completeness and strong response feedback.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
              <span className="rounded-full bg-black/5 px-2 py-1">LinkedIn verified</span>
              <span className="rounded-full bg-black/5 px-2 py-1">Portfolio attached</span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold">Target companies</h2>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
            {[
              "Atlas",
              "Nova",
              "Stride",
              "Relay",
              "Lumen",
              "Pulse",
            ].map((company) => (
              <span key={company} className="rounded-full bg-black/5 px-3 py-1">
                {company}
              </span>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted">
            Keep this list short for higher quality matching.
          </p>
        </div>
        <div className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold">Referral preferences</h2>
          <div className="mt-4 space-y-3 text-sm text-muted">
            <div className="flex items-center justify-between rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
              <span>Anonymous mode default</span>
              <span className="font-semibold text-foreground">On</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
              <span>Max requests per day</span>
              <span className="font-semibold text-foreground">3</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
              <span>Preferred response window</span>
              <span className="font-semibold text-foreground">24 hours</span>
            </div>
          </div>
          <div className="mt-4">
            <Link href="/matches" className="text-sm font-semibold text-muted">
              See live matches
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

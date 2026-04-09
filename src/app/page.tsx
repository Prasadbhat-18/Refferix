import Link from "next/link";
import ThemeToggle from "@/components/theme-toggle";

const highlights = [
  {
    title: "AI Precision Matching",
    copy: "Match candidates to trusted employees by role fit, skills overlap, and referral readiness.",
  },
  {
    title: "Anonymous Trust Layer",
    copy: "Start pseudonymous, reveal identities only when both sides are ready to move forward.",
  },
  {
    title: "Referral Score Engine",
    copy: "Credibility scores, verified badges, and feedback loops keep the network high-signal.",
  },
  {
    title: "Gamified Momentum",
    copy: "Points, leaderboards, and fast-response badges keep employees engaged.",
  },
];

const steps = [
  {
    label: "Discover",
    detail: "Candidates surface relevant employees through AI-guided filters.",
  },
  {
    label: "Request",
    detail: "Send a referral ask with resume, context, and optional anonymity.",
  },
  {
    label: "Track",
    detail: "Move from requested to hired with a shared timeline view.",
  },
];

const roles = [
  {
    title: "Candidates",
    copy: "Showcase skills, target companies, and receive high-intent referrals.",
  },
  {
    title: "Employees",
    copy: "See curated requests, protect your reputation, and earn rewards.",
  },
  {
    title: "Recruiters",
    copy: "Monitor referral velocity, quality, and conversion across teams.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen text-foreground">
      <header className="sticky top-0 z-20 border-b border-black/5 bg-white/70 backdrop-blur dark:bg-black/60">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl bg-black text-white grid place-items-center text-sm font-semibold">
              R
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-muted">
                Referrix
              </p>
              <p className="font-display text-lg">AI Referral Network</p>
            </div>
          </div>
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <a className="text-muted hover:text-foreground" href="#how">
              How it works
            </a>
            <a className="text-muted hover:text-foreground" href="#trust">
              Trust system
            </a>
            <a className="text-muted hover:text-foreground" href="#roles">
              Roles
            </a>
            <a className="text-muted hover:text-foreground" href="#pricing">
              Business model
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden text-sm font-semibold text-muted hover:text-foreground md:inline-flex"
            >
              Log in
            </Link>
            <ThemeToggle />
            <Link
              href="/signup"
              className="rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background shadow-lg shadow-black/10"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden px-6 pt-20 pb-24">
          <div className="absolute inset-0 -z-10">
            <div className="mesh-ring absolute -left-20 top-16 h-56 w-56 rounded-full animate-float" />
            <div className="mesh-ring absolute right-6 top-24 h-40 w-40 rounded-full animate-float" />
            <div className="mesh-ring absolute bottom-10 left-1/3 h-64 w-64 rounded-full animate-float" />
          </div>
          <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-8">
              <p className="text-sm font-semibold uppercase tracking-[0.4em] text-muted">
                Not just connections, relevant referrals
              </p>
              <h1 className="text-4xl font-display leading-tight text-shadow-soft sm:text-5xl lg:text-6xl">
                Referrix powers trusted, AI-matched referrals that actually move the hiring needle.
              </h1>
              <p className="max-w-xl text-lg text-muted">
                Build credibility, request referrals with confidence, and track every step from
                outreach to offer. Privacy-first, signal-rich, and built for modern hiring teams.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/signup"
                  className="rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background shadow-xl shadow-black/15"
                >
                  Launch your profile
                </Link>
                <Link
                  href="/dashboard"
                  className="rounded-full border border-black/10 px-6 py-3 text-sm font-semibold text-foreground"
                >
                  View the product
                </Link>
              </div>
              <div className="flex flex-wrap gap-6 text-sm text-muted">
                <div>
                  <p className="text-xl font-semibold text-foreground">3x</p>
                  <p>Referral response rate</p>
                </div>
                <div>
                  <p className="text-xl font-semibold text-foreground">42%</p>
                  <p>Hiring conversion uplift</p>
                </div>
                <div>
                  <p className="text-xl font-semibold text-foreground">24h</p>
                  <p>Median time to reply</p>
                </div>
              </div>
            </div>
            <div className="glass animate-reveal rounded-3xl p-6 lg:p-8">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-muted">Live Matching Feed</p>
                <span className="rounded-full bg-black/5 px-3 py-1 text-xs font-semibold text-muted">
                  Beta
                </span>
              </div>
              <div className="mt-6 space-y-4">
                {[
                  {
                    name: "Alicia M.",
                    role: "Product Designer",
                    company: "Atlas",
                    score: "92%",
                  },
                  {
                    name: "Ravi K.",
                    role: "Staff Engineer",
                    company: "Nova",
                    score: "88%",
                  },
                  {
                    name: "Iris C.",
                    role: "Growth Lead",
                    company: "Stride",
                    score: "90%",
                  },
                ].map((match) => (
                  <div
                    key={match.name}
                    className="rounded-2xl border border-black/5 bg-white/80 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-foreground">{match.name}</p>
                        <p className="text-sm text-muted">
                          {match.role} · {match.company}
                        </p>
                      </div>
                      <span className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
                        {match.score}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
                      <span className="rounded-full bg-black/5 px-2 py-1">Portfolio ready</span>
                      <span className="rounded-full bg-black/5 px-2 py-1">Verified badge</span>
                      <span className="rounded-full bg-black/5 px-2 py-1">Open to relocate</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="px-6 py-16">
          <div className="mx-auto w-full max-w-6xl">
            <div className="grid gap-10 lg:grid-cols-[0.6fr_1fr]">
              <div className="space-y-4">
                <p className="text-sm font-semibold uppercase tracking-[0.4em] text-muted">
                  Smooth flow
                </p>
                <h2 className="text-3xl font-display">From match to offer without the chaos.</h2>
                <p className="text-muted">
                  Referrix aligns candidates and employees around readiness, context, and
                  accountability. No more cold DMs, no more ambiguity.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {steps.map((step, index) => (
                  <div key={step.label} className="glass rounded-3xl p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
                      0{index + 1}
                    </p>
                    <h3 className="mt-3 text-lg font-semibold">{step.label}</h3>
                    <p className="mt-2 text-sm text-muted">{step.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="trust" className="px-6 py-16">
          <div className="mx-auto w-full max-w-6xl">
            <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
              <div className="glass rounded-3xl p-8">
                <h2 className="text-3xl font-display">Trust, verified.</h2>
                <p className="mt-4 text-muted">
                  Every profile carries a referral score driven by feedback, response speed, and
                  success rate. Verification badges validate identity without sacrificing privacy.
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {highlights.slice(0, 2).map((item) => (
                    <div key={item.title} className="rounded-2xl border border-black/5 p-4">
                      <h3 className="font-semibold">{item.title}</h3>
                      <p className="mt-2 text-sm text-muted">{item.copy}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid gap-4">
                {highlights.slice(2).map((item) => (
                  <div key={item.title} className="glass rounded-3xl p-6">
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm text-muted">{item.copy}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="roles" className="px-6 py-16">
          <div className="mx-auto w-full max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.4em] text-muted">
                  Built for every role
                </p>
                <h2 className="text-3xl font-display">One ecosystem, tailored flows.</h2>
              </div>
              <Link
                href="/matches"
                className="rounded-full border border-black/10 px-5 py-2 text-sm font-semibold"
              >
                Explore matches
              </Link>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {roles.map((role) => (
                <div key={role.title} className="glass rounded-3xl p-6">
                  <h3 className="text-xl font-semibold">{role.title}</h3>
                  <p className="mt-3 text-sm text-muted">{role.copy}</p>
                  <div className="mt-6 flex flex-wrap gap-2 text-xs text-muted">
                    <span className="rounded-full bg-black/5 px-2 py-1">Verified</span>
                    <span className="rounded-full bg-black/5 px-2 py-1">Protected</span>
                    <span className="rounded-full bg-black/5 px-2 py-1">Actionable</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="px-6 py-16">
          <div className="mx-auto w-full max-w-6xl">
            <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
              <div className="glass rounded-3xl p-8">
                <h2 className="text-3xl font-display">Business model</h2>
                <p className="mt-4 text-muted">
                  Freemium access for candidates, premium visibility for high-signal profiles, and
                  enterprise analytics for hiring teams. Optional referral commission model
                  available for partners.
                </p>
                <div className="mt-6 flex flex-wrap gap-3 text-sm text-muted">
                  <span className="rounded-full bg-black/5 px-3 py-1">Premium visibility</span>
                  <span className="rounded-full bg-black/5 px-3 py-1">AI matching tiers</span>
                  <span className="rounded-full bg-black/5 px-3 py-1">Team analytics</span>
                </div>
              </div>
              <div className="glass rounded-3xl p-8">
                <h3 className="text-lg font-semibold">Ready to build trust-first referrals?</h3>
                <p className="mt-3 text-sm text-muted">
                  Launch your profile and see the most relevant connections, not just the loudest.
                </p>
                <div className="mt-6 flex flex-wrap gap-4">
                  <Link
                    href="/signup"
                    className="rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background"
                  >
                    Start free
                  </Link>
                  <Link
                    href="/dashboard"
                    className="rounded-full border border-black/10 px-5 py-3 text-sm font-semibold"
                  >
                    View dashboard
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/5 px-6 py-10">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 text-sm text-muted">
          <p>Referrix. Built for trusted referrals.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/login" className="hover:text-foreground">
              Log in
            </Link>
            <Link href="/signup" className="hover:text-foreground">
              Sign up
            </Link>
            <Link href="/dashboard" className="hover:text-foreground">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

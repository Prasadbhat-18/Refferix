import Link from "next/link";
import { mockLeaderboard, mockRequests, mockStats } from "@/lib/mock-data";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <section className="glass rounded-3xl p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">
              Candidate dashboard
            </p>
            <h1 className="mt-3 text-3xl font-display">
              Track referrals, trust, and outcomes in one view.
            </h1>
            <p className="mt-3 max-w-xl text-sm text-muted">
              Referrix keeps you in control with request limits, AI-guided matches, and a clear
              status timeline.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/matches"
              className="rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background"
            >
              Explore matches
            </Link>
            <Link
              href="/profile"
              className="rounded-full border border-black/10 px-5 py-2 text-sm font-semibold"
            >
              Update profile
            </Link>
          </div>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {mockStats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-black/5 bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
                {stat.label}
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">{stat.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="glass rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent referral requests</h2>
            <Link href="/referrals" className="text-sm font-semibold text-muted">
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {mockRequests.map((request) => (
              <div
                key={request.id}
                className="rounded-2xl border border-black/5 bg-white/80 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-foreground">
                      {request.candidateName} · {request.role}
                    </p>
                    <p className="text-sm text-muted">
                      {request.company} · {request.requestedAt}
                    </p>
                  </div>
                  <span className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
                    {request.status.replace("_", " ")}
                  </span>
                </div>
                <p className="mt-3 text-sm text-muted">{request.message}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold">Leaderboard</h2>
          <p className="mt-2 text-sm text-muted">
            Top referrers this week based on response speed and successful hires.
          </p>
          <div className="mt-4 space-y-3">
            {mockLeaderboard.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between rounded-2xl border border-black/5 bg-white/80 p-4"
              >
                <div>
                  <p className="font-semibold text-foreground">{entry.name}</p>
                  <p className="text-xs text-muted">
                    {entry.company} · {entry.badge}
                  </p>
                </div>
                <p className="text-sm font-semibold text-foreground">{entry.points} pts</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

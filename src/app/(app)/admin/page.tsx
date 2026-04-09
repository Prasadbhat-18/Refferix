import { mockLeaderboard } from "@/lib/mock-data";

const metrics = [
  { label: "Active users", value: "12,420" },
  { label: "Referral requests", value: "1,284" },
  { label: "Spam flagged", value: "32" },
  { label: "Hires", value: "146" },
];

const reports = [
  {
    id: "rep-1",
    subject: "Suspicious outreach volume",
    status: "Investigating",
    date: "Apr 8, 2026",
  },
  {
    id: "rep-2",
    subject: "Inaccurate resume details",
    status: "Resolved",
    date: "Apr 6, 2026",
  },
];

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <section className="glass rounded-3xl p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">
          Admin panel
        </p>
        <h1 className="mt-3 text-3xl font-display">Monitor quality, trust, and growth.</h1>
        <p className="mt-3 text-sm text-muted">
          Manage users, review reports, and track referral health in real time.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="glass rounded-3xl p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
              {metric.label}
            </p>
            <p className="mt-3 text-2xl font-semibold text-foreground">{metric.value}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
        <div className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold">Recent reports</h2>
          <div className="mt-4 space-y-3">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between rounded-2xl border border-black/5 bg-white/80 px-4 py-3"
              >
                <div>
                  <p className="font-semibold text-foreground">{report.subject}</p>
                  <p className="text-xs text-muted">{report.date}</p>
                </div>
                <span className="rounded-full bg-black/5 px-3 py-1 text-xs font-semibold text-muted">
                  {report.status}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold">Top referrers</h2>
          <div className="mt-4 space-y-3">
            {mockLeaderboard.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between rounded-2xl border border-black/5 bg-white/80 px-4 py-3"
              >
                <div>
                  <p className="font-semibold text-foreground">{entry.name}</p>
                  <p className="text-xs text-muted">{entry.company}</p>
                </div>
                <span className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
                  {entry.points} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

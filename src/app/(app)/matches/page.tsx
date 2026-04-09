import { mockMatches } from "@/lib/mock-data";

export default function MatchesPage() {
  return (
    <div className="space-y-6">
      <section className="glass rounded-3xl p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">
          Matches
        </p>
        <h1 className="mt-3 text-3xl font-display">
          AI-ranked employees ready to refer your profile.
        </h1>
        <p className="mt-3 text-sm text-muted">
          Filter by company, role, location, or response speed to find the right referrer.
        </p>
        <div className="mt-6 flex flex-wrap gap-2 text-xs text-muted">
          {[
            "Company: Atlas",
            "Role: Design",
            "Location: Remote",
            "Response < 24h",
          ].map((filter) => (
            <span key={filter} className="rounded-full bg-black/5 px-3 py-1">
              {filter}
            </span>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {mockMatches.map((match) => (
          <div key={match.id} className="glass rounded-3xl p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-lg font-semibold text-foreground">
                  {match.company} · {match.role}
                </p>
                <p className="text-sm text-muted">
                  {match.employeeName} · {match.employeeTitle}
                </p>
              </div>
              <span className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
                {match.matchScore}%
              </span>
            </div>
            <p className="mt-3 text-sm text-muted">{match.location}</p>
            <p className="mt-2 text-xs text-muted">{match.responseTime}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
              {match.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-black/5 px-2 py-1">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button className="rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background">
                Request referral
              </button>
              <button className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold">
                View profile
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

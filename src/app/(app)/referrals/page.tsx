import { mockRequests } from "@/lib/mock-data";

export default function ReferralsPage() {
  return (
    <div className="space-y-6">
      <section className="glass rounded-3xl p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">
          Referral requests
        </p>
        <h1 className="mt-3 text-3xl font-display">Manage inbound and outbound requests.</h1>
        <p className="mt-3 text-sm text-muted">
          Accept, decline, or request more info while keeping identities protected.
        </p>
      </section>

      <section className="space-y-4">
        {mockRequests.map((request) => (
          <div key={request.id} className="glass rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-lg font-semibold text-foreground">
                  {request.candidateName} · {request.role}
                </p>
                <p className="text-sm text-muted">
                  {request.company} · {request.requestedAt}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
                  {request.status.replace("_", " ")}
                </span>
                {request.anonymous && (
                  <span className="rounded-full bg-black/5 px-3 py-1 text-xs font-semibold text-muted">
                    Anonymous
                  </span>
                )}
              </div>
            </div>
            <p className="mt-4 text-sm text-muted">{request.message}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button className="rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background">
                Accept
              </button>
              <button className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold">
                Request info
              </button>
              <button className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold text-muted">
                Decline
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

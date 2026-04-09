import { mockTimeline } from "@/lib/mock-data";

export default function StatusPage() {
  return (
    <div className="space-y-6">
      <section className="glass rounded-3xl p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">
          Status tracking
        </p>
        <h1 className="mt-3 text-3xl font-display">Referral pipeline timeline.</h1>
        <p className="mt-3 text-sm text-muted">
          Track every step from request to hire with shared visibility.
        </p>
      </section>

      <section className="glass rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-lg font-semibold text-foreground">Atlas · Product Designer</p>
            <p className="text-sm text-muted">Referral ID: RX-2026-041</p>
          </div>
          <span className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
            Active
          </span>
        </div>
        <div className="mt-6 space-y-4">
          {mockTimeline.map((event) => (
            <div key={event.id} className="flex items-center gap-4">
              <div
                className={`h-3 w-3 rounded-full ${
                  event.status === "done"
                    ? "bg-foreground"
                    : event.status === "active"
                    ? "bg-accent"
                    : "bg-black/10"
                }`}
              />
              <div className="flex w-full items-center justify-between rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
                <span className="font-semibold text-foreground">{event.label}</span>
                <span className="text-sm text-muted">{event.date}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

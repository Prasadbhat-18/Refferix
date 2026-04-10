"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";

type TimelineEvent = {
  status: string;
  at?: { seconds?: number };
};

type ReferralItem = {
  id: string;
  company?: string;
  role?: string;
  status?: string;
  statusHistory?: TimelineEvent[];
};

const STATUS_ORDER = [
  "requested",
  "accepted",
  "applied",
  "interview",
  "hired",
  "rejected",
  "withdrawn",
];

export default function StatusPage() {
  const { user } = useAuth();
  const [referrals, setReferrals] = useState<ReferralItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setReferrals([]);
      return;
    }

    const referralQuery = query(
      collection(db, "referrals"),
      where("participantIds", "array-contains", user.uid)
    );

    const unsub = onSnapshot(
      referralQuery,
      (snapshot) => {
        const items = snapshot.docs.map((docItem) => ({
          ...(docItem.data() as ReferralItem),
          id: docItem.id,
        }));
        setReferrals(items);
        if (!selectedId && items.length) {
          setSelectedId(items[0].id);
        }
      },
      () => {
        setError("Unable to load status timeline. Check Firestore rules.");
      }
    );

    return () => unsub();
  }, [user, selectedId]);

  const selectedReferral = useMemo(
    () => referrals.find((item) => item.id === selectedId),
    [referrals, selectedId]
  );

  const timeline = useMemo(() => {
    const history = selectedReferral?.statusHistory ?? [];
    const statusSet = new Set(history.map((event) => event.status));
    return STATUS_ORDER.map((status) => ({
      status,
      state: statusSet.has(status)
        ? status === selectedReferral?.status
          ? "active"
          : "done"
        : "upcoming",
      date: history.find((event) => event.status === status)?.at?.seconds,
    }));
  }, [selectedReferral]);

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

      {error ? <p className="text-sm text-red-500">{error}</p> : null}
      <section className="glass rounded-3xl p-6">
        {referrals.length === 0 ? (
          <div className="text-sm text-muted">No referral activity yet.</div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-lg font-semibold text-foreground">
                  {selectedReferral?.company ?? "Company"} · {selectedReferral?.role ?? "Role"}
                </p>
                <p className="text-sm text-muted">Referral ID: {selectedReferral?.id}</p>
              </div>
              <span className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
                {selectedReferral?.status ?? "requested"}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
              {referrals.map((referral) => (
                <button
                  key={referral.id}
                  className={`rounded-full px-3 py-1 ${
                    referral.id === selectedId
                      ? "bg-foreground text-background"
                      : "bg-black/5"
                  }`}
                  onClick={() => setSelectedId(referral.id)}
                >
                  {referral.company ?? "Referral"}
                </button>
              ))}
            </div>
            <div className="mt-6 space-y-4">
              {timeline.map((event) => (
                <div key={event.status} className="flex items-center gap-4">
                  <div
                    className={`h-3 w-3 rounded-full ${
                      event.state === "done"
                        ? "bg-foreground"
                        : event.state === "active"
                        ? "bg-accent"
                        : "bg-black/10"
                    }`}
                  />
                  <div className="flex w-full items-center justify-between rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
                    <span className="font-semibold text-foreground">
                      {event.status.replace("_", " ")}
                    </span>
                    <span className="text-sm text-muted">
                      {event.date ? new Date(event.date * 1000).toLocaleDateString() : ""}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

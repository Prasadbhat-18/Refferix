"use client";

import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";

type ReportItem = {
  id: string;
  subject?: string;
  status?: string;
  createdAt?: { seconds?: number };
};

type Metric = { label: string; value: number };

type UserProfile = {
  role?: "candidate" | "employee";
};

export default function AdminPage() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [error, setError] = useState("");
  const [role, setRole] = useState<UserProfile["role"]>("candidate");

  useEffect(() => {
    if (!user) {
      setMetrics([]);
      setReports([]);
      return;
    }

    const unsubProfile = onSnapshot(
      doc(db, "users", user.uid),
      (snap) => {
        const data = (snap.data() as UserProfile) ?? {};
        setRole(data.role ?? "candidate");
      },
      (err) => {
        console.error("Admin profile listener error:", err);
        setError("Unable to load your profile. Check Firestore rules.");
      }
    );

    return () => unsubProfile();
  }, [user]);

  useEffect(() => {
    if (!user) {
      return;
    }

    // Only employers can access admin monitoring queries.
    if (role !== "employee") {
      setMetrics([]);
      setReports([]);
      setError("Admin access is limited to employers.");
      return;
    }

    let usersUnsub = () => {};
    let referralsUnsub = () => {};
    let reportsUnsub = () => {};

    usersUnsub = onSnapshot(
      collection(db, "users"),
      (snapshot) => {
        const activeUsers = snapshot.size;
        setMetrics((prev) => {
          const existing = new Map(prev.map((item) => [item.label, item.value]));
          existing.set("Active users", activeUsers);
          return Array.from(existing, ([label, value]) => ({ label, value }));
        });
      },
      (err) => {
        console.error("Admin users listener error:", err);
        setError("Unable to load admin metrics. Check Firestore rules.");
      }
    );

    referralsUnsub = onSnapshot(
      collection(db, "referrals"),
      (snapshot) => {
        const totalReferrals = snapshot.size;
        const hires = snapshot.docs.filter((docItem) => docItem.data().status === "hired").length;
        setMetrics((prev) => {
          const existing = new Map(prev.map((item) => [item.label, item.value]));
          existing.set("Referral requests", totalReferrals);
          existing.set("Hires", hires);
          return Array.from(existing, ([label, value]) => ({ label, value }));
        });
      },
      (err) => {
        console.error("Admin referrals listener error:", err);
        setError("Unable to load admin metrics. Check Firestore rules.");
      }
    );

    const reportsQuery = query(collection(db, "reports"), where("status", "!=", ""));
    reportsUnsub = onSnapshot(
      reportsQuery,
      (snapshot) => {
        setReports(
          snapshot.docs.map((docItem) => ({
            ...(docItem.data() as ReportItem),
            id: docItem.id,
          }))
        );
        setMetrics((prev) => {
          const existing = new Map(prev.map((item) => [item.label, item.value]));
          existing.set("Spam flagged", snapshot.size);
          return Array.from(existing, ([label, value]) => ({ label, value }));
        });
      },
      (err) => {
        console.error("Admin reports listener error:", err);
        setError(
          "Unable to load admin reports. Deploy updated Firestore rules (firestore.rules)."
        );
      }
    );

    return () => {
      usersUnsub();
      referralsUnsub();
      reportsUnsub();
    };
  }, [role, user]);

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

      {error ? <p className="text-sm text-red-500">{error}</p> : null}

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
            {reports.length === 0 ? (
              <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3 text-sm text-muted">
                No reports yet.
              </div>
            ) : (
              reports.map((report) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between rounded-2xl border border-black/5 bg-white/80 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-foreground">{report.subject ?? "Report"}</p>
                    <p className="text-xs text-muted">
                      {report.createdAt?.seconds
                        ? new Date(report.createdAt.seconds * 1000).toLocaleDateString()
                        : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-black/5 px-3 py-1 text-xs font-semibold text-muted">
                    {report.status ?? "Open"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
        <div className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold">Top referrers</h2>
          <div className="mt-4 space-y-3 text-sm text-muted">
            Leaderboard data will appear as referrals are completed.
          </div>
        </div>
      </section>
    </div>
  );
}

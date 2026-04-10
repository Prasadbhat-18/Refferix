"use client";

import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";

type UserProfile = {
  fullName?: string;
  company?: string;
  role?: string;
  headline?: string;
  skills?: string[];
  location?: string;
};

const toStringArray = (value?: unknown) => {
  if (Array.isArray(value)) {
    return value.filter((item) => typeof item === "string") as string[];
  }
  if (typeof value === "string" && value.trim()) {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
  return [] as string[];
};

type EmployeeMatch = UserProfile & { id: string };

export default function MatchesPage() {
  const { user } = useAuth();
  const [employeeMatches, setEmployeeMatches] = useState<EmployeeMatch[]>([]);
  const [candidateProfile, setCandidateProfile] = useState<UserProfile | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [targetCompany, setTargetCompany] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setEmployeeMatches([]);
      setCandidateProfile(null);
      return;
    }

    const unsubscribeCandidate = onSnapshot(
      doc(db, "users", user.uid),
      (snap) => {
        setCandidateProfile((snap.data() as UserProfile) ?? null);
      },
      () => {
        setError("Unable to load your profile. Check Firestore rules.");
      }
    );

    const employeeQuery = query(
      collection(db, "users"),
      where("role", "==", "employee")
    );

    const unsubscribeEmployees = onSnapshot(
      employeeQuery,
      (snapshot) => {
        setEmployeeMatches(
          snapshot.docs.map((docItem) => ({
            ...(docItem.data() as UserProfile),
            id: docItem.id,
          }))
        );
      },
      () => {
        setError("Unable to load matches. Check Firestore rules.");
      }
    );

    return () => {
      unsubscribeCandidate();
      unsubscribeEmployees();
    };
  }, [user]);

  const candidateSkills = useMemo(
    () => toStringArray(candidateProfile?.skills).map((skill) => skill.toLowerCase()),
    [candidateProfile?.skills]
  );

  const scoredMatches = useMemo(() => {
    return employeeMatches.map((employee) => {
      const employeeSkills = toStringArray(employee.skills).map((skill) => skill.toLowerCase());
      const overlap = employeeSkills.filter((skill) => candidateSkills.includes(skill));
      const score = candidateSkills.length
        ? Math.min(98, Math.round((overlap.length / candidateSkills.length) * 100) + 40)
        : 72;
      return {
        ...employee,
        matchScore: score,
        tags: overlap.slice(0, 4),
      };
    });
  }, [employeeMatches, candidateSkills]);

  const handleRequest = async (employee: EmployeeMatch) => {
    if (!user) {
      setError("Please sign in to send a referral request.");
      return;
    }

    setSending(true);
    setError("");

    try {
      const referralDoc = await addDoc(collection(db, "referrals"), {
        candidateId: user.uid,
        employerId: employee.id,
        participantIds: [user.uid, employee.id],
        candidateName: candidateProfile?.fullName ?? user.displayName ?? "",
        employerName: employee.fullName ?? "",
        company: targetCompany || employee.company || "",
        role: targetRole || employee.headline || "",
        message,
        anonymous,
        status: "requested",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        statusHistory: [
          {
            status: "requested",
            at: Timestamp.now(),
          },
        ],
      });

      await addDoc(collection(db, "notifications"), {
        userId: employee.id,
        title: "New referral request",
        body: `${candidateProfile?.fullName ?? "A candidate"} requested a referral for ${
          targetRole || employee.headline || "a role"
        }`,
        referralId: referralDoc.id,
        createdAt: serverTimestamp(),
        read: false,
      });

      setSelectedEmployeeId(null);
      setMessage("");
      setTargetRole("");
      setTargetCompany("");
      setAnonymous(true);
    } catch (err) {
      setError("Unable to send request. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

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
        {scoredMatches.length === 0 ? (
          <div className="glass rounded-3xl p-6 text-sm text-muted">
            No employee matches yet. Encourage employees to create profiles.
          </div>
        ) : null}
        {scoredMatches.map((match) => (
          <div key={match.id} className="glass rounded-3xl p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-lg font-semibold text-foreground">
                  {match.company ?? "Company"} · {match.headline ?? "Role"}
                </p>
                <p className="text-sm text-muted">
                  {match.fullName ?? "Employee"} · {match.role ?? "Referrer"}
                </p>
              </div>
              <span className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
                {match.matchScore}%
              </span>
            </div>
            <p className="mt-3 text-sm text-muted">{match.location ?? "Remote"}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
              {(match.tags.length > 0 ? match.tags : match.skills ?? []).map((tag) => (
                <span key={tag} className="rounded-full bg-black/5 px-2 py-1">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                className="rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background"
                onClick={() => setSelectedEmployeeId(match.id)}
              >
                Request referral
              </button>
              <button className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold">
                View profile
              </button>
            </div>
            {selectedEmployeeId === match.id ? (
              <div className="mt-6 space-y-3 rounded-2xl border border-black/5 bg-white/80 p-4 text-sm text-muted">
                <input
                  className="w-full rounded-2xl border border-black/10 bg-white/80 px-3 py-2"
                  placeholder="Target role"
                  value={targetRole}
                  onChange={(event) => setTargetRole(event.target.value)}
                />
                <input
                  className="w-full rounded-2xl border border-black/10 bg-white/80 px-3 py-2"
                  placeholder="Target company"
                  value={targetCompany}
                  onChange={(event) => setTargetCompany(event.target.value)}
                />
                <textarea
                  className="w-full rounded-2xl border border-black/10 bg-white/80 px-3 py-2"
                  placeholder="Message for the referrer"
                  rows={3}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                />
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-muted">
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(event) => setAnonymous(event.target.checked)}
                  />
                  Anonymous
                </label>
                {error ? <p className="text-xs text-red-500">{error}</p> : null}
                <div className="flex flex-wrap gap-3">
                  <button
                    className="rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background"
                    disabled={sending}
                    onClick={() => handleRequest(match)}
                  >
                    {sending ? "Sending..." : "Send request"}
                  </button>
                  <button
                    className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold"
                    onClick={() => setSelectedEmployeeId(null)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ))}
      </section>
    </div>
  );
}

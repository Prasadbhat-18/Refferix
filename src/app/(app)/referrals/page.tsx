"use client";

import { useEffect, useMemo, useState } from "react";
import {
  arrayUnion,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  addDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";

type ReferralItem = {
  id: string;
  candidateId?: string;
  employerId?: string;
  candidateName?: string;
  employerName?: string;
  company?: string;
  role?: string;
  status?: string;
  message?: string;
  anonymous?: boolean;
  updatedAt?: string;
};

type JobRequest = {
  id: string;
  candidateId?: string;
  candidateName?: string;
  role?: string;
  company?: string;
  skills?: string[];
  message?: string;
  status?: string;
  createdAt?: { seconds?: number };
};

type UserProfile = {
  role?: "candidate" | "employee";
  skills?: string[];
};

export default function ReferralsPage() {
  const { user } = useAuth();
  const [referrals, setReferrals] = useState<ReferralItem[]>([]);
  const [role, setRole] = useState<UserProfile["role"]>("candidate");
  const [userSkills, setUserSkills] = useState<string[]>([]);
  const [jobRequests, setJobRequests] = useState<JobRequest[]>([]);
  const [jobRole, setJobRole] = useState("");
  const [jobCompany, setJobCompany] = useState("");
  const [jobSkills, setJobSkills] = useState("");
  const [jobMessage, setJobMessage] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setReferrals([]);
      return;
    }

    const userUnsub = onSnapshot(
      doc(db, "users", user.uid),
      (snap) => {
        const data = (snap.data() as UserProfile) ?? {};
        if (data.role) {
          setRole(data.role);
        } else if (typeof window !== "undefined") {
          const hint = window.localStorage.getItem("referrixRoleHint") as UserProfile["role"];
          setRole(hint ?? "candidate");
        } else {
          setRole("candidate");
        }
        setUserSkills(data.skills ?? []);
      },
      () => {
        setError("Unable to load profile. Check Firestore rules.");
      }
    );

    const referralQuery = query(
      collection(db, "referrals"),
      where("participantIds", "array-contains", user.uid)
    );

    const jobRequestQuery = query(
      collection(db, "jobRequests"),
      role === "employee"
        ? where("status", "==", "open")
        : where("candidateId", "==", user.uid)
    );

    const refUnsub = onSnapshot(
      referralQuery,
      (snapshot) => {
        setReferrals(
          snapshot.docs.map((docItem) => ({
            ...(docItem.data() as ReferralItem),
            id: docItem.id,
          }))
        );
      },
      () => {
        setError("Unable to load referrals. Check Firestore rules.");
      }
    );

    const jobUnsub = onSnapshot(
      jobRequestQuery,
      (snapshot) => {
        setJobRequests(
          snapshot.docs.map((docItem) => ({
            ...(docItem.data() as JobRequest),
            id: docItem.id,
          }))
        );
      },
      () => {
        setError("Unable to load job requests. Check Firestore rules.");
      }
    );

    return () => {
      userUnsub();
      refUnsub();
      jobUnsub();
    };
  }, [user, role]);

  const emptyState = useMemo(() => referrals.length === 0, [referrals.length]);

  const filteredJobRequests = useMemo(() => {
    if (role !== "employee") {
      return jobRequests;
    }
    const normalized = userSkills.map((skill) => skill.toLowerCase());
    if (!normalized.length) {
      return jobRequests;
    }
    return jobRequests
      .map((request) => {
        const overlap = (request.skills ?? []).filter((skill) =>
          normalized.includes(skill.toLowerCase())
        );
        return { ...request, overlapCount: overlap.length };
      })
      .sort((a, b) => (b.overlapCount ?? 0) - (a.overlapCount ?? 0));
  }, [jobRequests, role, userSkills]);

  const updateStatus = async (referral: ReferralItem, nextStatus: string) => {
    if (!referral.id) {
      return;
    }

    setError("");
    try {
      await updateDoc(doc(db, "referrals", referral.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
        statusHistory: arrayUnion({ status: nextStatus, at: Timestamp.now() }),
      });

      const notifyUserId = role === "employee" ? referral.candidateId : referral.employerId;
      if (notifyUserId) {
        await addDoc(collection(db, "notifications"), {
          userId: notifyUserId,
          title: "Referral update",
          body: `Your referral is now ${nextStatus.replace("_", " ")}.`,
          referralId: referral.id,
          createdAt: serverTimestamp(),
          read: false,
        });
      }
    } catch (err) {
      setError("Unable to update referral status.");
    }
  };

  const createJobRequest = async () => {
    if (!user) {
      setError("Please sign in to create a request.");
      return;
    }

    setCreating(true);
    setError("");
    try {
      await addDoc(collection(db, "jobRequests"), {
        candidateId: user.uid,
        candidateName: user.displayName ?? "",
        role: jobRole,
        company: jobCompany,
        skills: jobSkills.split(",").map((item) => item.trim()).filter(Boolean),
        message: jobMessage,
        status: "open",
        createdAt: serverTimestamp(),
      });

      setJobRole("");
      setJobCompany("");
      setJobSkills("");
      setJobMessage("");
    } catch (err) {
      setError("Unable to create job request.");
    } finally {
      setCreating(false);
    }
  };

  const acceptJobRequest = async (request: JobRequest) => {
    if (!user || !request.candidateId) {
      return;
    }

    setError("");
    try {
      const referralDoc = await addDoc(collection(db, "referrals"), {
        candidateId: request.candidateId,
        employerId: user.uid,
        participantIds: [request.candidateId, user.uid],
        candidateName: request.candidateName ?? "",
        employerName: user.displayName ?? "",
        company: request.company ?? "",
        role: request.role ?? "",
        message: request.message ?? "",
        anonymous: false,
        status: "accepted",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        statusHistory: [
          { status: "accepted", at: Timestamp.now() },
        ],
      });

      await updateDoc(doc(db, "jobRequests", request.id), {
        status: "accepted",
        acceptedBy: user.uid,
        referralId: referralDoc.id,
      });

      await addDoc(collection(db, "notifications"), {
        userId: request.candidateId,
        title: "Job request accepted",
        body: "An employer accepted your job request.",
        referralId: referralDoc.id,
        createdAt: serverTimestamp(),
        read: false,
      });
    } catch (err) {
      setError("Unable to accept job request.");
    }
  };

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
        {role === "candidate" ? (
          <div className="glass rounded-3xl p-6">
            <h2 className="text-xl font-semibold">Create a job request</h2>
            <div className="mt-4 grid gap-3 text-sm text-muted">
              <input
                className="rounded-2xl border border-black/10 bg-white/80 px-3 py-2"
                placeholder="Target role"
                value={jobRole}
                onChange={(event) => setJobRole(event.target.value)}
              />
              <input
                className="rounded-2xl border border-black/10 bg-white/80 px-3 py-2"
                placeholder="Target company"
                value={jobCompany}
                onChange={(event) => setJobCompany(event.target.value)}
              />
              <input
                className="rounded-2xl border border-black/10 bg-white/80 px-3 py-2"
                placeholder="Skills (comma separated)"
                value={jobSkills}
                onChange={(event) => setJobSkills(event.target.value)}
              />
              <textarea
                className="rounded-2xl border border-black/10 bg-white/80 px-3 py-2"
                placeholder="Short message to referrers"
                rows={3}
                value={jobMessage}
                onChange={(event) => setJobMessage(event.target.value)}
              />
            </div>
            <button
              className="mt-4 rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background"
              onClick={createJobRequest}
              disabled={creating}
            >
              {creating ? "Submitting..." : "Submit request"}
            </button>
          </div>
        ) : null}

        {role === "employee" ? (
          <div className="glass rounded-3xl p-6">
            <h2 className="text-xl font-semibold">Open job requests</h2>
            <div className="mt-4 space-y-3">
              {jobRequests.length === 0 ? (
                <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3 text-sm text-muted">
                  No open requests yet.
                </div>
              ) : (
                filteredJobRequests.map((request) => (
                  <div
                    key={request.id}
                    className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3"
                  >
                    <p className="font-semibold text-foreground">
                      {request.role ?? "Role"} · {request.company ?? "Company"}
                    </p>
                    <p className="text-xs text-muted">
                      {request.candidateName ?? "Candidate"}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted">
                      {(request.skills ?? []).map((skill) => (
                        <span key={skill} className="rounded-full bg-black/5 px-2 py-1">
                          {skill}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2 text-sm text-muted">{request.message ?? ""}</p>
                    <button
                      className="mt-3 rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background"
                      onClick={() => acceptJobRequest(request)}
                    >
                      Accept request
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}

        {error ? <p className="text-sm text-red-500">{error}</p> : null}
        {emptyState ? (
          <div className="glass rounded-3xl p-6 text-sm text-muted">
            No referral requests yet.
          </div>
        ) : null}
        {referrals.map((request) => (
          <div key={request.id} className="glass rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-lg font-semibold text-foreground">
                  {(request.anonymous && role === "employee")
                    ? "Anonymous candidate"
                    : request.candidateName ?? "Candidate"} · {request.role ?? "Role"}
                </p>
                <p className="text-sm text-muted">
                  {request.company ?? "Company"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {request.status ? (
                  <span className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
                    {request.status.replace("_", " ")}
                  </span>
                ) : null}
                {request.anonymous && (
                  <span className="rounded-full bg-black/5 px-3 py-1 text-xs font-semibold text-muted">
                    Anonymous
                  </span>
                )}
              </div>
            </div>
            <p className="mt-4 text-sm text-muted">{request.message ?? ""}</p>
            {role === "employee" ? (
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  className="rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background"
                  onClick={() => updateStatus(request, "accepted")}
                >
                  Accept
                </button>
                <button
                  className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold"
                  onClick={() => updateStatus(request, "info_requested")}
                >
                  Request info
                </button>
                <button
                  className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold text-muted"
                  onClick={() => updateStatus(request, "rejected")}
                >
                  Decline
                </button>
              </div>
            ) : (
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold"
                  onClick={() => updateStatus(request, "withdrawn")}
                >
                  Withdraw
                </button>
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
  addDoc,
  doc,
  updateDoc,
  serverTimestamp,
  getDoc,
} from "firebase/firestore";
import { signOut as firebaseSignOut } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";

type ReferralItem = {
  id: string;
  company?: string;
  role?: string;
  status?: string;
  requestedAt?: string;
  message?: string;
  candidateName?: string;
  employerName?: string;
  updatedAt?: string;
};

type NotificationItem = {
  id: string;
  title?: string;
  body?: string;
  createdAt?: string;
};

type LeaderboardEntry = {
  id: string;
  name: string;
  count: number;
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

type JobOffer = {
  id: string;
  employerId?: string;
  employerName?: string;
  role?: string;
  company?: string;
  salary?: string;
  description?: string;
  skills?: string[];
  status?: string;
  createdAt?: { seconds?: number };
};

type UserProfile = {
  role?: "candidate" | "employee";
  skills?: string[];
  fullName?: string;
  headline?: string;
  email?: string;
  phone?: string;
  bio?: string;
  resumeUrl?: string;
};

const parseSalaryUpperBound = (salary?: string) => {
  if (!salary) return 0;
  const text = String(salary).toLowerCase().replace(/\s/g, "");
  const numbers = text.match(/\d+(?:\.\d+)?/g) ?? [];
  const values = numbers.map((n) => Number(n)).filter((n) => Number.isFinite(n));
  if (!values.length) return 0;
  const hasK = text.includes("k");
  const multiplier = hasK ? 1000 : 1;
  return Math.max(...values.map((n) => n * multiplier));
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [referrals, setReferrals] = useState<ReferralItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [role, setRole] = useState<UserProfile["role"]>("candidate");
  const [jobRequests, setJobRequests] = useState<JobRequest[]>([]);
  const [jobOffers, setJobOffers] = useState<JobOffer[]>([]);
  const [userSkills, setUserSkills] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [acceptingId, setAcceptingId] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  
  // Candidate's own requests state
  const [showCreateRequest, setShowCreateRequest] = useState(false);
  const [jobRole, setJobRole] = useState("");
  const [jobCompany, setJobCompany] = useState("");
  const [jobSkills, setJobSkills] = useState("");
  const [jobMessage, setJobMessage] = useState("");
  const [creatingRequest, setCreatingRequest] = useState(false);

  // Employer's job offer creation state
  const [showCreateOffer, setShowCreateOffer] = useState(false);
  const [offerRole, setOfferRole] = useState("");
  const [offerCompany, setOfferCompany] = useState("");
  const [offerSalary, setOfferSalary] = useState("");
  const [offerDescription, setOfferDescription] = useState("");
  const [offerSkills, setOfferSkills] = useState("");
  const [creatingOffer, setCreatingOffer] = useState(false);

  // Candidate profile modal state
  const [selectedCandidate, setSelectedCandidate] = useState<JobRequest | null>(null);
  const [candidateProfile, setCandidateProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  // Candidate job-offer filtering + AI ranking
  const [offerMinSalary, setOfferMinSalary] = useState("");
  const [offerSkillMatchOnly, setOfferSkillMatchOnly] = useState(true);
  const [aiOfferOrder, setAiOfferOrder] = useState<string[] | null>(null);
  const [matchingOffers, setMatchingOffers] = useState(false);

  useEffect(() => {
    if (!user) {
      setReferrals([]);
      setNotifications([]);
      setJobRequests([]);
      setJobOffers([]);
      return;
    }

    const userUnsub = onSnapshot(
      doc(db, "users", user.uid),
      (snap) => {
        const data = (snap.data() as UserProfile) ?? {};
        if (data.role) {
          setRole(data.role);
          if (typeof window !== "undefined") {
            window.localStorage.setItem("referrixRoleHint", data.role);
          }
        } else if (typeof window !== "undefined") {
          const hint = window.localStorage.getItem("referrixRoleHint") as UserProfile["role"];
          setRole(hint ?? "candidate");
        } else {
          setRole("candidate");
        }
        const rawSkills: unknown = (data as any).skills;
        const safeSkills = Array.isArray(rawSkills)
          ? rawSkills.filter((s): s is string => typeof s === "string")
          : [];
        setUserSkills(safeSkills);
      },
      () => {
        setError("Unable to load profile.");
      }
    );

    const referralQuery = query(
      collection(db, "referrals"),
      where("participantIds", "array-contains", user.uid),
      limit(20)
    );

    const notificationQuery = query(
      collection(db, "notifications"),
      where("userId", "==", user.uid),
      limit(20)
    );

    const jobRequestQuery = query(
      collection(db, "jobRequests"),
      limit(50)
    );

    const jobOfferQuery = query(
      collection(db, "jobOffers"),
      where("status", "==", "open"),
      limit(20)
    );

    const unsubscribeReferrals = onSnapshot(
      referralQuery,
      (snapshot) => {
        const items = snapshot.docs.map((docItem) => ({
          ...(docItem.data() as ReferralItem),
          id: docItem.id,
        }));
        items.sort((a, b) => {
          const aTime = (a.updatedAt as any)?.seconds ?? 0;
          const bTime = (b.updatedAt as any)?.seconds ?? 0;
          return bTime - aTime;
        });
        setReferrals(items);
        const counts = new Map<string, LeaderboardEntry>();
        items.forEach((item) => {
          if (!item.employerName) {
            return;
          }
          const key = item.employerName;
          const existing = counts.get(key);
          const next = existing
            ? { ...existing, count: existing.count + 1 }
            : { id: key, name: key, count: 1 };
          counts.set(key, next);
        });
        setLeaderboard(Array.from(counts.values()).sort((a, b) => b.count - a.count).slice(0, 3));
      },
      () => {
        setError("Unable to load referrals.");
      }
    );

    const unsubscribeNotifications = onSnapshot(
      notificationQuery,
      (snapshot) => {
        const items = snapshot.docs.map((docItem) => ({
          ...(docItem.data() as NotificationItem),
          id: docItem.id,
        }));
        items.sort((a, b) => {
          const aTime = (a.createdAt as any)?.seconds ?? 0;
          const bTime = (b.createdAt as any)?.seconds ?? 0;
          return bTime - aTime;
        });
        setNotifications(items.slice(0, 5));
      },
      () => {
        setError("Unable to load notifications.");
      }
    );

    const unsubscribeJobRequests = onSnapshot(
      jobRequestQuery,
      (snapshot) => {
        const items = snapshot.docs.map((docItem) => ({
          ...(docItem.data() as JobRequest),
          id: docItem.id,
        }));
        setJobRequests(items);
      },
      () => {
        setError("Unable to load job requests.");
      }
    );

    const unsubscribeJobOffers = onSnapshot(
      jobOfferQuery,
      (snapshot) => {
        const items = snapshot.docs.map((docItem) => ({
          ...(docItem.data() as JobOffer),
          id: docItem.id,
        }));
        setJobOffers(items);
      },
      (err) => {
        console.error("Job offers listener error:", err);
      }
    );

    return () => {
      userUnsub();
      unsubscribeReferrals();
      unsubscribeNotifications();
      unsubscribeJobRequests();
      unsubscribeJobOffers();
    };
  }, [user]);

  const emptyReferrals = useMemo(() => !loading && user && referrals.length === 0, [
    loading,
    user,
    referrals.length,
  ]);

  const stats = useMemo(() => {
    const total = referrals.length;
    const accepted = referrals.filter((item) => item.status === "accepted").length;
    const interviews = referrals.filter((item) => item.status === "interview").length;
    const hired = referrals.filter((item) => item.status === "hired").length;
    return [
      { label: "Requests", value: total },
      { label: "Accepted", value: accepted },
      { label: "Interviews", value: interviews },
      { label: "Hires", value: hired },
    ];
  }, [referrals]);

  const filteredJobRequests = useMemo(() => {
    if (role === "employee") {
      // Employers see open requests from others
      const normalized = userSkills.map((skill) => skill.toLowerCase());
      return jobRequests
        .filter((r) => r.status === "open" && r.candidateId !== user?.uid)
        .map((request) => {
          const overlap = (request.skills ?? []).filter((skill) =>
            normalized.includes(skill.toLowerCase())
          );
          return { ...request, overlapCount: overlap.length };
        })
        .sort((a, b) => (b.overlapCount ?? 0) - (a.overlapCount ?? 0));
    } else {
      // Candidates see their own open requests only
      return jobRequests.filter((r) => r.candidateId === user?.uid && r.status === "open");
    }
  }, [jobRequests, role, userSkills, user?.uid]);

  const acceptJobRequest = async (request: JobRequest) => {
    if (!user || !request.candidateId) {
      return;
    }

    setAcceptingId(request.id);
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
      });

      await updateDoc(doc(db, "jobRequests", request.id), {
        status: "accepted",
        acceptedBy: user.uid,
        referralId: referralDoc.id,
      });

      await addDoc(collection(db, "notifications"), {
        userId: request.candidateId,
        title: "Job request accepted!",
        body: `${user.displayName || "An employer"} accepted your job request for ${request.role}!`,
        referralId: referralDoc.id,
        createdAt: serverTimestamp(),
        read: false,
      });

      setError("");
    } catch (err: any) {
      console.error("Accept error:", err);
      setError(err?.message || "Unable to accept job request.");
    } finally {
      setAcceptingId("");
    }
  };

  const rejectJobRequest = async (request: JobRequest) => {
    if (!request.id) {
      return;
    }

    setAcceptingId(request.id);
    try {
      await updateDoc(doc(db, "jobRequests", request.id), {
        status: "rejected",
      });

      setError("");
    } catch (err: any) {
      console.error("Reject error:", err);
      setError(err?.message || "Unable to reject job request.");
    } finally {
      setAcceptingId("");
    }
  };

  const viewCandidateProfile = async (request: JobRequest) => {
    if (!request.candidateId) return;
    
    setSelectedCandidate(request);
    setLoadingProfile(true);
    try {
      const docSnap = await getDoc(doc(db, "users", request.candidateId));
      if (docSnap.exists()) {
        setCandidateProfile(docSnap.data() as UserProfile);
      }
    } catch (err) {
      console.error("Failed to load candidate profile:", err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const matchJobOffersWithAI = async () => {
    const minSalaryValue = Number(String(offerMinSalary).replace(/[^0-9.]/g, "")) || 0;
    setMatchingOffers(true);
    try {
      const safeSkills = Array.isArray(userSkills)
        ? userSkills.filter((s): s is string => typeof s === "string")
        : [];
      const response = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "jobOffers",
          skills: safeSkills,
          minSalary: minSalaryValue,
          offers: jobOffers,
        }),
      });
      const data = await response.json();
      if (Array.isArray(data?.rankedOfferIds)) {
        setAiOfferOrder(data.rankedOfferIds as string[]);
      } else {
        setAiOfferOrder(null);
      }
    } catch (err) {
      console.error("AI offer matching failed:", err);
      setAiOfferOrder(null);
    } finally {
      setMatchingOffers(false);
    }
  };

  const filteredJobOffersForCandidate = useMemo(() => {
    if (role !== "candidate") return [] as JobOffer[];

    const minSalaryValue = Number(String(offerMinSalary).replace(/[^0-9.]/g, "")) || 0;
    const normalizedSkills = (Array.isArray(userSkills) ? userSkills : [])
      .filter((s): s is string => typeof s === "string")
      .map((s) => s.toLowerCase());

    let offers = jobOffers.slice();

    if (offerSkillMatchOnly && normalizedSkills.length) {
      offers = offers.filter((offer) =>
        (offer.skills ?? []).some((s) => normalizedSkills.includes(String(s).toLowerCase()))
      );
    }

    if (minSalaryValue) {
      offers = offers.filter((offer) => parseSalaryUpperBound(offer.salary) >= minSalaryValue);
    }

    if (aiOfferOrder?.length) {
      const order = new Map(aiOfferOrder.map((id, idx) => [id, idx]));
      offers.sort((a, b) => (order.get(a.id) ?? 999999) - (order.get(b.id) ?? 999999));
      return offers;
    }

    // Default (non-AI) ordering: most skill overlap first, then salary.
    offers.sort((a, b) => {
      const aOverlap = (a.skills ?? []).filter((s) => normalizedSkills.includes(String(s).toLowerCase())).length;
      const bOverlap = (b.skills ?? []).filter((s) => normalizedSkills.includes(String(s).toLowerCase())).length;
      if (bOverlap !== aOverlap) return bOverlap - aOverlap;
      return parseSalaryUpperBound(b.salary) - parseSalaryUpperBound(a.salary);
    });

    return offers;
  }, [aiOfferOrder, jobOffers, offerMinSalary, offerSkillMatchOnly, role, userSkills]);

  const createJobRequest = async () => {
    if (!user) {
      setError("Please sign in to create a request.");
      return;
    }

    if (!jobRole || !jobCompany) {
      setError("Please fill in role and company.");
      return;
    }

    setCreatingRequest(true);
    setError("");
    try {
      await addDoc(collection(db, "jobRequests"), {
        candidateId: user.uid,
        candidateName: user.displayName ?? "Candidate",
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
      setShowCreateRequest(false);
    } catch (err) {
      setError("Unable to create job request.");
    } finally {
      setCreatingRequest(false);
    }
  };

  const createJobOffer = async () => {
    if (!user) {
      setError("Please sign in to create an offer.");
      return;
    }

    if (!offerRole || !offerCompany) {
      setError("Please fill in job title and company.");
      return;
    }

    setCreatingOffer(true);
    setError("");
    try {
      await addDoc(collection(db, "jobOffers"), {
        employerId: user.uid,
        employerName: user.displayName ?? "Employer",
        role: offerRole,
        company: offerCompany,
        salary: offerSalary,
        description: offerDescription,
        skills: offerSkills.split(",").map((item) => item.trim()).filter(Boolean),
        status: "open",
        createdAt: serverTimestamp(),
      });

      setOfferRole("");
      setOfferCompany("");
      setOfferSalary("");
      setOfferDescription("");
      setOfferSkills("");
      setShowCreateOffer(false);
    } catch (err) {
      setError("Unable to create job offer.");
    } finally {
      setCreatingOffer(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await firebaseSignOut(auth);
      router.push("/login/job-seeker");
    } catch (err) {
      setError("Unable to sign out.");
      setLoggingOut(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Bar with User Info & Logout */}
      <div className="flex items-center justify-between rounded-full bg-white/50 px-6 py-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-black/20" />
          <div>
            <p className="text-sm font-semibold text-foreground">{user?.displayName ?? "User"}</p>
            <p className="text-xs text-muted">{role === "employee" ? "Employer" : "Candidate"}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold disabled:opacity-50"
        >
          {loggingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>

      {error ? <p className="text-sm text-red-500">{error}</p> : null}
      
      {/* Hero Section */}
      <section className="glass rounded-3xl p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">
              {role === "employee" ? "Employer" : "Candidate"} hub
            </p>
            <h1 className="mt-3 text-3xl font-display">
              {role === "employee"
                ? "Discover talent and build your referral network"
                : "Find your next opportunity through trusted referrals"}
            </h1>
            <p className="mt-3 max-w-xl text-sm text-muted">
              {role === "employee"
                ? "Review job requests, post opportunities, and accept qualified candidates."
                : "Connect with employers, track your requests, and manage your referrals."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {role === "candidate" && (
              <>
                <button
                  onClick={() => setShowCreateRequest(!showCreateRequest)}
                  className="rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background"
                >
                  {showCreateRequest ? "Cancel" : "Post Request"}
                </button>
                <Link
                  href="/profile"
                  className="rounded-full border border-black/10 px-5 py-2 text-sm font-semibold"
                >
                  Edit Profile
                </Link>
              </>
            )}
            {role === "employee" && (
              <>
                <button
                  onClick={() => setShowCreateOffer(!showCreateOffer)}
                  className="rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background"
                >
                  {showCreateOffer ? "Cancel" : "Post Job Offer"}
                </button>
                <Link
                  href="/profile"
                  className="rounded-full border border-black/10 px-5 py-2 text-sm font-semibold"
                >
                  Edit Profile
                </Link>
              </>
            )}
          </div>
        </div>

        {role === "candidate" && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-black/5 bg-white/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
                  {stat.label}
                </p>
                <p className="mt-2 text-2xl font-semibold text-foreground">{stat.value}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Candidate: Create Job Request Form */}
      {role === "candidate" && showCreateRequest && (
        <section className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold">Post a job request</h2>
          <p className="mt-1 text-sm text-muted">Tell employers what you're looking for</p>
          <div className="mt-4 grid gap-3">
            <input
              className="rounded-2xl border border-black/10 bg-white/80 px-3 py-2 text-sm"
              placeholder="Target role (e.g. Senior Engineer)"
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
            />
            <input
              className="rounded-2xl border border-black/10 bg-white/80 px-3 py-2 text-sm"
              placeholder="Target company"
              value={jobCompany}
              onChange={(e) => setJobCompany(e.target.value)}
            />
            <input
              className="rounded-2xl border border-black/10 bg-white/80 px-3 py-2 text-sm"
              placeholder="Key skills (comma separated)"
              value={jobSkills}
              onChange={(e) => setJobSkills(e.target.value)}
            />
            <textarea
              className="rounded-2xl border border-black/10 bg-white/80 px-3 py-2 text-sm"
              placeholder="Tell employers about yourself"
              rows={3}
              value={jobMessage}
              onChange={(e) => setJobMessage(e.target.value)}
            />
          </div>
          <button
            onClick={createJobRequest}
            disabled={creatingRequest || !jobRole || !jobCompany}
            className="mt-4 rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background disabled:opacity-50"
          >
            {creatingRequest ? "Posting..." : "Post Request"}
          </button>
        </section>
      )}

      {/* Employer: Create Job Offer Form */}
      {role === "employee" && showCreateOffer && (
        <section className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold">Post a job offer</h2>
          <p className="mt-1 text-sm text-muted">Share an opportunity with candidates</p>
          <div className="mt-4 grid gap-3">
            <input
              className="rounded-2xl border border-black/10 bg-white/80 px-3 py-2 text-sm"
              placeholder="Job title"
              value={offerRole}
              onChange={(e) => setOfferRole(e.target.value)}
            />
            <input
              className="rounded-2xl border border-black/10 bg-white/80 px-3 py-2 text-sm"
              placeholder="Company name"
              value={offerCompany}
              onChange={(e) => setOfferCompany(e.target.value)}
            />
            <input
              className="rounded-2xl border border-black/10 bg-white/80 px-3 py-2 text-sm"
              placeholder="Salary range (e.g. $100k - $150k)"
              value={offerSalary}
              onChange={(e) => setOfferSalary(e.target.value)}
            />
            <input
              className="rounded-2xl border border-black/10 bg-white/80 px-3 py-2 text-sm"
              placeholder="Required skills (comma separated)"
              value={offerSkills}
              onChange={(e) => setOfferSkills(e.target.value)}
            />
            <textarea
              className="rounded-2xl border border-black/10 bg-white/80 px-3 py-2 text-sm"
              placeholder="Job description and details"
              rows={3}
              value={offerDescription}
              onChange={(e) => setOfferDescription(e.target.value)}
            />
          </div>
          <button
            onClick={createJobOffer}
            disabled={creatingOffer || !offerRole || !offerCompany}
            className="mt-4 rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background disabled:opacity-50"
          >
            {creatingOffer ? "Posting..." : "Post Offer"}
          </button>
        </section>
      )}

      {/* Candidate: View Job Offers */}
      {role === "candidate" && (
        <section className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold">Job opportunities</h2>
          <p className="mt-1 text-sm text-muted">Offers posted by employers</p>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[220px]">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
                Minimum salary
              </label>
              <input
                value={offerMinSalary}
                onChange={(e) => setOfferMinSalary(e.target.value)}
                placeholder="e.g. 120000 or 120k"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm">
              <input
                type="checkbox"
                checked={offerSkillMatchOnly}
                onChange={(e) => setOfferSkillMatchOnly(e.target.checked)}
              />
              Skill match only
            </label>
            <button
              type="button"
              onClick={matchJobOffersWithAI}
              disabled={matchingOffers || jobOffers.length === 0}
              className="rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background disabled:opacity-50"
            >
              {matchingOffers ? "Matching..." : "AI match"}
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {filteredJobOffersForCandidate.length === 0 ? (
              <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3 text-sm text-muted">
                No job offers available yet.
              </div>
            ) : (
              filteredJobOffersForCandidate.map((offer) => (
                <div
                  key={offer.id}
                  className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">{offer.role ?? "Role"}</p>
                      <p className="text-xs text-muted">
                        {offer.company ?? "Company"} · By {offer.employerName ?? "Employer"}
                      </p>
                      {offer.salary && (
                        <p className="mt-1 text-sm font-semibold text-foreground">{offer.salary}</p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted">
                        {(offer.skills ?? []).map((skill) => (
                          <span key={skill} className="rounded-full bg-black/5 px-2 py-1">
                            {skill}
                          </span>
                        ))}
                      </div>
                      {offer.description && (
                        <p className="mt-2 text-sm text-muted">{offer.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Employer: Pending Job Requests from Candidates */}
      {role === "employee" && filteredJobRequests.length > 0 && (
        <section className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold">Candidate requests</h2>
          <p className="mt-1 text-sm text-muted">Candidates looking for referrals or roles</p>
          <div className="mt-4 space-y-3">
            {filteredJobRequests.map((request) => (
              <div
                key={request.id}
                className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">
                      {request.role ?? "Role"} · {request.company ?? "Company"}
                    </p>
                    <p className="text-xs text-muted">{request.candidateName ?? "Candidate"}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted">
                      {(request.skills ?? []).map((skill) => (
                        <span key={skill} className="rounded-full bg-black/5 px-2 py-1">
                          {skill}
                        </span>
                      ))}
                    </div>
                    {request.message && (
                      <p className="mt-2 text-sm text-muted">{request.message}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      className="rounded-full border border-black/10 bg-white/80 px-4 py-2 text-xs font-semibold text-foreground hover:bg-blue-50 disabled:opacity-50"
                      onClick={() => viewCandidateProfile(request)}
                      disabled={acceptingId === request.id}
                    >
                      View Profile
                    </button>
                    <button
                      className="rounded-full border border-black/10 bg-white/80 px-4 py-2 text-xs font-semibold text-foreground hover:bg-red-50 disabled:opacity-50"
                      onClick={() => rejectJobRequest(request)}
                      disabled={
                        acceptingId === request.id || request.status !== "open"
                      }
                    >
                      Reject
                    </button>
                    <button
                      className="rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background disabled:opacity-50"
                      onClick={() => acceptJobRequest(request)}
                      disabled={
                        acceptingId === request.id || request.status !== "open"
                      }
                    >
                      {acceptingId === request.id
                        ? "Accepting..."
                        : request.status === "open"
                        ? "Accept"
                        : "Accepted"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Candidate: My Job Requests */}
      {role === "candidate" && (
        <section className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold">My job requests</h2>
          <p className="mt-1 text-sm text-muted">Track requests you've posted</p>
          <div className="mt-4 space-y-3">
            {filteredJobRequests.length === 0 ? (
              <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3 text-sm text-muted">
                No requests posted yet. Click "Post Request" to get started.
              </div>
            ) : (
              filteredJobRequests.map((request) => (
                <div
                  key={request.id}
                  className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">
                        {request.role ?? "Role"} · {request.company ?? "Company"}
                      </p>
                      <p className="text-xs text-muted">
                        {request.message?.substring(0, 60) ?? ""}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted">
                        {(request.skills ?? []).map((skill) => (
                          <span key={skill} className="rounded-full bg-black/5 px-2 py-1">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        request.status === "open"
                          ? "bg-blue-100 text-blue-700"
                          : request.status === "accepted"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {request.status === "open"
                        ? "Open"
                        : request.status === "accepted"
                        ? "Accepted"
                        : request.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Referrals & Activity */}
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="glass rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {role === "employee" ? "Active referrals" : "Your referrals"}
            </h2>
            <Link href="/referrals" className="text-sm font-semibold text-muted">
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {loading ? (
              <div className="rounded-2xl border border-black/5 bg-white/80 p-4 text-sm text-muted">
                Loading...
              </div>
            ) : emptyReferrals ? (
              <div className="rounded-2xl border border-black/5 bg-white/80 p-4 text-sm text-muted">
                {role === "employee"
                  ? "No referral activity yet. Accept job requests to get started."
                  : "No referral activity yet. Post requests or explore matches."}
              </div>
            ) : (
              referrals.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-black/5 bg-white/80 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-foreground">
                        {role === "employee" ? req.candidateName : req.employerName} · {req.role}
                      </p>
                      <p className="text-sm text-muted">{req.company}</p>
                    </div>
                    {req.status ? (
                      <span className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
                        {req.status.replace("_", " ")}
                      </span>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold">Notifications</h2>
          <p className="mt-1 text-sm text-muted">Recent activity updates</p>
          <div className="mt-4 space-y-3">
            {loading ? (
              <div className="rounded-2xl border border-black/5 bg-white/80 p-4 text-sm text-muted">
                Loading...
              </div>
            ) : notifications.length === 0 ? (
              <div className="rounded-2xl border border-black/5 bg-white/80 p-4 text-sm text-muted">
                No notifications yet
              </div>
            ) : (
              notifications.map((note) => (
                <div
                  key={note.id}
                  className="rounded-2xl border border-black/5 bg-white/80 p-4"
                >
                  <p className="font-semibold text-foreground">{note.title}</p>
                  {note.body && <p className="text-xs text-muted">{note.body}</p>}
                </div>
              ))
            )}
          </div>

          <div className="mt-6 border-t border-black/5 pt-4">
            <h3 className="text-sm font-semibold text-muted">
              {role === "employee" ? "Connected candidates" : "Active referrers"}
            </h3>
            <div className="mt-3 space-y-3">
              {leaderboard.length === 0 ? (
                <div className="text-xs text-muted">
                  {role === "employee" ? "No connections yet" : "No referral activity"}
                </div>
              ) : (
                leaderboard.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between rounded-2xl border border-black/5 bg-white/80 p-3"
                  >
                    <p className="font-semibold text-foreground">{entry.name}</p>
                    <p className="text-sm font-semibold text-foreground">{entry.count}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Candidate Profile Modal */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
          <div className="glass max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h2 className="text-2xl font-semibold text-foreground">
                  {selectedCandidate.candidateName || "Candidate"}
                </h2>
                <p className="mt-2 text-sm text-muted">
                  {selectedCandidate.role} at {selectedCandidate.company}
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedCandidate(null);
                  setCandidateProfile(null);
                }}
                className="rounded-full border border-black/10 px-3 py-1 text-xs font-semibold hover:bg-black/5"
              >
                ✕
              </button>
            </div>

            {loadingProfile ? (
              <div className="mt-6 text-center">
                <p className="text-sm text-muted">Loading profile...</p>
              </div>
            ) : (
              <>
                {/* Job Request Details */}
                <div className="mt-6 space-y-4">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
                      Looking for
                    </h3>
                    <p className="mt-2 text-foreground">{selectedCandidate.role || "N/A"}</p>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
                      Company
                    </h3>
                    <p className="mt-2 text-foreground">{selectedCandidate.company || "N/A"}</p>
                  </div>

                  {selectedCandidate.message && (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
                        Message
                      </h3>
                      <p className="mt-2 text-foreground">{selectedCandidate.message}</p>
                    </div>
                  )}

                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
                      Skills
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(selectedCandidate.skills ?? []).map((skill: string) => (
                        <span
                          key={skill}
                          className="rounded-full border border-black/10 bg-black/5 px-3 py-1 text-xs font-semibold text-foreground"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* User Profile Data if available */}
                  {candidateProfile && (
                    <>
                      {candidateProfile.email && (
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
                            Email
                          </h3>
                          <p className="mt-2 text-foreground">{candidateProfile.email}</p>
                        </div>
                      )}

                      {candidateProfile.phone && (
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
                            Phone
                          </h3>
                          <p className="mt-2 text-foreground">{candidateProfile.phone}</p>
                        </div>
                      )}

                      {candidateProfile.bio && (
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
                            About
                          </h3>
                          <p className="mt-2 text-foreground">{candidateProfile.bio}</p>
                        </div>
                      )}

                      {candidateProfile.resumeUrl && (
                        <div>
                          <a
                                href={candidateProfile.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background hover:opacity-90"
                          >
                            📄 View Resume
                          </a>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="mt-8 flex gap-3">
                  <button
                    onClick={() => rejectJobRequest(selectedCandidate)}
                    disabled={acceptingId === selectedCandidate.id || selectedCandidate.status !== "open"}
                    className="flex-1 rounded-full border border-black/10 bg-white/80 px-4 py-3 text-sm font-semibold text-foreground hover:bg-red-50 disabled:opacity-50"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => {
                      acceptJobRequest(selectedCandidate);
                      setSelectedCandidate(null);
                    }}
                    disabled={acceptingId === selectedCandidate.id || selectedCandidate.status !== "open"}
                    className="flex-1 rounded-full bg-foreground px-4 py-3 text-sm font-semibold text-background disabled:opacity-50"
                  >
                    {acceptingId === selectedCandidate.id ? "Accepting..." : "Accept"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

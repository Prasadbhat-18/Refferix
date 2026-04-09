"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleAuthProvider, createUserWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export default function JobSeekerSignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [skills, setSkills] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const createProfile = async (userId: string, payload: Record<string, string>) => {
    await setDoc(
      doc(db, "users", userId),
      {
        role: "candidate",
        createdAt: serverTimestamp(),
        ...payload,
      },
      { merge: true }
    );
  };

  const handleEmailSignup = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await createProfile(result.user.uid, {
        fullName,
        email,
        targetRole,
        skills,
      });
      router.push("/dashboard");
    } catch (err) {
      setError("Unable to create account. Check your details and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setError("");
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      await createProfile(result.user.uid, {
        fullName: result.user.displayName ?? "",
        email: result.user.email ?? "",
        targetRole,
        skills,
      });
      router.push("/dashboard");
    } catch (err) {
      setError("Google sign-up failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="glass rounded-3xl p-8">
        <h1 className="text-3xl font-display">Job seeker signup</h1>
        <p className="mt-3 text-sm text-muted">
          Build your referral-ready profile with skills, targets, and portfolio links.
        </p>
        <div className="mt-6 space-y-4">
          <button
            type="button"
            onClick={handleGoogleSignup}
            disabled={loading}
            className="w-full rounded-full border border-black/10 bg-white/80 px-5 py-3 text-sm font-semibold text-foreground"
          >
            Continue with Google
          </button>
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-muted">
            <span className="h-px flex-1 bg-black/10" />
            Email
            <span className="h-px flex-1 bg-black/10" />
          </div>
        </div>
        <form className="mt-4 space-y-4" onSubmit={handleEmailSignup}>
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
              Full name
            </label>
            <input
              className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm"
              placeholder="Full name"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
              Email
            </label>
            <input
              className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm"
              placeholder="you@email.com"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
              Password
            </label>
            <input
              className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm"
              placeholder="Create a password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
              Target role
            </label>
            <input
              className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm"
              placeholder="Product Designer"
              type="text"
              value={targetRole}
              onChange={(event) => setTargetRole(event.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
              Primary skills
            </label>
            <input
              className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm"
              placeholder="Design systems, research, growth"
              type="text"
              value={skills}
              onChange={(event) => setSkills(event.target.value)}
            />
          </div>
          {error ? <p className="text-sm text-red-500">{error}</p> : null}
          <button
            className="w-full rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create job seeker account"}
          </button>
        </form>
        <div className="mt-4 text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login/job-seeker" className="font-semibold text-foreground">
            Log in
          </Link>
        </div>
      </section>
      <aside className="glass rounded-3xl p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">
          What you will add next
        </p>
        <div className="mt-4 space-y-3 text-sm text-muted">
          <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            Resume upload and portfolio links
          </div>
          <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            Target companies and locations
          </div>
          <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            Anonymous referral preferences
          </div>
        </div>
      </aside>
    </div>
  );
}

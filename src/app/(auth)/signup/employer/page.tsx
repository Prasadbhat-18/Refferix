"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleAuthProvider, createUserWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export default function EmployerSignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [company, setCompany] = useState("");
  const [focus, setFocus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const createProfile = async (userId: string, payload: Record<string, string>) => {
    await setDoc(
      doc(db, "users", userId),
      {
        role: "employee",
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
        company,
        focus,
      });
      router.push("/referrals");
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
        company,
        focus,
      });
      router.push("/referrals");
    } catch (err) {
      setError("Google sign-up failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="glass rounded-3xl p-8">
        <h1 className="text-3xl font-display">Employer signup</h1>
        <p className="mt-3 text-sm text-muted">
          Create your referrer profile and set your referral preferences.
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
              Work email
            </label>
            <input
              className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm"
              placeholder="you@company.com"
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
              Company
            </label>
            <input
              className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm"
              placeholder="Company name"
              type="text"
              value={company}
              onChange={(event) => setCompany(event.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
              Referral focus
            </label>
            <input
              className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm"
              placeholder="Product, Engineering, Growth"
              type="text"
              value={focus}
              onChange={(event) => setFocus(event.target.value)}
            />
          </div>
          {error ? <p className="text-sm text-red-500">{error}</p> : null}
          <button
            className="w-full rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create employer account"}
          </button>
        </form>
        <div className="mt-4 text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login/employer" className="font-semibold text-foreground">
            Log in
          </Link>
        </div>
      </section>
      <aside className="glass rounded-3xl p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">
          Employer onboarding
        </p>
        <div className="mt-4 space-y-3 text-sm text-muted">
          <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            Identity verification for trust badge
          </div>
          <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            Set daily request limits
          </div>
          <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            Choose response timing preferences
          </div>
        </div>
      </aside>
    </div>
  );
}

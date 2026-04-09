"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function JobSeekerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEmailLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/dashboard");
    } catch (err) {
      setError("Unable to sign in. Check your email and password.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      router.push("/dashboard");
    } catch (err) {
      setError("Google sign-in failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="glass rounded-3xl p-8">
        <h1 className="text-3xl font-display">Job seeker login</h1>
        <p className="mt-3 text-sm text-muted">
          Access your matches, referral requests, and status timeline.
        </p>
        <div className="mt-6 space-y-4">
          <button
            type="button"
            onClick={handleGoogleLogin}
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
        <form className="mt-4 space-y-4" onSubmit={handleEmailLogin}>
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
              placeholder="••••••••"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          {error ? <p className="text-sm text-red-500">{error}</p> : null}
          <button
            className="w-full rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Log in"}
          </button>
        </form>
        <div className="mt-4 text-sm text-muted">
          No account yet?{" "}
          <Link href="/signup" className="font-semibold text-foreground">
            Create an account
          </Link>
        </div>
      </section>
      <aside className="glass rounded-3xl p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">
          Job seeker tools
        </p>
        <h2 className="mt-3 text-2xl font-display">Build trust fast.</h2>
        <p className="mt-3 text-sm text-muted">
          Showcase your strengths, request referrals with context, and track outcomes in one view.
        </p>
        <div className="mt-6 space-y-3 text-sm text-muted">
          <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            AI-based match recommendations
          </div>
          <div className="rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
            Anonymous referral requests
          </div>
        </div>
      </aside>
    </div>
  );
}

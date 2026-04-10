"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { ensureUserProfile, routeForRole } from "@/lib/auth-helpers";

export default function EmployerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("referrixRoleHint", "employee");
    }

    const handleRedirect = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (!result?.user) {
          return;
        }
        const role = await ensureUserProfile(result.user, "employee");
        await (auth as any).authStateReady?.();
        router.replace(routeForRole(role));
      } catch (err) {
        const errorCode = (err as { code?: string }).code;
        if (errorCode) {
          setError(errorCode);
        }
      }
    };

    handleRedirect();
  }, [router]);

  const mapAuthError = (err: unknown) => {
    const errorCode = (err as { code?: string }).code ?? "";
    switch (errorCode) {
      case "auth/unauthorized-domain":
        return "Unauthorized domain. Add localhost to Firebase Auth authorized domains.";
      case "auth/popup-blocked":
        return "Popup blocked. Allow popups or try again.";
      case "auth/popup-closed-by-user":
        return "Popup closed. Please try again.";
      case "auth/invalid-credential":
        return "Invalid credentials. Check email and password.";
      default:
        return errorCode || "Unable to sign in. Check your email and password.";
    }
  };

  const handleEmailLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const role = await ensureUserProfile(result.user, "employee");
      await (auth as any).authStateReady?.();
      router.replace(routeForRole(role));
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      const role = await ensureUserProfile(result.user, "employee");
      await (auth as any).authStateReady?.();
      router.replace(routeForRole(role));
    } catch (err) {
      const errorCode = (err as { code?: string }).code;
      if (errorCode === "auth/popup-blocked" || errorCode === "auth/popup-closed-by-user") {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        await signInWithRedirect(auth, provider);
        return;
      }
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="glass rounded-3xl p-8 flex flex-col justify-center">
        <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-full bg-foreground/10">
          <span className="text-xl font-bold text-foreground">👔</span>
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">
          Referrix Enterprise
        </p>
        <h2 className="mt-4 text-3xl font-display">Build your best team.</h2>
        <p className="mt-4 text-sm text-muted leading-relaxed">
          Access high-quality referrals from trusted professionals. Review candidates, manage relationships, and make faster hiring decisions with our intelligence-driven network.
        </p>
        <div className="mt-6 space-y-3">
          <div className="flex items-start gap-3">
            <span className="mt-1 text-lg">✓</span>
            <div>
              <p className="text-sm font-semibold text-foreground">Smart Matching</p>
              <p className="text-xs text-muted">AI-powered candidate ranking</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="mt-1 text-lg">✓</span>
            <div>
              <p className="text-sm font-semibold text-foreground">Quality Control</p>
              <p className="text-xs text-muted">Credibility scores and verification</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="mt-1 text-lg">✓</span>
            <div>
              <p className="text-sm font-semibold text-foreground">Direct Messaging</p>
              <p className="text-xs text-muted">Private communication channel</p>
            </div>
          </div>
        </div>
      </aside>

      <section className="glass rounded-3xl p-8 flex flex-col justify-center">
        <div>
          <div className="mb-6 inline-flex rounded-full border border-foreground/20 px-3 py-1">
            <p className="text-xs font-semibold text-foreground">EMPLOYER PORTAL</p>
          </div>
          <h1 className="text-3xl font-display">Sign in to your account</h1>
          <p className="mt-2 text-sm text-muted">
            Welcome back. Sign in to manage your referrals and job postings.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full rounded-full border border-black/10 bg-white/80 px-5 py-3 text-sm font-semibold text-foreground hover:bg-white disabled:opacity-50"
          >
            Continue with Google
          </button>
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-muted">
            <span className="h-px flex-1 bg-black/10" />
            or email
            <span className="h-px flex-1 bg-black/10" />
          </div>
        </div>

        <form className="mt-4 space-y-4" onSubmit={handleEmailLogin}>
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
              Work email address
            </label>
            <input
              className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-foreground/30"
              placeholder="name@company.com"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
              Password
            </label>
            <input
              className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-foreground/30"
              placeholder="••••••••"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          {error ? (
            <div className="rounded-2xl bg-red-50 px-4 py-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          ) : null}
          <button
            className="w-full rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background hover:bg-foreground/90 disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in to dashboard"}
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-3 text-sm text-muted">
          <p>
            Don't have an employer account?{" "}
            <Link href="/signup/employer" className="font-semibold text-foreground hover:underline">
              Sign up here
            </Link>
          </p>
          <p>
            Are you a job seeker?{" "}
            <Link href="/login/job-seeker" className="font-semibold text-foreground hover:underline">
              Use candidate login
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

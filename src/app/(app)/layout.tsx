"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import ThemeToggle from "@/components/theme-toggle";
import { useAuth } from "@/lib/auth-context";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/profile", label: "Profile" },
  { href: "/matches", label: "Matches" },
  { href: "/referrals", label: "Requests" },
  { href: "/status", label: "Status" },
  { href: "/admin", label: "Admin" },
];

export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-center px-6 py-24">
          <div className="glass rounded-3xl p-8 text-sm text-muted">
            Loading your workspace...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-black/5 bg-white/80 backdrop-blur dark:bg-black/60">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-2xl bg-black text-sm font-semibold text-white">
              R
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted">
                Referrix
              </p>
              <p className="font-display text-lg">Referral OS</p>
            </div>
          </Link>
          <div className="flex items-center gap-3 text-sm font-semibold text-muted">
            <span className="hidden sm:inline">Role: Candidate</span>
            <ThemeToggle />
            <Link
              href="/profile"
              className="rounded-full border border-black/10 px-4 py-2 text-sm text-foreground"
            >
              Edit profile
            </Link>
          </div>
        </div>
      </header>
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-6 py-8 md:grid-cols-[220px_1fr]">
        <aside className="hidden rounded-3xl border border-black/5 bg-white/70 p-4 text-sm font-semibold text-muted md:block">
          <p className="mb-4 text-xs uppercase tracking-[0.3em] text-muted">
            Navigation
          </p>
          <nav className="space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between rounded-2xl px-3 py-2 text-sm text-foreground hover:bg-black/5"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="space-y-6">{children}</main>
      </div>
    </div>
  );
}

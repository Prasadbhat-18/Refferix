import Link from "next/link";
import ThemeToggle from "@/components/theme-toggle";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-12">
        <header className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-2xl bg-black text-sm font-semibold text-white">
              R
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted">
                Referrix
              </p>
              <p className="font-display text-lg">Sign in</p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/signup"
              className="rounded-full border border-black/10 px-4 py-2 text-sm font-semibold"
            >
              Create account
            </Link>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}

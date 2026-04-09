"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

export default function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button className="rounded-full border border-black/10 px-3 py-2 text-xs font-semibold text-muted">
        Theme
      </button>
    );
  }

  const activeTheme = theme === "system" ? resolvedTheme : theme;
  const nextTheme = activeTheme === "dark" ? "light" : "dark";

  return (
    <button
      onClick={() => setTheme(nextTheme ?? "light")}
      className="rounded-full border border-black/10 px-3 py-2 text-xs font-semibold text-muted hover:text-foreground"
    >
      {activeTheme === "dark" ? "Light mode" : "Dark mode"}
    </button>
  );
}

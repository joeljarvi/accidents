"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";
const KEY = "accidents:theme";

/** Shows the current theme ("light" / "dark"); click to switch. */
export function ThemeToggle({ className }: { className?: string }) {
  // Unknown until mounted: the theme is set by a script in <head> before React runs.
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem(KEY, next);
    setTheme(next);
  }

  return (
    <Button
      variant="link"
      onClick={toggle}
      aria-label={theme ? `Theme: ${theme}. Switch theme` : "Switch theme"}
      className={cn("h-auto p-0 font-normal text-foreground underline-offset-2", className)}
    >
      {theme ?? " "}
    </Button>
  );
}

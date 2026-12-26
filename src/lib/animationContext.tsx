import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getPerformanceMode } from "@/lib/performanceMode";

interface AnimationContextType {
  /** null until the saved choice or device default has been read. */
  enabled: boolean | null;
  toggle: () => void;
}

const STORAGE_KEY = "nk-animation";
const AnimationContext = createContext<AnimationContextType | null>(null);

export function AnimationProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState<boolean | null>(null);

  // Runs after hydration. A saved choice wins; otherwise the device decides the default.
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      // storage can be blocked; fall back to the device default
    }
    if (saved === "on" || saved === "off") {
      setEnabled(saved === "on");
      return;
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(!reducedMotion && !getPerformanceMode());
  }, []);

  // Only an explicit click is saved, so the device default is never frozen in storage.
  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    } catch {
      // the choice still applies for this visit
    }
  };

  return (
    <AnimationContext.Provider value={{ enabled, toggle }}>{children}</AnimationContext.Provider>
  );
}

export function useAnimation() {
  const ctx = useContext(AnimationContext);
  if (!ctx) {
    throw new Error("useAnimation must be used within AnimationProvider");
  }
  return ctx;
}

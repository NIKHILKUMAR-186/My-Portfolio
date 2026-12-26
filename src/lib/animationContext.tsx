import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePerformanceMode } from "@/lib/performanceMode";
import { usePrefersReducedMotion } from "@/hooks/useAnimationUtils";

type AnimationChoice = "on" | "off" | null;

interface AnimationContextType {
  choice: AnimationChoice;
  setChoice: (v: AnimationChoice) => void;
  performanceMode: boolean;
  prefersReducedMotion: boolean;
}

const AnimationContext = createContext<AnimationContextType | null>(null);

export function AnimationProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<AnimationChoice>(null);
  const performanceMode = usePerformanceMode();
  const prefersReducedMotion = usePrefersReducedMotion();

  // Read saved choice and media preference after first render (no hydration mismatch).
  useEffect(() => {
    try {
      const saved = localStorage.getItem("nk-animation");
      if (saved === "on" || saved === "off") setChoice(saved);
    } catch {
      // storage errors are safe to ignore
    }
  }, []);

  // Persist only explicit on/off choices; null means "no saved choice".
  useEffect(() => {
    if (choice === null) return;
    try {
      localStorage.setItem("nk-animation", choice);
    } catch {
      // storage errors are safe to ignore
    }
  }, [choice]);

  return (
    <AnimationContext.Provider value={{ choice, setChoice, performanceMode, prefersReducedMotion }}>
      {children}
    </AnimationContext.Provider>
  );
}

export function useAnimation() {
  const ctx = useContext(AnimationContext);
  if (!ctx) {
    throw new Error("useAnimation must be used within AnimationProvider");
  }
  return ctx;
}

import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Moon, Sparkles, Sun, X } from "lucide-react";
import { useAnimation } from "@/lib/animationContext";

const SECTIONS = [
  { id: "about", label: "Story" },
  { id: "timeline", label: "Milestones" },
  { id: "projects", label: "Builds" },
  { id: "skills", label: "Toolkit" },
  { id: "certificates", label: "Credentials" },
  { id: "contact", label: "Connect" },
];

export function Nav() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [scrolled, setScrolled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  // Start "online" on server and client alike; the effect below reads the real value.
  const [online, setOnline] = useState(true);
  const { enabled, toggle } = useAnimation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Escape closes the phone menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => {
    const saved = (typeof window !== "undefined" && localStorage.getItem("nk-theme")) as
      "dark" | "light" | null;
    if (saved) setTheme(saved);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("light", theme === "light");
    root.classList.toggle("dark", theme === "dark");
    localStorage.setItem("nk-theme", theme);
  }, [theme]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onBeforeInstall = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);

    setOnline(navigator.onLine);
    window.addEventListener("beforeinstallprompt", onBeforeInstall as any);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall as any);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "py-2" : "py-4"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4">
        <Link
          to="/"
          className={`glass rounded-full px-4 py-2 font-display text-sm font-semibold tracking-tight transition ${
            scrolled ? "glow-cyan" : ""
          }`}
        >
          <span className="gradient-text">NK</span>
        </Link>

        <nav className="glass hidden rounded-full px-2 py-1.5 md:flex" aria-label="Primary">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="rounded-full px-3 py-1.5 text-sm text-muted-foreground transition hover:bg-secondary/60 hover:text-foreground"
            >
              {s.label}
            </a>
          ))}
        </nav>

        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="glass flex size-10 items-center justify-center rounded-full text-foreground transition hover:text-primary"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>
        <button
          type="button"
          role="switch"
          aria-checked={!!enabled}
          aria-label="Background animation"
          title={enabled ? "Pause background animation" : "Play background animation"}
          onClick={toggle}
          className={`glass h-10 items-center gap-2.5 rounded-full pl-3 pr-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
            theme === "light" ? "hidden" : "flex"
          } ${enabled ? "text-foreground glow-cyan" : "text-muted-foreground"}`}
        >
          <Sparkles className={`size-4 ${enabled ? "text-cyan-300" : ""}`} aria-hidden="true" />
          <span className="hidden sm:inline">Motion</span>
          <span
            aria-hidden="true"
            className={`relative h-7 w-14 rounded-full transition-colors duration-300 ${
              enabled ? "bg-gradient-to-r from-cyan-400 to-violet-400" : "bg-white/10"
            }`}
          >
            <span
              className={`absolute top-1.5 text-[10px] font-bold uppercase ${
                enabled ? "left-2 text-slate-950" : "right-1.5 text-slate-300"
              }`}
            >
              {enabled ? "On" : "Off"}
            </span>
            <span
              className={`absolute left-1 top-1 size-5 rounded-full bg-white shadow-md transition-transform duration-300 ${
                enabled ? "translate-x-7" : "translate-x-0"
              }`}
            />
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="glass flex size-10 items-center justify-center rounded-full text-foreground md:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
        <div className="flex items-center gap-2 empty:hidden md:ml-3">
          {!online && (
            <div className="glass rounded-full px-3 py-1 text-xs font-semibold text-foreground">
              Offline Mode
            </div>
          )}

          {deferredPrompt && (
            <button
              onClick={async () => {
                try {
                  deferredPrompt.prompt();
                  const choiceResult = await deferredPrompt.userChoice;
                  setDeferredPrompt(null);
                } catch {
                  setDeferredPrompt(null);
                }
              }}
              className="glass hidden md:inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold text-foreground"
            >
              Install Portfolio
            </button>
          )}
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="mx-4 mt-2 flex flex-col rounded-2xl border border-border bg-background/95 p-2 shadow-xl backdrop-blur-md md:hidden"
        >
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-4 py-3 text-sm font-medium text-foreground transition hover:bg-secondary/60"
            >
              {s.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
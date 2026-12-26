import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { Home , ArrowsUp } from 'reicon-react';
{/* <Home size={24} color="currentColor" />; */}

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!visible) return null;

  return (
    <button
      onClick={scrollToTop}
      aria-label="Back to top"
      className="fixed right-6 bottom-6 z-40 glass rounded-full px-3 py-3 text-sm font-semibold text-foreground transition-smooth hover:bg-secondary/60 hover:scale-105"
    >
      {/* <ArrowUp className="size-4 mr-1.5" /> */}
      <ArrowsUp />{/* <ArrowsUp /> */}
      
    </button>
  );
}

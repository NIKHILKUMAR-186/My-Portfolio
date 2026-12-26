import { useEffect, useRef, useState } from "react";
import { useAnimation } from "@/lib/animationContext";
import { usePrefersReducedMotion } from "@/hooks/useAnimationUtils";

type Particle = {
  x: number;
  y: number;
  r: number;
  dx: number;
  dy: number;
  baseX: number;
  baseY: number;
  life: number;
  maxLife: number;
};

type FloatingOrb = {
  x: number;
  y: number;
  r: number;
  dx: number;
  dy: number;
  opacity: number;
  color: [number, number, number];
};

const HydroBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const timeRef = useRef(0);
  const { choice, performanceMode, prefersReducedMotion } = useAnimation();
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Stable refs for animation state (persist across StrictMode re-mounts)
  const particlesRef = useRef<Particle[]>([]);
  const orbsRef = useRef<FloatingOrb[]>([]);
  const canvasSizeRef = useRef({ width: 0, height: 0 });
  const isAnimatingRef = useRef(false);

  const reduced = prefersReducedMotion;
  // Full animation: user chose On, or no saved choice and no reduced motion.
  // Calm animation: no saved choice and reduced motion.
  // Static: performance mode, or user chose Off (single frame, no raf).
  const fullAnimation = !performanceMode && (choice === "on" || (choice === null && !reduced));
  const calmAnimation = !performanceMode && reduced && choice === null;
  const animated = fullAnimation || calmAnimation;
  const userOff = choice === "off";

  // Recreate particles when motion preference or screen size category changes
  useEffect(() => {
    particlesRef.current = [];
    orbsRef.current = [];
  }, [reduced, isMobile, choice]);

  useEffect(() => {
    setMounted(true);
    setIsMobile(window.innerWidth < 768);
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");

    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);

    const updateTheme = () => {
      setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    };

    const observer = new MutationObserver(() => updateTheme());
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    updateTheme();

    return () => {
      window.removeEventListener("resize", handleResize);
      observer.disconnect();
    };
  }, []);

  // Single animation effect with stable refs - only re-runs when animated/theme actually change
  useEffect(() => {
    if (theme !== "dark") {
      isAnimatingRef.current = false;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      canvasSizeRef.current = { width: canvas.width, height: canvas.height };
      // Redraw the static frame after a resize when animation is off.
      if (userOff) {
        isAnimatingRef.current = true;
        draw();
      }
    };

    // Initialize particles/orbs only once (or when canvas size changes significantly)
    const initParticles = () => {
      const { width, height } = canvasSizeRef.current;
      const particleCount = calmAnimation ? (isMobile ? 15 : 25) : isMobile ? 50 : 90;
      const orbCount = calmAnimation ? (isMobile ? 4 : 8) : isMobile ? 12 : 24;

      particlesRef.current = [];
      for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 0.8 + 0.5;
        particlesRef.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 3 + 0.5,
          dx: Math.cos(angle) * speed,
          dy: Math.sin(angle) * speed,
          baseX: Math.random() * width,
          baseY: Math.random() * height,
          life: Math.random(),
          maxLife: Math.random() * 0.5 + 0.5,
        });
      }

      orbsRef.current = [];
      for (let i = 0; i < orbCount; i++) {
        orbsRef.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 8 + 4,
          dx: (Math.random() - 0.5) * 0.2,
          dy: (Math.random() - 0.5) * 0.2,
          opacity: Math.random() * 0.4 + 0.2,
          color: Math.random() > 0.5 ? [0, 255, 255] : [0, 150, 255],
        });
      }
    };

    resizeCanvas();
    if (particlesRef.current.length === 0) {
      initParticles();
    }

    const drawGradientCircle = (
      x: number,
      y: number,
      r: number,
      color: [number, number, number],
      opacity: number,
    ) => {
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
      const [r_, g_, b_] = color;
      gradient.addColorStop(0, `rgba(${r_},${g_},${b_},${opacity * 0.8})`);
      gradient.addColorStop(0.5, `rgba(${r_},${g_},${b_},${opacity * 0.3})`);
      gradient.addColorStop(1, `rgba(${r_},${g_},${b_},0)`);

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawWaveLines = (time: number) => {
      const { width, height } = canvasSizeRef.current;
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = `rgba(0,200,255,${0.1 - i * 0.02})`;
        ctx.lineWidth = 2;
        ctx.beginPath();

        const amplitude = 30 + i * 5;
        const frequency = 0.01 - i * 0.002;

        for (let x = 0; x < width; x += 10) {
          const y = height * 0.3 + Math.sin(x * frequency + time * 0.02) * amplitude + i * 40;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.stroke();
      }
    };

    function draw() {
      if (!isAnimatingRef.current) return;

      const { width, height } = canvasSizeRef.current;

      ctx.clearRect(0, 0, width, height);

      const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
      bgGradient.addColorStop(0, "rgba(5, 15, 30, 0)");
      bgGradient.addColorStop(1, "rgba(2, 8, 20, 0.4)");
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      if (!animated) {
        // User chose Off: draw one static frame, then stop requestAnimationFrame.
        // Performance mode keeps current behaviour (no canvas drawing).
        if (userOff) {
          orbsRef.current.forEach((orb) => {
            drawGradientCircle(orb.x, orb.y, orb.r * 2, orb.color, orb.opacity * 0.5);
            drawGradientCircle(orb.x, orb.y, orb.r, orb.color, orb.opacity);
          });
          isAnimatingRef.current = false;
          if (rafRef.current) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
          }
        }
        return;
      }

      timeRef.current += calmAnimation ? 0.15 : 1;

      if (!calmAnimation) drawWaveLines(timeRef.current);

      orbsRef.current.forEach((orb) => {
        orb.x += orb.dx * (calmAnimation ? 0.15 : 1);
        orb.y += orb.dy * (calmAnimation ? 0.15 : 1);
        if (!calmAnimation) {
          orb.opacity += Math.sin(timeRef.current * 0.01) * 0.1;
          orb.opacity = Math.max(0.1, Math.min(0.6, orb.opacity));
        }

        if (orb.x > width + 50) orb.x = -50;
        if (orb.x < -50) orb.x = width + 50;
        if (orb.y > height + 50) orb.y = -50;
        if (orb.y < -50) orb.y = height + 50;

        drawGradientCircle(orb.x, orb.y, orb.r * 2, orb.color, orb.opacity * 0.5);
        drawGradientCircle(orb.x, orb.y, orb.r, orb.color, orb.opacity);
      });

      particlesRef.current.forEach((p) => {
        p.x +=
          p.dx * (calmAnimation ? 0.15 : 1) +
          Math.sin(timeRef.current * 0.01 + p.baseX) * 0.2 * (calmAnimation ? 0.15 : 1);
        p.y +=
          p.dy * (calmAnimation ? 0.15 : 1) +
          Math.cos(timeRef.current * 0.01 + p.baseY) * 0.2 * (calmAnimation ? 0.15 : 1);

        if (p.x > width) p.x = 0;
        if (p.x < 0) p.x = width;
        if (p.y > height) p.y = 0;
        if (p.y < 0) p.y = height;

        const pulse = calmAnimation
          ? 1
          : Math.sin(timeRef.current * 0.02 + p.life * Math.PI * 2) * 0.5 + 0.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);

        const particleGradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2);
        particleGradient.addColorStop(0, `rgba(100,200,255,${0.6 * pulse})`);
        particleGradient.addColorStop(1, `rgba(0,150,255,${0.2 * pulse})`);
        ctx.fillStyle = particleGradient;
        ctx.fill();

        ctx.strokeStyle = `rgba(0,255,255,${0.3 * pulse})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      if (!isMobile && !calmAnimation) {
        const particles = particlesRef.current;
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 150) {
              ctx.strokeStyle = `rgba(0,200,255,${0.1 * (1 - distance / 150)})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.stroke();
            }
          }
        }
      }

      rafRef.current = requestAnimationFrame(draw);
    }

    isAnimatingRef.current = true;
    window.addEventListener("resize", resizeCanvas);

    draw();

    return () => {
      isAnimatingRef.current = false;
      window.removeEventListener("resize", resizeCanvas);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [animated, calmAnimation, theme, isMobile, choice, userOff]);

  if (!mounted) {
    return (
      <>
        <div
          className="hydro-bg-overlay"
          style={{
            position: "fixed",
            inset: 0,
            background:
              "linear-gradient(135deg, rgba(2,12,27,0.75) 0%, rgba(0,50,100,0.6) 50%, rgba(2,12,27,0.75) 100%)",
            zIndex: -1,
          }}
        />
        <div
          className="hydro-bg-radial"
          style={{
            position: "fixed",
            inset: 0,
            background: "radial-gradient(circle at 30% 50%, rgba(0,100,150,0.1), transparent 50%)",
            zIndex: -1,
            pointerEvents: "none",
          }}
        />
      </>
    );
  }

  if (theme !== "dark") {
    return (
      <div
        className="hydro-bg-light"
        style={{
          position: "fixed",
          inset: 0,
          background:
            "radial-gradient(circle at 15% 20%, rgba(56,189,248,0.12), transparent 22%), " +
            "radial-gradient(circle at 80% 15%, rgba(168,85,247,0.08), transparent 18%), " +
            "linear-gradient(180deg, rgba(249,250,251,0.96) 0%, rgba(255,255,255,0.82) 100%)",
          zIndex: -2,
          pointerEvents: "none",
        }}
      />
    );
  }

  return (
    <>
      <div
        className="hydro-bg-overlay"
        style={{
          position: "fixed",
          inset: 0,
          background:
            "linear-gradient(135deg, rgba(2,12,27,0.75) 0%, rgba(0,50,100,0.6) 50%, rgba(2,12,27,0.75) 100%)",
          zIndex: -1,
        }}
      />
      <div
        className="hydro-bg-radial"
        style={{
          position: "fixed",
          inset: 0,
          background: "radial-gradient(circle at 30% 50%, rgba(0,100,150,0.1), transparent 50%)",
          zIndex: -1,
          pointerEvents: "none",
        }}
      />
      <canvas
        className="hydro-bg-canvas"
        ref={canvasRef}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          filter: "brightness(1.1)",
        }}
      />
    </>
  );
};

export default HydroBackground;

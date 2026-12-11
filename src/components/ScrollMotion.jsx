"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Hairline scroll-progress bar pinned to the top edge of the viewport.
 */
export function ScrollProgressBar() {
  const barRef = useRef(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / max));
      bar.style.transform = `scaleX(${progress})`;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[2.5px] bg-white/5 pointer-events-none"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-[#5f8bff] via-[#8b5cf6] to-[#22c55e] shadow-[0_0_12px_rgba(95,139,255,0.8)]"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}

/**
 * Scroll-triggered animated container div using IntersectionObserver.
 * Supports "up", "scale", "left", "right", and "clip" variants.
 */
export function RevealDiv({
  children,
  variant = "up",
  delay = 0,
  className = "",
  once = true,
  threshold = 0.14,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("is-visible");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add("is-visible");
            if (once) observer.unobserve(el);
          } else if (!once) {
            el.classList.remove("is-visible");
          }
        });
      },
      { threshold, rootMargin: "0px 0px -6% 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once, threshold]);

  return (
    <div
      ref={ref}
      data-variant={variant}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal-div ${className}`.trim()}
    >
      {children}
    </div>
  );
}

/**
 * Giant kinetic text whose words illuminate and settle smoothly with scroll progress.
 */
export function KineticWordReveal({
  text,
  highlightWords = [],
  className = "",
}) {
  const containerRef = useRef(null);
  const wordRefs = useRef([]);
  const words = text.split(" ");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      wordRefs.current.forEach((el) => {
        if (!el) return;
        el.style.opacity = "1";
        el.style.transform = "translate3d(0,0,0)";
      });
      return;
    }

    let raf = 0;
    let current = 0;
    let target = 0;

    const computeTarget = () => {
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Progress from 0 when top hits 88% viewport to 1 when center passes 35%
      const start = vh * 0.88;
      const end = vh * 0.22;
      const total = start - end + rect.height * 0.45;
      return Math.min(1, Math.max(0, (start - rect.top) / Math.max(1, total)));
    };

    const paint = (p) => {
      const count = words.length;
      for (let i = 0; i < count; i++) {
        const el = wordRefs.current[i];
        if (!el) continue;
        const start = (i / count) * 0.72;
        const end = start + 0.28;
        const local = Math.min(1, Math.max(0, (p - start) / (end - start)));
        const opacity = 0.14 + local * 0.86;
        const y = (1 - local) * 16;
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      }
    };

    const tick = () => {
      current += (target - current) * 0.14;
      paint(current);
      if (Math.abs(target - current) > 0.001) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const onScroll = () => {
      target = computeTarget();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    target = computeTarget();
    current = target;
    paint(current);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [words.length]);

  const highlightSet = new Set(highlightWords.map((w) => w.toUpperCase()));

  return (
    <div ref={containerRef} className={className}>
      {words.map((word, idx) => {
        const clean = word.replace(/[^a-zA-Z0-9-]/g, "").toUpperCase();
        const isHighlight = highlightSet.has(clean);
        return (
          <span
            key={`${word}-${idx}`}
            ref={(el) => {
              wordRefs.current[idx] = el;
            }}
            className={`inline-block mr-[0.26em] transition-colors duration-300 will-change-transform ${
              isHighlight
                ? "bg-gradient-to-r from-[#5f8bff] via-[#93c5fd] to-[#22c55e] bg-clip-text text-transparent"
                : "text-white"
            }`}
            style={{ opacity: 0.14 }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
}

/**
 * Smooth GPU parallax offset on scroll.
 */
export function ParallaxLayer({ children, speed = 40, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const center = rect.top + rect.height / 2;
      const normalized = (center - vh / 2) / vh; // -1..1
      const y = normalized * speed;
      el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [speed]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`.trim()}>
      {children}
    </div>
  );
}

/**
 * Animated number counter triggered when scrolled into view.
 */
export function CounterStat({ end, decimals = 0, prefix = "", suffix = "" }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(
    `${prefix}${Number(0).toFixed(decimals)}${suffix}`
  );
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const runAnimation = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const duration = 1200;
      const start = performance.now();

      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = end * eased;
        setDisplay(`${prefix}${val.toFixed(decimals)}${suffix}`);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          runAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [end, decimals, prefix, suffix]);

  return <span ref={ref}>{display}</span>;
}

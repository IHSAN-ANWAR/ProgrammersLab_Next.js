"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRightIcon, SparkleIcon } from "@/components/Icons";
import Link from "next/link";

/**
 * SlideCoverSection
 * ────────────────────────────────────────────────────────────────────────
 * Full width showcase section:
 * - Cover image glides in from LEFT (full screen width edge-to-edge container).
 * - Text/content animates in from the RIGHT using Framer Motion.
 */
export default function SlideCoverSection() {
  const containerRef = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let raf = 0;
    const handleScroll = () => {
      const rect = el.getBoundingClientRect();
      const windowH = window.innerHeight;
      const totalDist = windowH + rect.height;
      const currentDist = windowH - rect.top;
      const p = Math.min(Math.max(currentDist / totalDist, 0), 1);
      setProgress(p);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    handleScroll();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  // Smooth entrance progression between 0.12 and 0.55 scroll progress
  const enterProgress = Math.min(Math.max((progress - 0.12) / 0.45, 0), 1);
  const eased = enterProgress * enterProgress * (3 - 2 * enterProgress);

  // Left slide animation for image
  const translateX = (1 - eased) * -100;
  const imageOpacity = Math.min(enterProgress * 1.5, 1);
  const scale = 0.94 + eased * 0.06;

  // Has content entered view sufficiently to trigger right text reveal
  const isVisible = enterProgress >= 0.28;

  return (
    <section
      ref={containerRef}
      className="relative w-full py-16 md:py-28 bg-[#050507] overflow-hidden border-t border-white/10"
    >
      {/* Background ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/4 -translate-y-1/2 w-[800px] h-[500px] rounded-full bg-[#5f8bff]/15 blur-[180px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 right-10 w-[500px] h-[350px] rounded-full bg-[#22c55e]/10 blur-[160px]"
      />

      <div className="w-full px-4 sm:px-6 md:px-10 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* ── Left Column: Full-width feeling Cover Image with Left Slide ── */}
          <div
            style={{
              transform: `translate3d(${translateX}vw, 0, 0) scale(${scale})`,
              opacity: imageOpacity,
              willChange: "transform, opacity",
              transition: "transform 0.15s ease-out, opacity 0.15s ease-out",
            }}
            className="lg:col-span-7 relative w-full overflow-hidden rounded-[2rem] md:rounded-[2.8rem] border border-white/15 bg-black/90 shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
          >
            {/* Top glass bar */}
            <div className="flex items-center justify-between border-b border-white/10 bg-black/50 backdrop-blur-md px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-white/85">
                  Programmers Lab · Pakistan
                </span>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#5f8bff]">
                Mobile · Web · AI
              </span>
            </div>

            {/* Image Container with high aspect ratio */}
            <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] lg:aspect-[16/10] overflow-hidden bg-black">
              <Image
                src="/cover.png"
                alt="Programmers Lab Services Showcase"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20"
              />
            </div>
          </div>

          {/* ── Right Column: Text Content entering from the RIGHT via Framer Motion ── */}
          <motion.div
            initial={false}
            animate={isVisible ? "visible" : "hidden"}
            variants={{
              hidden: { opacity: 0, x: 80 },
              visible: {
                opacity: 1,
                x: 0,
                transition: {
                  duration: 0.75,
                  ease: [0.16, 1, 0.3, 1],
                  staggerChildren: 0.1,
                  delayChildren: 0.08,
                },
              },
            }}
            className="lg:col-span-5 flex flex-col items-start space-y-6 text-left"
          >
            {/* Pill Tag */}
            <motion.span
              variants={{
                hidden: { opacity: 0, x: 40 },
                visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#5f8bff]/35 bg-[#5f8bff]/10 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-[#5f8bff]"
            >
              <SparkleIcon className="w-3.5 h-3.5" />
              <span>Full-Stack Software House</span>
            </motion.span>

            {/* Heading */}
            <motion.h2
              variants={{
                hidden: { opacity: 0, x: 50 },
                visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
              }}
              className="font-black uppercase tracking-tight text-white leading-[0.92]"
              style={{ fontSize: "clamp(2.2rem, 4.5vw, 4rem)" }}
            >
              ENGINEERED FOR SPEED.
              <br />
              <span className="bg-gradient-to-r from-[#5f8bff] via-[#a855f7] to-[#22c55e] bg-clip-text text-transparent">
                BUILT TO SCALE.
              </span>
            </motion.h2>

            {/* Description Paragraph */}
            <motion.p
              variants={{
                hidden: { opacity: 0, x: 40 },
                visible: { opacity: 1, x: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
              }}
              className="text-white/70 text-base md:text-lg leading-relaxed max-w-xl"
            >
              We deliver end-to-end digital mastery in Pakistan. From native-speed
              iOS &amp; Android Mobile Apps and SEO-engineered Web Platforms to
              24/7 autonomous AI Chatbots and high-impact digital marketing.
            </motion.p>

            {/* Key Service Highlights */}
            <motion.div
              variants={{
                hidden: { opacity: 0, x: 30 },
                visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
              }}
              className="flex flex-wrap gap-2 pt-1"
            >
              {[
                "Mobile App Development",
                "Next.js Web Solutions",
                "AI Automation & RAG",
                "SEO & Digital Marketing",
              ].map((badge) => (
                <span
                  key={badge}
                  className="rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1 text-xs font-mono text-white/80"
                >
                  {badge}
                </span>
              ))}
            </motion.div>

            {/* CTA Action Buttons */}
            <motion.div
              variants={{
                hidden: { opacity: 0, x: 30 },
                visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
              }}
              className="pt-3 flex flex-wrap items-center gap-3"
            >
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-white/90 text-black font-bold text-xs md:text-sm uppercase tracking-wider px-7 py-3.5 transition-all hover:scale-105 shadow-2xl cursor-pointer"
              >
                <span>Start Your Project</span>
                <ArrowUpRightIcon className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-white font-semibold text-xs md:text-sm uppercase tracking-wider px-6 py-3.5 transition-colors cursor-pointer"
              >
                <span>Explore Services</span>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

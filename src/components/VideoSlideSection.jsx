"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRightIcon } from "@/components/Icons";
import Link from "next/link";

/**
 * VideoSlideSection  — Portrait-video edition
 * ─────────────────────────────────────────────
 * Layout:  [Tall Portrait Video]  |  [Text Column]
 * Animation:  Video slides in from LEFT (off-screen → center)
 *             Text fades + slides from RIGHT simultaneously
 *
 * Props:
 *   videoSrc    – path e.g. "/seo.mp4"
 *   badge       – top pill label
 *   heading     – JSX or string
 *   sub         – body paragraph text
 *   tags        – string[] tech/feature pills
 *   ctaLabel    – button text
 *   ctaHref     – button href
 *   accentColor – hex colour for glows, accents, pills
 *   reverse     – flip layout: text LEFT / video RIGHT
 *   stats       – [{ value, label }] metric cards
 */
export default function VideoSlideSection({
  videoSrc,
  badge,
  heading,
  sub,
  tags = [],
  ctaLabel = "Start Your Project",
  ctaHref = "/contact",
  accentColor = "#5f8bff",
  reverse = false,
  stats = [],
}) {
  const sectionRef  = useRef(null);
  const [triggered, setTriggered] = useState(false);

  /* ── Trigger animation once section enters viewport ── */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setTriggered(true); obs.disconnect(); } },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const ease = "cubic-bezier(0.16, 1, 0.3, 1)";

  /* Video: slides in from the LEFT edge (translateX(-100vw) → 0) */
  const videoAnim = {
    transform : triggered ? "translateX(0) scale(1)"   : reverse ? "translateX(100vw) scale(0.92)" : "translateX(-100vw) scale(0.92)",
    opacity   : triggered ? 1 : 0,
    transition: `transform 0.9s ${ease}, opacity 0.6s ease`,
  };

  /* Text: gentle slide from opposite side + fade */
  const textAnim = {
    transform : triggered ? "translateX(0)"    : reverse ? "translateX(-50px)" : "translateX(50px)",
    opacity   : triggered ? 1 : 0,
    transition: `transform 0.85s 0.18s ${ease}, opacity 0.65s 0.15s ease`,
  };

  /* ── Portrait video column ── */
  const videoCol = (
    <div
      className="flex justify-center lg:justify-start relative"
      style={videoAnim}
    >
      {/* Coloured glow behind the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 rounded-[3rem] blur-[90px] opacity-25"
        style={{ background: accentColor }}
      />

      {/* Portrait card — big & tall, phone-style */}
      <div
        className="relative overflow-hidden rounded-[2rem] md:rounded-[2.4rem] border border-white/12 shadow-2xl bg-black"
        style={{
          width         : "min(600px, 92vw)",
          aspectRatio   : "9 / 16",
          flexShrink    : 0,
        }}
      >
        <video
          src={videoSrc}
          autoPlay
          loop
          muted
          playsInline
          /* object-contain shows full portrait frame without cropping */
          className="absolute inset-0 w-full h-full object-contain bg-black"
        />

        {/* Subtle bottom scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.60) 0%, transparent 40%, rgba(0,0,0,0.12) 100%)",
          }}
        />

        {/* Live badge bottom-left */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 pointer-events-none w-max">
          <span className="inline-flex items-center gap-2 rounded-full bg-black/75 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-widest text-white/85">
            <span
              className="h-1.5 w-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: accentColor }}
            />
            Programmers Lab · Studio
          </span>
        </div>
      </div>
    </div>
  );

  /* ── Text + stats column ── */
  const textCol = (
    <div
      className="flex flex-col justify-center space-y-6"
      style={textAnim}
    >
      {/* Badge pill */}
      <span
        className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-mono uppercase tracking-[0.22em] self-start"
        style={{
          borderColor    : `${accentColor}66`,
          backgroundColor: `${accentColor}14`,
          color          : accentColor,
        }}
      >
        <span
          className="h-1.5 w-1.5 rounded-full animate-pulse"
          style={{ backgroundColor: accentColor }}
        />
        {badge}
      </span>

      {/* Heading */}
      <h2
        className="font-black uppercase tracking-tight text-white leading-[0.9]"
        style={{ fontSize: "clamp(2rem, 4.6vw, 4.2rem)" }}
      >
        {heading}
      </h2>

      {/* Sub-paragraph */}
      <p className="text-white/65 text-base md:text-lg leading-relaxed max-w-lg">
        {sub}
      </p>

      {/* Stats row */}
      {stats.length > 0 && (
        <div className="grid grid-cols-2 gap-3 max-w-xs">
          {stats.map(({ value, label }) => (
            <div
              key={label}
              className="rounded-2xl border border-white/10 bg-[#0b0d14] p-4"
            >
              <div
                className="text-2xl md:text-3xl font-black"
                style={{ color: accentColor }}
              >
                {value}
              </div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-white/50 mt-1 leading-tight">
                {label}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tech / feature pills */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <span
              key={t}
              className="rounded-full border border-white/12 bg-black/60 px-3.5 py-1 text-xs font-mono text-white/70"
            >
              {t}
            </span>
          ))}
        </div>
      )}

      {/* CTA button */}
      <Link
        href={ctaHref}
        className="inline-flex items-center gap-2 rounded-full font-bold text-sm uppercase tracking-wider px-7 py-3.5 text-black self-start transition-all hover:scale-105 hover:shadow-2xl"
        style={{ backgroundColor: accentColor }}
      >
        <span>{ctaLabel}</span>
        <ArrowUpRightIcon className="w-4 h-4" />
      </Link>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      className="relative py-24 md:py-36 border-t border-white/10 bg-[#050507] overflow-hidden"
    >
      {/* Ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-[520px] h-[320px] rounded-full blur-[180px] opacity-10"
        style={{
          background: accentColor,
          left : reverse ? "auto" : "-80px",
          right: reverse ? "-80px" : "auto",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6 md:px-10">
        <div
          className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center"
        >
          {reverse ? (
            <>
              {textCol}
              {videoCol}
            </>
          ) : (
            <>
              {videoCol}
              {textCol}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

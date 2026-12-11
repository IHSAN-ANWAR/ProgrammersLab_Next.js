"use client";

import { useEffect, useRef, useState } from "react";
import { CASE_STUDIES } from "@/data/agencyData";
import { RevealDiv } from "@/components/ScrollMotion";
import { ArrowRightIcon, ArrowUpRightIcon, ServiceIcon } from "@/components/Icons";

const CATEGORIES = ["All", "Mobile Apps", "Web Solutions", "AI Systems", "Meta Ads"];

export default function HorizontalWorkShowcase({ onRequestSimilar }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const railSectionRef = useRef(null);
  const trackRef = useRef(null);
  const [scrollHintPct, setScrollHintPct] = useState(0);

  const filtered =
    selectedCategory === "All"
      ? CASE_STUDIES
      : CASE_STUDIES.filter((c) => c.category === selectedCategory);

  // Smooth scroll-linked horizontal translation when showing all items on desktop
  useEffect(() => {
    if (selectedCategory !== "All") return;

    const section = railSectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let currentX = 0;
    let targetX = 0;

    const computeTarget = () => {
      if (window.innerWidth < 1024 || reduce) {
        track.style.transform = "translate3d(0,0,0)";
        return 0;
      }
      const rect = section.getBoundingClientRect();
      const maxScroll = Math.max(1, section.offsetHeight - window.innerHeight);
      const scrolled = Math.min(maxScroll, Math.max(0, -rect.top));
      const progress = scrolled / maxScroll;
      setScrollHintPct(Math.round(progress * 100));

      const maxTranslate = Math.max(0, track.scrollWidth - window.innerWidth + 96);
      return -progress * maxTranslate;
    };

    const tick = () => {
      if (window.innerWidth < 1024 || reduce) {
        raf = 0;
        return;
      }
      currentX += (targetX - currentX) * 0.12;
      track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
      if (Math.abs(targetX - currentX) > 0.5) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const onScroll = () => {
      targetX = computeTarget();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    targetX = computeTarget();
    currentX = targetX;
    if (window.innerWidth >= 1024 && !reduce) {
      track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [selectedCategory]);

  return (
    <section
      id="work"
      className="relative bg-[#050507] border-t border-white/10"
    >
      {/* Header + Filter Controls */}
      <div className="mx-auto max-w-7xl px-6 md:px-10 pt-28 pb-12">
        <RevealDiv variant="up">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-white/75 mb-5">
                Selected Case Studies
              </span>
              <h2
                className="font-black uppercase tracking-tight text-white leading-[0.88]"
                style={{ fontSize: "clamp(2.8rem, 7.5vw, 7rem)" }}
              >
                SHIPPED WORK.
                <br />
                <span className="bg-gradient-to-r from-[#5f8bff] via-[#a855f7] to-[#22c55e] bg-clip-text text-transparent">
                  MEASURED ROI.
                </span>
              </h2>
            </div>

            {/* Category filter pills */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-4 py-2 text-xs md:text-sm font-semibold transition-all duration-200 ${
                      active
                        ? "bg-white text-black shadow-lg shadow-white/10"
                        : "border border-white/15 bg-white/5 text-white/70 hover:text-white hover:border-white/35"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </RevealDiv>
      </div>

      {/* Horizontal Scroll Rail on Desktop for "All", Animated Grid for Filtered or Mobile */}
      {selectedCategory === "All" ? (
        <div
          ref={railSectionRef}
          className="relative lg:h-[260vh]"
        >
          <div className="lg:sticky lg:top-0 lg:h-screen lg:flex lg:flex-col lg:justify-center lg:overflow-hidden py-8 lg:py-0">
            {/* Progress hint bar on desktop */}
            <div className="hidden lg:flex items-center justify-between max-w-7xl w-full mx-auto px-10 mb-6">
              <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.22em] text-white/45">
                <span>Scroll to glide case studies</span>
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </span>
              <div className="flex items-center gap-3">
                <div className="w-40 h-1 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#5f8bff] to-[#22c55e] transition-all duration-150"
                    style={{ width: `${Math.max(8, scrollHintPct)}%` }}
                  />
                </div>
                <span className="text-xs font-mono text-white/55 w-10 text-right">
                  {scrollHintPct}%
                </span>
              </div>
            </div>

            <div
              ref={trackRef}
              className="flex flex-col lg:flex-row gap-6 md:gap-8 px-6 md:px-10 lg:pl-16 lg:pr-24 will-change-transform"
            >
              {filtered.map((item, idx) => (
                <CaseStudyCard
                  key={item.id}
                  item={item}
                  index={idx}
                  wide
                  onRequestSimilar={onRequestSimilar}
                />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl px-6 md:px-10 pb-28">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filtered.map((item, idx) => (
              <RevealDiv key={item.id} variant="scale" delay={idx * 80}>
                <CaseStudyCard
                  item={item}
                  index={idx}
                  onRequestSimilar={onRequestSimilar}
                />
              </RevealDiv>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function CaseStudyCard({ item, index, wide = false, onRequestSimilar }) {
  return (
    <article
      className={`group relative flex flex-col justify-between rounded-[2rem] border border-white/10 bg-[#0b0c12] p-7 md:p-9 overflow-hidden transition-all duration-500 hover:border-white/30 hover:-translate-y-1.5 ${
        wide ? "w-full lg:w-[460px] xl:w-[500px] lg:flex-shrink-0 lg:min-h-[430px]" : "min-h-[390px]"
      }`}
    >
      {/* Gradient aura */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-60 group-hover:opacity-100 transition-opacity duration-500`}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3 mb-7">
          <span
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em]"
            style={{
              color: item.accent,
              borderColor: `${item.accent}45`,
              backgroundColor: `${item.accent}18`,
            }}
          >
            <ServiceIcon id={item.category} className="w-3.5 h-3.5" />
            <span>{item.category}</span>
          </span>
          <span className="font-mono text-xs text-white/40">
            0{index + 1} · {item.client}
          </span>
        </div>

        <div
          className="text-4xl md:text-5xl font-black tracking-tight mb-2"
          style={{ color: item.accent }}
        >
          {item.metric}
        </div>
        <div className="text-xs font-mono uppercase tracking-wider text-white/60 mb-6">
          {item.subMetric}
        </div>

        <h3 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mb-3">
          {item.title}
        </h3>

        <p className="text-sm md:text-base text-white/65 leading-relaxed">
          {item.summary}
        </p>
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-6 mt-8 border-t border-white/10">
        <div className="flex flex-wrap gap-2">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-black/50 border border-white/10 px-3 py-1 text-xs font-mono text-white/70"
            >
              {tag}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onRequestSimilar?.(item.category)}
          className="text-xs font-semibold uppercase tracking-wider text-white/80 hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <span>Build Similar</span>
          <ArrowUpRightIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
}

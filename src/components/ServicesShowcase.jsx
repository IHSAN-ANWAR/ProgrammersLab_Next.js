"use client";

import { useEffect, useRef, useState } from "react";
import { SERVICES } from "@/data/agencyData";
import { RevealDiv } from "@/components/ScrollMotion";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  ServiceIcon,
  StarFillIcon,
} from "@/components/Icons";

export default function ServicesShowcase({ onSelectService }) {
  const [services, setServices] = useState(SERVICES);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const cardRefs = useRef([]);

  useEffect(() => {
    fetch("/api/services")
      .then((res) => res.json())
      .then((data) => {
        if (data.ok && Array.isArray(data.services) && data.services.length > 0) {
          // Map API fields back to the shape the UI expects
          const mapped = data.services.map((svc, idx) => {
            const fallback = SERVICES[idx] || SERVICES[0];
            return {
              ...fallback,
              id: svc.slug || fallback.id,
              title: svc.title || fallback.title,
              description: svc.description || fallback.description,
              deliverables: Array.isArray(svc.deliverables)
                ? svc.deliverables
                : fallback.deliverables,
              accent: svc.accent_color || fallback.accent,
              accentSoft: fallback.accentSoft,
            };
          });
          setServices(mapped);
        }
      })
      .catch(() => {
        // Keep hardcoded SERVICES on error
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const observers = [];
    cardRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveIndex(idx);
            }
          });
        },
        { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [services]);

  const activeService = services[activeIndex] || services[0];

  const handleCardPointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const scrollToCard = (idx) => {
    setActiveIndex(idx);
    cardRefs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section
      id="services"
      className="relative bg-[#050507] py-28 md:py-40 border-t border-white/10"
    >
      {/* Ambient radial glow matching active service */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-32 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full blur-[160px] transition-colors duration-700 opacity-25"
        style={{ background: activeService.accent }}
      />

      <div className="relative mx-auto max-w-7xl px-6 md:px-10">
        {/* Section Heading */}
        <RevealDiv variant="up" className="mb-16 md:mb-24">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-white/75 mb-6">
                <span
                  className="h-2 w-2 rounded-full transition-colors duration-500"
                  style={{ backgroundColor: activeService.accent }}
                />
                Core Capabilities
              </span>
              <h2
                className="font-black uppercase tracking-tight text-white leading-[0.88]"
                style={{ fontSize: "clamp(2.8rem, 7.5vw, 7.2rem)" }}
              >
                MOBILE. WEB.
                <br />
                <span className="text-stroke-white">AI &amp; DIGITAL</span>
                <br />
                SOLUTIONS.
              </h2>
            </div>

            <p className="max-w-md text-base md:text-lg text-white/65 leading-relaxed">
              As a full-stack software house in Pakistan, we engineer scalable{" "}
              <span className="text-white font-semibold">Mobile Apps</span>,
              SEO-ready{" "}
              <span className="text-white font-semibold">Web Solutions</span>,
              intelligent{" "}
              <span className="text-white font-semibold">AI Services</span>, and
              targeted{" "}
              <span className="text-white font-semibold">Digital Marketing</span>{" "}
              under one roof.
            </p>
          </div>
        </RevealDiv>

        {/* Sticky Split Layout */}
        <div className={`grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start${loading ? " opacity-50 pointer-events-none" : ""}`}>
          {/* Sticky Left Stage */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            {/* Quick-jump Service Index */}
            <div className="rounded-3xl border border-white/10 bg-[#0b0c11]/90 backdrop-blur-xl p-6 md:p-7 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-mono uppercase tracking-[0.2em] text-white/45">
                  Active Pillar
                </span>
                <span
                  className="text-xs font-mono uppercase tracking-widest px-2.5 py-1 rounded-full border"
                  style={{
                    color: activeService.accent,
                    borderColor: `${activeService.accent}45`,
                    backgroundColor: activeService.accentSoft,
                  }}
                >
                  {activeService.num} / 04
                </span>
              </div>

              <div className="space-y-2 mb-8">
                {services.map((svc, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => scrollToCard(idx)}
                      className={`w-full text-left flex items-center justify-between px-4 py-3 rounded-2xl transition-all duration-300 ${
                        isActive
                          ? "bg-white/10 text-white border border-white/15"
                          : "text-white/45 hover:text-white/80 hover:bg-white/5 border border-transparent"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 border border-white/10 transition-colors"
                          style={{ color: isActive ? svc.accent : "rgba(255,255,255,0.55)" }}
                        >
                          <ServiceIcon id={svc.id} className="w-4 h-4" />
                        </span>
                        <span className="font-mono text-xs transition-colors" style={{ color: isActive ? svc.accent : undefined }}>
                          {svc.num}
                        </span>
                        <span className="font-semibold text-sm md:text-base tracking-tight">
                          {svc.title}
                        </span>
                      </span>
                      <ArrowRightIcon
                        className={`w-4 h-4 transition-all duration-300 ${
                          isActive ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Telemetry Preview Widget */}
              <div className="rounded-2xl border border-white/10 bg-black/70 p-5 transition-all duration-500">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-white/50">
                    {activeService.telemetry.badge}
                  </span>
                  <span
                    className="h-2 w-2 rounded-full animate-pulse"
                    style={{ backgroundColor: activeService.accent }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div>
                    <div
                      className="flex items-center gap-1.5 text-3xl md:text-4xl font-black tracking-tight transition-colors duration-300"
                      style={{ color: activeService.accent }}
                    >
                      <span>{activeService.telemetry.primaryMetric}</span>
                      {activeService.id === "mobile-apps" && (
                        <StarFillIcon className="w-6 h-6" />
                      )}
                    </div>
                    <div className="text-xs text-white/55 mt-1">
                      {activeService.telemetry.primaryLabel}
                    </div>
                  </div>
                  <div>
                    <div className="text-3xl md:text-4xl font-black tracking-tight text-white">
                      {activeService.telemetry.secondaryMetric}
                    </div>
                    <div className="text-xs text-white/55 mt-1">
                      {activeService.telemetry.secondaryLabel}
                    </div>
                  </div>
                </div>

                {/* Animated Sparkline Bars */}
                <div className="flex items-end gap-2 h-16 pt-2">
                  {activeService.telemetry.bars.map((val, i) => (
                    <div
                      key={`${activeService.id}-bar-${i}`}
                      className="flex-1 rounded-t-md transition-all duration-500"
                      style={{
                        height: `${val}%`,
                        background: `linear-gradient(to top, ${activeService.accent}35, ${activeService.accent})`,
                      }}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-white/45 mt-3">
                  {activeService.telemetry.caption}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Large Scroll-Triggered Service Cards */}
          <div className="lg:col-span-7 space-y-8 md:space-y-12">
            {services.map((svc, idx) => (
              <div
                key={svc.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
              >
                <RevealDiv variant="up" delay={idx * 60}>
                  <article
                    onMouseMove={handleCardPointerMove}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b0c12] p-7 md:p-11 transition-all duration-500 hover:border-white/25 hover:-translate-y-1"
                    style={{
                      backgroundImage:
                        "radial-gradient(480px circle at var(--mx, 50%) var(--my, 0%), rgba(255,255,255,0.06), transparent 65%)",
                    }}
                  >
                    {/* Top row */}
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-white/5"
                          style={{ color: svc.accent }}
                        >
                          <ServiceIcon id={svc.id} className="w-5 h-5" />
                        </span>
                        <span className="text-xs font-mono uppercase tracking-[0.22em] text-white/55">
                          {svc.eyebrow}
                        </span>
                      </div>
                      <span
                        className="text-5xl md:text-6xl font-black leading-none select-none opacity-35 group-hover:opacity-90 transition-opacity duration-500"
                        style={{ color: svc.accent }}
                      >
                        {svc.num}
                      </span>
                    </div>

                    {/* Huge Service Title */}
                    <h3
                      className="font-black uppercase tracking-tight text-white leading-[0.95] mb-4"
                      style={{ fontSize: "clamp(2rem, 4vw, 3.6rem)" }}
                    >
                      {svc.title}
                    </h3>

                    <p
                      className="text-lg md:text-xl font-semibold mb-4"
                      style={{ color: svc.accent }}
                    >
                      {svc.headline}
                    </p>

                    <p className="text-white/65 text-base leading-relaxed mb-8 max-w-2xl">
                      {svc.description}
                    </p>

                    {/* Deliverables */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                      {svc.deliverables.map((item) => (
                        <div
                          key={item}
                          className="flex items-start gap-3 rounded-2xl border border-white/8 bg-white/[0.025] px-4 py-3 text-sm text-white/85"
                        >
                          <span
                            className="mt-0.5 flex-shrink-0"
                            style={{ color: svc.accent }}
                          >
                            <CheckIcon className="w-4 h-4" />
                          </span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    {/* Stack Pills & Action */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pt-6 border-t border-white/10">
                      <div className="flex flex-wrap gap-2">
                        {svc.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-white/12 bg-black/50 px-3 py-1 text-xs font-mono text-white/70"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectService?.(svc.title)}
                        className="inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold text-black bg-white hover:bg-white/90 transition-all duration-200 group-hover:scale-[1.03] cursor-pointer"
                      >
                        <span>Launch {svc.num}</span>
                        <ArrowUpRightIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                </RevealDiv>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DETAILED_SERVICES } from "@/data/agencyData";
import {
  KineticWordReveal,
  RevealDiv,
  ScrollProgressBar,
} from "@/components/ScrollMotion";
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  CheckIcon,
  ClockIcon,
  ServiceIcon,
  TrendChartIcon,
} from "@/components/Icons";
import StudioFooter from "@/components/StudioFooter";
import VideoSlideSection from "@/components/VideoSlideSection";

const SERVICE_FILTERS = [
  "All Services",
  "Mobile App Services",
  "Web Solutions",
  "AI Systems",
  "Digital Marketing",
  "Meta Ads",
];

export default function ServicesPageClient() {
  const [activeFilter, setActiveFilter] = useState("All Services");
  const [backendServices, setBackendServices] = useState([]);

  useEffect(() => {
    fetch("/api/services")
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.services)) {
          setBackendServices(res.services);
        }
      })
      .catch(() => {});
  }, []);

  const visibleServices =
    activeFilter === "All Services"
      ? DETAILED_SERVICES
      : DETAILED_SERVICES.filter((s) => s.category === activeFilter);

  const metaAdsService = DETAILED_SERVICES.find((s) => s.id === "meta-ads");

  return (
    <div className="min-h-screen bg-[#050507] text-white">
      <ScrollProgressBar />

      {/* ── Giant Editorial Hero ─────────────────────────────────────────── */}
      <section className="relative pt-28 pb-20 md:pt-36 lg:pt-44 md:pb-28 bg-studio-grid overflow-hidden" style={{ marginTop: "80px" }}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[380px] rounded-full bg-[#5f8bff]/20 blur-[160px]"
        />

        <div className="relative mx-auto max-w-7xl px-6 md:px-10">
          <RevealDiv variant="up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-white/80 mb-7">
              <span className="h-2 w-2 rounded-full bg-[#5f8bff]" />
              Software House in Pakistan · Mobile, Web &amp; AI
            </span>

            <h1
              className="font-black uppercase tracking-tight text-white leading-[0.88] mb-8"
              style={{ fontSize: "clamp(3rem, 9.2vw, 9.2rem)" }}
            >
              MOBILE. WEB.
              <br />
              AI.{" "}
              <span className="bg-gradient-to-r from-[#5f8bff] via-[#a855f7] to-[#f97316] bg-clip-text text-transparent">
                GROWTH.
              </span>
            </h1>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <p className="max-w-2xl text-base md:text-xl text-white/70 leading-relaxed">
                Pakistan&apos;s full-cycle software development company:
                native-speed <span className="text-white font-semibold">Mobile App Development</span>,
                SEO-ready <span className="text-white font-semibold">Web Solutions</span>,
                custom <span className="text-white font-semibold">AI Services &amp; Automation</span>,
                and targeted <span className="text-white font-semibold">Digital Marketing</span>{" "}
                built to rank and convert.
              </p>

              <div className="flex flex-wrap gap-3">
                <a
                  href="#services-list"
                  className="inline-flex items-center gap-2 rounded-full bg-white text-black font-bold text-xs md:text-sm uppercase tracking-wider px-6 py-3.5 hover:bg-white/90 transition"
                >
                  <span>Explore All 5 Pillars</span>
                  <ArrowDownIcon className="w-4 h-4" />
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 text-white font-bold text-xs md:text-sm uppercase tracking-wider px-6 py-3.5 hover:border-white/40 transition"
                >
                  <span>Book Strategy Call</span>
                  <ArrowUpRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </RevealDiv>
        </div>
      </section>

      {/* ── Kinetic Manifesto Strip ──────────────────────────────────────── */}
      <section className="border-t border-b border-white/10 py-16 md:py-24 bg-black/50">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <KineticWordReveal
            text="PAKISTAN'S ENGINEERING STUDIO FOR MOBILE APPS, WEB SOLUTIONS, AI AUTOMATION & DIGITAL GROWTH."
            highlightWords={["PAKISTAN'S", "MOBILE", "APPS,", "WEB", "SOLUTIONS,", "AI", "DIGITAL"]}
            className="font-black uppercase tracking-tight leading-[0.94] text-[clamp(2rem,5.2vw,4.8rem)]"
          />
        </div>
      </section>

      {/* ── SEO Video Section: slides in from LEFT ───────────────────────── */}
      <VideoSlideSection
        videoSrc="/seo.mp4"
        badge="SEO · Search Engine Domination"
        heading={
          <>
            RANK #1.
            <br />
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: "linear-gradient(90deg, #22c55e, #5f8bff)" }}
            >
              OWN GOOGLE.
            </span>
          </>
        }
        sub="We engineer technical SEO from the ground up — Core Web Vitals, schema markup, on-page architecture, and high-authority link building — so your business outranks competitors and compounds organic traffic month over month."
        tags={["Technical SEO Audit","Core Web Vitals","Schema Markup","On-Page Optimization","Link Building","Google Analytics 4","Search Console","Local SEO"]}
        ctaLabel="Dominate Search Results"
        ctaHref="/contact?service=SEO"
        accentColor="#22c55e"
        reverse={false}
        stats={[{ value: "3x", label: "Avg. Organic Traffic Lift" },{ value: "Top 3", label: "Keyword Rankings Goal" }]}
      />

      {/* ── Web Dev Video Section: text LEFT, video RIGHT ─────────────── */}
      <VideoSlideSection
        videoSrc="/website.mp4"
        badge="Web Solutions · Next.js Development"
        heading={
          <>
            WEB THAT
            <br />
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: "linear-gradient(90deg, #5f8bff, #a855f7)" }}
            >
              CONVERTS.
            </span>
          </>
        }
        sub="From lightning-fast Next.js storefronts to complex SaaS platforms — we build pixel-perfect, server-side-rendered web applications wired for SEO, speed, and conversion from day one."
        tags={["Next.js 15","React","Tailwind CSS","Node.js","PostgreSQL","REST & GraphQL APIs","Vercel / Hostinger","Conversion Optimized"]}
        ctaLabel="Build My Web Platform"
        ctaHref="/contact?service=Web%20Solutions"
        accentColor="#5f8bff"
        reverse={true}
        stats={[{ value: "< 1s", label: "Avg. Load Time Target" },{ value: "99.9%", label: "Production Uptime" }]}
      />

      {/* ── Filterable Detailed Services Stack ───────────────────────────── */}
      <section id="services-list" className="py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <RevealDiv variant="up" className="mb-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {SERVICE_FILTERS.map((tab) => {
                  const active = activeFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveFilter(tab)}
                      className={`rounded-full px-4 py-2 text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                        active
                          ? "bg-white text-black shadow-lg shadow-white/10"
                          : "border border-white/15 bg-white/5 text-white/70 hover:text-white hover:border-white/35"
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
              <span className="text-xs font-mono uppercase tracking-widest text-white/45">
                Showing {visibleServices.length} Service{visibleServices.length > 1 ? "s" : ""}
              </span>
            </div>
          </RevealDiv>

          <div className="space-y-8">
            {visibleServices.map((svc, idx) => (
              <RevealDiv key={svc.id} variant="up" delay={idx * 70}>
                <article
                  id={svc.id}
                  className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b0c12] p-7 md:p-11 hover:border-white/25 transition-all duration-500"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-[120px] opacity-20 group-hover:opacity-35 transition-opacity"
                    style={{ background: svc.accent }}
                  />

                  <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left info */}
                    <div className="lg:col-span-7">
                      <div className="flex items-center gap-3 mb-6">
                        <span
                          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/5"
                          style={{ color: svc.accent }}
                        >
                          <ServiceIcon id={svc.id} className="w-5 h-5" />
                        </span>
                        <div>
                          <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/50">
                            {svc.num} {"//"} {svc.category}
                          </div>
                          <div
                            className="text-xs font-semibold"
                            style={{ color: svc.accent }}
                          >
                            {svc.outcome}
                          </div>
                        </div>
                      </div>

                      <h2
                        className="font-black uppercase tracking-tight text-white leading-[0.94] mb-4"
                        style={{ fontSize: "clamp(2rem, 4.2vw, 3.6rem)" }}
                      >
                        {svc.title}
                      </h2>

                      <p
                        className="text-base md:text-lg font-semibold mb-4"
                        style={{ color: svc.accent }}
                      >
                        {svc.tagline}
                      </p>

                      <p className="text-white/65 text-base leading-relaxed mb-7 max-w-2xl">
                        {svc.summary}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {svc.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-white/12 bg-black/60 px-3.5 py-1 text-xs font-mono text-white/75"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Right deliverables & CTA */}
                    <div className="lg:col-span-5 rounded-3xl border border-white/10 bg-black/55 p-6 md:p-7 space-y-5">
                      <div className="flex items-center justify-between text-xs font-mono uppercase tracking-widest text-white/55">
                        <span>Key Deliverables</span>
                        <span className="inline-flex items-center gap-1.5 text-white/80">
                          <ClockIcon className="w-3.5 h-3.5" style={{ color: svc.accent }} />
                          {svc.timeline}
                        </span>
                      </div>

                      <ul className="space-y-3">
                        {svc.highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-3 text-sm text-white/85"
                          >
                            <span
                              className="mt-0.5 flex-shrink-0"
                              style={{ color: svc.accent }}
                            >
                              <CheckIcon className="w-4 h-4" />
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-4 border-t border-white/10">
                        <Link
                          href={`/contact?service=${encodeURIComponent(svc.title)}`}
                          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white text-black font-bold text-xs md:text-sm uppercase tracking-wider py-3.5 hover:bg-white/90 transition"
                        >
                          <span>Start {svc.category}</span>
                          <ArrowUpRightIcon className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              </RevealDiv>
            ))}
          </div>
        </div>
      </section>

      {/* ── Dedicated Meta Ads Spotlight Banner ──────────────────────────── */}
      {metaAdsService && (
        <section className="py-20 md:py-28 border-t border-white/10 bg-gradient-to-b from-[#0b0c12] to-[#050507]">
          <div className="mx-auto max-w-7xl px-6 md:px-10">
            <RevealDiv variant="clip">
              <div className="relative overflow-hidden rounded-[2.2rem] border border-orange-500/30 bg-[#0d0e15] p-8 md:p-14">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-orange-500/20 blur-[140px]"
                />
                <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                  <div className="lg:col-span-7">
                    <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/35 bg-orange-500/10 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.2em] text-orange-300 mb-6">
                      <TrendChartIcon className="w-3.5 h-3.5" />
                      Meta Ads Performance Desk
                    </span>
                    <h2
                      className="font-black uppercase tracking-tight text-white leading-[0.9] mb-5"
                      style={{ fontSize: "clamp(2.4rem, 5.5vw, 4.8rem)" }}
                    >
                      FACEBOOK &amp; INSTAGRAM
                      <br />
                      <span className="text-orange-400">META ADS ENGINE.</span>
                    </h2>
                    <p className="text-white/70 text-base md:text-lg leading-relaxed max-w-2xl mb-7">
                      Pairing our software engineering with Meta Ads gives you an
                      unfair advantage: ultra-fast landing pages, server-side
                      Conversions API (CAPI) tracking, and weekly creative testing
                      engineered to maximize ROAS and lower CPA.
                    </p>
                    <Link
                      href="/contact?service=Meta%20Ads"
                      className="inline-flex items-center gap-2 rounded-full bg-orange-500 hover:bg-orange-400 text-black font-bold text-sm uppercase tracking-wider px-7 py-3.5 transition"
                    >
                      <span>Scale With Meta Ads</span>
                      <ArrowUpRightIcon className="w-4 h-4" />
                    </Link>
                  </div>

                  <div className="lg:col-span-5 grid grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-white/10 bg-black/60 p-5">
                      <div className="text-3xl md:text-4xl font-black text-orange-400">
                        4.8x
                      </div>
                      <div className="text-xs text-white/60 mt-1">
                        Blended Client ROAS
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/60 p-5">
                      <div className="text-3xl md:text-4xl font-black text-white">
                        -38%
                      </div>
                      <div className="text-xs text-white/60 mt-1">
                        Cost Per Acquisition
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/60 p-5 col-span-2">
                      <div className="text-lg font-bold text-white mb-1">
                        Pixel + Conversions API (CAPI) Included
                      </div>
                      <div className="text-xs text-white/55">
                        Direct server-side event matching built straight into your Next.js &amp; mobile backend.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </RevealDiv>
          </div>
        </section>
      )}

      {backendServices.length > 0 && (
        <section className="py-16 border-t border-white/10 bg-[#07080d]">
          <div className="mx-auto max-w-7xl px-6 md:px-10">
            <div className="mb-10">
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#5f8bff]">
                Live Studio Offerings · Managed via Admin Panel
              </span>
              <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tight text-white mt-2">
                Active Backend Services
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {backendServices.map((svc) => (
                <div
                  key={svc.id}
                  className="rounded-3xl border border-white/10 bg-[#0b0d14] p-6 flex flex-col justify-between hover:border-[#5f8bff]/40 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: svc.accent_color || "#5f8bff" }}
                      />
                      <span className="text-[11px] font-mono uppercase tracking-wider text-white/45">
                        {svc.slug}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white">{svc.title}</h3>
                    {svc.tagline && (
                      <p className="text-xs font-semibold text-[#5f8bff] mt-1">{svc.tagline}</p>
                    )}
                    <p className="text-sm text-white/65 mt-3 leading-relaxed">
                      {svc.description}
                    </p>
                    {Array.isArray(svc.deliverables) && svc.deliverables.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {svc.deliverables.map((d, idx) => (
                          <span
                            key={idx}
                            className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-white/70"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <Link
                    href={`/contact?service=${encodeURIComponent(svc.title)}`}
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 hover:bg-white hover:text-black text-white text-xs font-bold uppercase tracking-wider py-3 transition"
                  >
                    <span>Request Proposal</span>
                    <ArrowUpRightIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <StudioFooter />
    </div>
  );
}

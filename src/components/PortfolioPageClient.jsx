"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  PORTFOLIO_BUSINESS_SCALE,
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_JOURNEY,
  PORTFOLIO_PROJECTS,
} from "@/data/agencyData";
import { RevealDiv, ScrollProgressBar } from "@/components/ScrollMotion";
import {
  ArrowUpRightIcon,
  BriefcaseIcon,
  SparkleIcon,
  TrendChartIcon,
} from "@/components/Icons";
import StudioFooter from "@/components/StudioFooter";

const CATEGORY_IMAGE_POOL = {
  "Mobile Apps": [
    "/images/portfolio/mobile-showcase.jpg",
    "/images/portfolio/mobile-showcase-alt.jpg",
  ],
  "Web & SaaS": [
    "/images/portfolio/web-saas-showcase.jpg",
    "/images/portfolio/growth-ecom-showcase.jpg",
  ],
  "AI & Automation": [
    "/images/portfolio/ai-automation-showcase.jpg",
    "/images/portfolio/ai-automation-alt.jpg",
  ],
  "Meta Ads & Growth": [
    "/images/portfolio/growth-ecom-showcase.jpg",
    "/images/portfolio/web-saas-showcase.jpg",
  ],
  "E-Commerce": [
    "/images/portfolio/growth-ecom-showcase.jpg",
    "/images/portfolio/mobile-showcase.jpg",
  ],
  "FinTech & Enterprise": [
    "/images/portfolio/web-saas-showcase.jpg",
    "/images/portfolio/ai-automation-showcase.jpg",
  ],
};

function getProjectImage(project, idx) {
  const pool = CATEGORY_IMAGE_POOL[project.category] || [
    "/images/portfolio/web-saas-showcase.jpg",
  ];
  return pool[idx % pool.length];
}

export default function PortfolioPageClient() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [portfolioProjects, setPortfolioProjects] = useState(PORTFOLIO_PROJECTS);
  const [portfolioCategories, setPortfolioCategories] = useState(PORTFOLIO_CATEGORIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      fetch("/api/portfolio/categories").then((r) => r.json()),
      fetch("/api/portfolio").then((r) => r.json()),
    ])
      .then(([catData, portData]) => {
        if (cancelled) return;

        if (catData.ok && Array.isArray(catData.categories) && catData.categories.length > 0) {
          // Prepend the "All" meta-entry the UI expects
          const mapped = [
            { id: "All", label: "All Projects", accent: "#5f8bff" },
            ...catData.categories.map((c) => ({
              id: c.name,
              label: c.name,
              accent: c.accent_color || "#5f8bff",
            })),
          ];
          setPortfolioCategories(mapped);
        }

        if (portData.ok && Array.isArray(portData.portfolio) && portData.portfolio.length > 0) {
          const mapped = portData.portfolio.map((item, idx) => ({
            id: item.slug || String(item.id),
            num: String(idx + 1).padStart(2, "0"),
            year: item.created_at ? String(new Date(item.created_at).getFullYear()) : "2025",
            category: item.category_name || item.category_id || "Web & SaaS",
            scale: "",
            client: item.client || "",
            title: item.title,
            summary: item.description || "",
            deliverables: Array.isArray(item.tags_json) ? item.tags_json : [],
            metric: item.metric || "",
            subMetric: item.sub_metric || "",
            accent: item.accent_color || "#5f8bff",
            image_url: item.image_url || null,
          }));
          setPortfolioProjects(mapped);
        }
      })
      .catch(() => {
        // Keep hardcoded fallbacks on error
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Compute exact project counts per category
  const categoryCounts = useMemo(() => {
    const counts = { All: portfolioProjects.length };
    for (const p of portfolioProjects) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [portfolioProjects]);

  const visibleProjects = useMemo(() => {
    if (selectedCategory === "All") return portfolioProjects;
    return portfolioProjects.filter((p) => p.category === selectedCategory);
  }, [selectedCategory, portfolioProjects]);

  const maxCategoryCount = useMemo(() => {
    return Math.max(
      1,
      ...portfolioCategories.filter((c) => c.id !== "All").map(
        (c) => categoryCounts[c.id] || 0
      )
    );
  }, [categoryCounts, portfolioCategories]);

  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    const el = document.getElementById("portfolio-feed");
    if (el && window.innerWidth < 1024) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white">
      <ScrollProgressBar />

      {/* ── Hero Header ─────────────────────────────────────────────────── */}
      <section className="relative pt-36 pb-16 md:pt-44 md:pb-20 bg-studio-grid overflow-hidden border-b border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[380px] rounded-full bg-[#5f8bff]/20 blur-[160px]"
        />

        <div className="relative mx-auto max-w-7xl px-6 md:px-10">
          <RevealDiv variant="up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-white/80 mb-6">
              <BriefcaseIcon className="w-4 h-4 text-[#5f8bff]" />
              Selected Work · {portfolioProjects.length} Featured Builds
            </span>

            <h1
              className="font-black uppercase tracking-tight text-white leading-[0.88] mb-6"
              style={{ fontSize: "clamp(3rem, 8.5vw, 8.2rem)" }}
            >
              SHIPPED AT{" "}
              <span className="bg-gradient-to-r from-[#5f8bff] via-[#a855f7] to-[#22c55e] bg-clip-text text-transparent">
                SCALE.
              </span>
            </h1>

            <p className="max-w-2xl text-base md:text-xl text-white/70 leading-relaxed">
              Explore our category-wise portfolio across Mobile Apps, Web &amp; SaaS,
              Autonomous AI, Meta Ads, E-Commerce, and Enterprise FinTech — paired
              with live client business-scale analytics.
            </p>
          </RevealDiv>
        </div>
      </section>

      {/* ── What We Have Done So Far — Our Successful Journey ──────────── */}
      <section className="py-14 md:py-20 border-b border-white/10 bg-black/40">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <RevealDiv variant="up" className="mb-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-[11px] font-mono uppercase tracking-[0.22em] text-emerald-400 mb-3">
                  What We Have Done So Far
                </span>
                <h2
                  className="font-black uppercase tracking-tight text-white leading-[0.92]"
                  style={{ fontSize: "clamp(1.9rem, 4vw, 3.4rem)" }}
                >
                  OUR SUCCESSFUL{" "}
                  <span className="bg-gradient-to-r from-[#5f8bff] to-emerald-400 bg-clip-text text-transparent">
                    JOURNEY.
                  </span>
                </h2>
              </div>
              <p className="max-w-md text-sm text-white/60 leading-relaxed">
                From our first mobile builds in 2021 to 57+ global clients and $18M+
                in tracked GMV — every milestone shaped how we engineer and scale.
              </p>
            </div>
          </RevealDiv>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PORTFOLIO_JOURNEY.map((step, idx) => (
              <RevealDiv key={step.year} variant="up" delay={idx * 70}>
                <div className="h-full rounded-[1.5rem] border border-white/10 bg-[#0b0c12] p-6 flex flex-col justify-between hover:border-white/25 transition-colors">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span
                        className="rounded-full border px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wider"
                        style={{
                          color: step.accent,
                          borderColor: `${step.accent}45`,
                          backgroundColor: `${step.accent}18`,
                        }}
                      >
                        {step.year}
                      </span>
                      <span className="text-xs font-mono text-white/40">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-white tracking-tight mb-2">
                      {step.title}
                    </h3>
                    <p className="text-xs md:text-sm text-white/65 leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                  <div
                    className="mt-5 pt-4 border-t border-white/10 text-xs font-mono font-bold uppercase tracking-wider"
                    style={{ color: step.accent }}
                  >
                    {step.stat}
                  </div>
                </div>
              </RevealDiv>
            ))}
          </div>
        </div>
      </section>

      {/* ── Main Split Layout: Sticky Left Sidebar + Scroll-Effect Feed ── */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* ── LEFT SIDEBAR (Sticky on Desktop) ─────────────────────── */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
              {/* 1. Category-Wise Project Breakdown */}
              <div className="rounded-[1.75rem] border border-white/10 bg-[#0b0c12] p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#5f8bff]">
                      Categories
                    </span>
                    <h2 className="text-lg font-black uppercase tracking-tight text-white mt-0.5">
                      Projects By Track
                    </h2>
                  </div>
                  <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-mono text-white/80">
                    {portfolioProjects.length} Total
                  </span>
                </div>

                <div className={`space-y-2${loading ? " opacity-50 pointer-events-none" : ""}`}>
                  {portfolioCategories.map((cat) => {
                    const count = categoryCounts[cat.id] || 0;
                    const active = selectedCategory === cat.id;
                    const pct =
                      cat.id === "All"
                        ? 100
                        : Math.round((count / portfolioProjects.length) * 100);

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleCategorySelect(cat.id)}
                        className={[
                          "w-full text-left rounded-2xl border px-4 py-3 transition-all duration-200 cursor-pointer",
                          active
                            ? "border-white/30 bg-white/[0.08] shadow-lg"
                            : "border-white/[0.06] bg-black/30 hover:border-white/20 hover:bg-white/[0.04]",
                        ].join(" ")}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                              style={{ backgroundColor: cat.accent }}
                            />
                            <span
                              className={`text-sm font-semibold truncate ${
                                active ? "text-white" : "text-white/75"
                              }`}
                            >
                              {cat.label}
                            </span>
                          </div>
                          <span
                            className="rounded-full px-2.5 py-0.5 text-xs font-mono font-bold flex-shrink-0"
                            style={{
                              backgroundColor: `${cat.accent}22`,
                              color: cat.accent,
                            }}
                          >
                            {count}
                          </span>
                        </div>

                        {/* Proportional micro-bar */}
                        <div className="mt-2.5 h-1 w-full rounded-full bg-white/[0.06] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: cat.accent,
                              opacity: active ? 1 : 0.55,
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Business Scale & Client Impact Chart */}
              <div className="rounded-[1.75rem] border border-white/10 bg-[#0b0c12] p-6 shadow-2xl space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.2em] text-emerald-400">
                      <TrendChartIcon className="w-3.5 h-3.5" />
                      Client Telemetry
                    </span>
                    <h2 className="text-lg font-black uppercase tracking-tight text-white mt-0.5">
                      Business Scale Chart
                    </h2>
                  </div>
                  <span className="text-xs font-mono text-white/50">57 Clients</span>
                </div>

                {/* Tiered Client Scale Bars */}
                <div className="space-y-4">
                  {PORTFOLIO_BUSINESS_SCALE.map((item) => (
                    <div key={item.tier} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-white/90">
                          {item.tier}
                        </span>
                        <span className="font-mono text-white/65">
                          {item.clients} clients · {item.percentage}%
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${item.percentage}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                      <div className="text-[11px] font-mono text-white/45">
                        {item.revenueImpact}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Category Volume Vertical Bar Chart */}
                <div className="pt-5 border-t border-white/10">
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-widest text-white/50 mb-4">
                    <span>Output By Category</span>
                    <span>Projects</span>
                  </div>
                  <div className="grid grid-cols-6 gap-2 items-end h-28 pt-2">
                    {portfolioCategories.filter((c) => c.id !== "All").map(
                      (cat) => {
                        const count = categoryCounts[cat.id] || 0;
                        const heightPct = Math.max(
                          18,
                          Math.round((count / maxCategoryCount) * 100)
                        );
                        const isSelected = selectedCategory === cat.id;

                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => handleCategorySelect(cat.id)}
                            title={`${cat.label}: ${count} projects`}
                            className="group flex flex-col items-center justify-end h-full gap-1.5 cursor-pointer"
                          >
                            <span className="text-[10px] font-mono text-white/65 group-hover:text-white">
                              {count}
                            </span>
                            <div className="w-full flex-1 flex items-end rounded-lg bg-white/[0.04] p-0.5">
                              <div
                                className="w-full rounded-md transition-all duration-500 group-hover:opacity-100"
                                style={{
                                  height: `${heightPct}%`,
                                  backgroundColor: cat.accent,
                                  opacity:
                                    selectedCategory === "All" || isSelected
                                      ? 0.95
                                      : 0.35,
                                }}
                              />
                            </div>
                            <span className="text-[9px] font-mono text-white/45 truncate w-full text-center">
                              {cat.label.split(" ")[0]}
                            </span>
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>
            </aside>

            {/* ── RIGHT FEED (Scroll-Triggered Project Showcase) ───────── */}
            <div id="portfolio-feed" className="lg:col-span-8 space-y-6">
              {/* Feed Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0b0c12]/80 px-5 py-4">
                <div className="flex items-center gap-3">
                  <SparkleIcon className="w-4 h-4 text-[#5f8bff]" />
                  <span className="text-sm font-semibold text-white">
                    Showing{" "}
                    <span className="text-[#5f8bff] font-mono">
                      {visibleProjects.length}
                    </span>{" "}
                    {selectedCategory === "All"
                      ? "Projects Across All Categories"
                      : `${selectedCategory} Projects`}
                  </span>
                </div>
                {selectedCategory !== "All" && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("All")}
                    className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider text-white/80 hover:text-white hover:border-white/35 transition cursor-pointer"
                  >
                    Show All ({portfolioProjects.length})
                  </button>
                )}
              </div>

              {/* Project Cards with Scroll Reveal Effect */}
              <div className={`space-y-6${loading ? " opacity-50 pointer-events-none" : ""}`}>
                {visibleProjects.map((project, idx) => (
                  <RevealDiv
                    key={project.id}
                    variant="up"
                    delay={(idx % 3) * 60}
                  >
                    <article className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b0c12] p-6 md:p-8 hover:border-white/25 hover:-translate-y-1 transition-all duration-300 shadow-xl">
                      {/* Ambient top-right accent glow */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full blur-[90px] opacity-25 group-hover:opacity-45 transition-opacity"
                        style={{ backgroundColor: project.accent }}
                      />

                      <div className="relative space-y-6">
                        {/* Project Preview Image */}
                        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-black/60">
                          <Image
                            src={getProjectImage(project, idx)}
                            alt={`${project.title} — ${project.category} preview`}
                            fill
                            sizes="(max-width: 1024px) 100vw, 66vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0c12] via-transparent to-black/25"
                          />
                          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                            <span
                              className="rounded-full border backdrop-blur-md px-3 py-1 text-[11px] font-mono uppercase tracking-wider"
                              style={{
                                color: project.accent,
                                borderColor: `${project.accent}55`,
                                backgroundColor: "rgba(5,5,7,0.75)",
                              }}
                            >
                              {project.category}
                            </span>
                            <span className="rounded-full border border-white/15 bg-black/70 backdrop-blur-md px-3 py-1 text-[11px] font-mono text-white/80">
                              #{project.num} · {project.year}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                          <div className="space-y-4 flex-1">
                            {/* Top Meta Row */}
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-mono text-white/70">
                                {project.scale}
                              </span>
                              <span className="text-xs font-mono uppercase tracking-widest text-white/45">
                                Client: {project.client}
                              </span>
                            </div>

                            {/* Title */}
                            <h3 className="text-2xl md:text-3xl font-black tracking-tight text-white">
                              {project.title}
                            </h3>

                            {/* Summary */}
                            <p className="text-sm md:text-base text-white/70 leading-relaxed max-w-2xl">
                              {project.summary}
                            </p>

                            {/* Deliverables / Tech Stack */}
                            <div className="flex flex-wrap gap-2 pt-1">
                              {project.deliverables.map((item) => (
                                <span
                                  key={item}
                                  className="rounded-full border border-white/10 bg-black/50 px-3 py-1 text-xs text-white/75"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Right Metric & CTA Column */}
                          <div className="md:w-56 flex-shrink-0 flex flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-black/45 p-5">
                            <div>
                              <div className="text-[10px] font-mono uppercase tracking-widest text-white/45 mb-1">
                                Verified Outcome
                              </div>
                              <div
                                className="text-2xl font-black tracking-tight"
                                style={{ color: project.accent }}
                              >
                                {project.metric}
                              </div>
                              <div className="text-xs text-white/60 mt-1">
                                {project.subMetric}
                              </div>
                            </div>

                            <Link
                              href="/contact"
                              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider px-4 py-3 hover:bg-white/90 transition"
                            >
                              <span>Build Similar</span>
                              <ArrowUpRightIcon className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  </RevealDiv>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <StudioFooter />
    </div>
  );
}

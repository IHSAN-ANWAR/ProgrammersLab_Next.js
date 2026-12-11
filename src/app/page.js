"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import ScrollExpand from "@/components/ScrollExpand";
import {
  CounterStat,
  KineticWordReveal,
  ParallaxLayer,
  RevealDiv,
  ScrollProgressBar,
} from "@/components/ScrollMotion";
import ServicesShowcase from "@/components/ServicesShowcase";
import SlideCoverSection from "@/components/SlideCoverSection";
// import CoursesSectionHome from "@/components/CoursesSectionHome";
import ProcessAndContact from "@/components/ProcessAndContact";
import { MARQUEE_BOTTOM, MARQUEE_TOP } from "@/data/agencyData";
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  BriefcaseIcon,
  CpuSparkIcon,
  DiamondIcon,
  GlobeCodeIcon,
  SmartphoneIcon,
  SparkleIcon,
  StarFillIcon,
  TrendChartIcon,
  UserIcon,
} from "@/components/Icons";

const HERO_PILLS = [
  { label: "Mobile App Development", Icon: SmartphoneIcon },
  { label: "Web Solutions", Icon: GlobeCodeIcon },
  { label: "AI Services", Icon: CpuSparkIcon },
  { label: "Digital Marketing", Icon: TrendChartIcon },
];

export default function Home() {
  const sectionRef = useRef(null);
  const videoWrapRef = useRef(null);
  const textRef = useRef(null);
  const badgeRef = useRef(null);
  const scrollHintRef = useRef(null);
  const splitRevealedRef = useRef(false);
  const [splitRevealed, setSplitRevealed] = useState(false);

  const [selectedServices, setSelectedServices] = useState([
    "Mobile App Services",
    "Digital Marketing & Meta Ads",
  ]);

  useEffect(() => {
    const section = sectionRef.current;
    const videoWrap = videoWrapRef.current;
    const textEl = textRef.current;
    const badgeEl = badgeRef.current;
    const scrollHint = scrollHintRef.current;
    if (!section || !videoWrap || !textEl) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let currentProgress = 0;
    let targetProgress = 0;

    const readProgress = () => {
      const rect = section.getBoundingClientRect();
      const sectionH = section.offsetHeight;
      const scrolled = -rect.top;
      const maxScroll = Math.max(1, sectionH - window.innerHeight);
      return Math.min(Math.max(scrolled / maxScroll, 0), 1);
    };

    const applyHero = (progress) => {
      // phase 1: 0 → 0.22   → text scrolls up + fades out quickly
      // phase 2: 0.14 → 0.80 → video starts expanding right after scroll begins
      const p1 = Math.min(progress / 0.22, 1);
      const p2 = Math.min(Math.max((progress - 0.14) / 0.66, 0), 1);
      const easedP2 = p2 * p2 * (3 - 2 * p2);

      // ── Text: slide up, scale slightly, and fade out ──
      textEl.style.transform = `translate3d(0, ${-55 - p1 * 32}%, 0) scale(${1 - p1 * 0.04})`;
      textEl.style.opacity = `${Math.max(0, 1 - p1 * 1.15)}`;
      textEl.style.pointerEvents = p1 > 0.75 ? "none" : "auto";

      // ── Scroll hint pill fade ──
      if (scrollHint) {
        scrollHint.style.opacity = `${Math.max(0, 1 - progress * 5)}`;
      }

      // ── Badge: fade out as video expands ──
      if (badgeEl) {
        badgeEl.style.opacity = String(Math.max(1 - p2 * 3, 0));
        badgeEl.style.right = `calc(${18 + easedP2 * 82}vw + 16px)`;
      }

      // ── Video: expand smoothly from top-right corner to crisp half-screen showcase ──
      const isMobile = window.innerWidth < 768;
      const isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;
      
      // Desktop: right side half screen
      // Mobile/Tablet: full width centered, grows on scroll
      const targetW = isMobile ? 100 : isTablet ? 90 : 46;
      const targetH = isMobile ? 32 : isTablet ? 52 : 76;
      const targetTop = isMobile ? 80 : isTablet ? 100 : 108;
      const targetRadius = isMobile ? 0 : isTablet ? 12 : 28;

      const startW = isMobile ? 70 : isTablet ? 50 : 18;
      const w = startW + easedP2 * (targetW - startW);
      const h = 26 + easedP2 * (targetH - 26);
      const r = 18 + easedP2 * (targetRadius - 18);
      const topPx = Math.round((isMobile ? 110 : 88) + easedP2 * (targetTop - (isMobile ? 110 : 88)));

      videoWrap.style.width = `${w}vw`;
      videoWrap.style.height = `${h}vh`;
      videoWrap.style.borderRadius = `${r}px`;
      videoWrap.style.top = `${topPx}px`;
      
      if (isMobile || isTablet) {
        // Centered: left = (100 - w) / 2 vw
        videoWrap.style.left = `${(100 - w) / 2}vw`;
        videoWrap.style.right = 'auto';
        videoWrap.style.transform = 'none';
      } else {
        videoWrap.style.left = 'auto';
        videoWrap.style.transform = 'none';
        videoWrap.style.right = `${Math.round(16 + easedP2 * (32 - 16))}px`;
      }

      // ── Trigger Framer Motion left-side text reveal ──
      const shouldReveal = p2 >= 0.32;
      if (shouldReveal !== splitRevealedRef.current) {
        splitRevealedRef.current = shouldReveal;
        setSplitRevealed(shouldReveal);
      }
    };

    const tick = () => {
      if (reduceMotion) {
        currentProgress = targetProgress;
        applyHero(currentProgress);
        raf = 0;
        return;
      }
      currentProgress += (targetProgress - currentProgress) * 0.18;
      applyHero(currentProgress);
      if (Math.abs(targetProgress - currentProgress) > 0.0005) {
        raf = requestAnimationFrame(tick);
      } else {
        currentProgress = targetProgress;
        applyHero(currentProgress);
        raf = 0;
      }
    };

    const onScroll = () => {
      targetProgress = readProgress();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    targetProgress = readProgress();
    currentProgress = targetProgress;
    applyHero(currentProgress);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const scrollToSection = (id) => {
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: "smooth" });
  };

  const handleBookService = (serviceTitle) => {
    const map = {
      "Mobile Apps": "Mobile App Services",
      "Web Solutions": "Web Solutions",
      "AI Systems": "AI & Intelligent Systems",
      "Meta Ads": "Digital Marketing & Meta Ads",
    };
    const normalized = map[serviceTitle] || serviceTitle;
    setSelectedServices((prev) =>
      prev.includes(normalized) ? prev : [...prev, normalized]
    );
    scrollToSection("contact");
  };

  const handleToggleService = (svc) => {
    setSelectedServices((prev) =>
      prev.includes(svc) ? prev.filter((item) => item !== svc) : [...prev, svc]
    );
  };

  return (
    <>
      <ScrollProgressBar />

      {/* ── Hero Section (Existing Core Preserved + Enhanced Motion) ───── */}
      <section ref={sectionRef} className="relative" style={{ height: "220vh" }}>
        <div
          className="sticky top-0 h-screen overflow-hidden bg-black bg-studio-grid"
          style={{ zIndex: 1 }}
        >
          {/* Ambient blue/emerald aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full bg-[#5f8bff]/20 blur-[150px] animate-pulse-glow"
          />

          {/* ── Video — top-right corner (below navbar), expands smoothly to fullscreen ── */}
          <div
            ref={videoWrapRef}
            className="absolute overflow-hidden shadow-2xl border border-white/10"
            style={{
              top: "110px",
              width: "18vw",
              height: "26vh",
              borderRadius: "18px",
              zIndex: 2,
              right: "16px",
              willChange: "width, height, border-radius, top, transform",
            }}
          >
            <video
              src="/home.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/40"
            />
          </div>


          {/* ── Left-side Framer Motion split-screen text reveal ── */}
          <motion.div
            initial={false}
            animate={splitRevealed ? "visible" : "hidden"}
            variants={{
              hidden: { opacity: 0, x: -72, transition: { duration: 0.35, ease: "easeOut" } },
              visible: {
                opacity: 1,
                x: 0,
                transition: {
                  duration: 0.65,
                  ease: [0.16, 1, 0.3, 1],
                  staggerChildren: 0.08,
                  delayChildren: 0.05,
                },
              },
            }}
            className={[
              "absolute inset-y-0 left-0 z-10 w-full md:w-[50%] flex flex-col items-start justify-end md:justify-center text-left px-6 md:px-12 lg:px-16 pb-12 md:pb-0 md:pt-14",
              splitRevealed ? "pointer-events-auto" : "pointer-events-none",
            ].join(" ")}
          >
            <motion.span
              variants={{
                hidden: { opacity: 0, x: -36 },
                visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#5f8bff]/35 bg-[#5f8bff]/10 px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.22em] text-[#5f8bff] mb-5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#5f8bff] animate-pulse" />
              Programmers Lab · Software House Pakistan
            </motion.span>

            <motion.h2
              variants={{
                hidden: { opacity: 0, x: -48 },
                visible: { opacity: 1, x: 0, transition: { duration: 0.58, ease: [0.16, 1, 0.3, 1] } },
              }}
              className="font-black uppercase tracking-tight text-white leading-[0.92]"
              style={{ fontSize: "clamp(2.1rem, 4.6vw, 4.3rem)" }}
            >
              APPS &amp; WEB BUILT.
              <br />
              <span className="bg-gradient-to-r from-[#5f8bff] to-[#22c55e] bg-clip-text text-transparent">
                POWERED BY AI.
              </span>
            </motion.h2>

            <motion.p
              variants={{
                hidden: { opacity: 0, x: -36 },
                visible: { opacity: 1, x: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
              }}
              className="mt-4 max-w-md text-sm md:text-base text-white/75 leading-relaxed"
            >
              Pakistan&apos;s full-stack software house for Mobile App Development, custom Web Solutions, AI Automation, and targeted Digital Marketing.
            </motion.p>

            <motion.div
              variants={{
                hidden: { opacity: 0, x: -28 },
                visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
              }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={() => scrollToSection("services")}
                className="inline-flex items-center gap-2 rounded-full bg-white text-black font-bold text-xs md:text-sm uppercase tracking-wider px-6 py-3 hover:scale-105 transition-transform shadow-2xl cursor-pointer"
              >
                <span>Explore Capabilities</span>
                <ArrowDownIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("contact")}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] text-white font-semibold text-xs md:text-sm uppercase tracking-wider px-5 py-3 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <span>Book Strategy Call</span>
                <ArrowUpRightIcon className="w-4 h-4" />
              </button>
            </motion.div>
          </motion.div>

          {/* ── Hero foreground text content — slides up on scroll ── */}
          <div
            ref={textRef}
            className="absolute left-0 right-0 z-10 px-6 md:px-10 pt-16"
            style={{
              top: "52%",
              transform: "translate3d(0, -55%, 0)",
              willChange: "transform, opacity",
            }}
          >
            {/* Service pill strip */}
            <div className="flex flex-wrap items-center gap-2 mb-6 mt-4 md:mt-0">
              {HERO_PILLS.map(({ label, Icon }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 backdrop-blur-md px-3.5 py-1.5 text-[11px] md:text-xs font-mono uppercase tracking-[0.16em] text-white/85"
                >
                  <Icon className="w-3.5 h-3.5 text-[#5f8bff]" />
                  <span>{label}</span>
                </span>
              ))}
            </div>

            {/* Giant Heading — Oversized Next-Level Typography */}
            <h1
              className="text-white font-black uppercase tracking-tight mb-10 md:mb-12"
              style={{
                fontSize: "clamp(3.3rem, 10.2vw, 11.2rem)",
                lineHeight: 0.88,
                maxWidth: "84%",
              }}
            >
              MOBILE.{" "}
              <span className="bg-gradient-to-r from-[#5f8bff] via-[#a5b4fc] to-[#22c55e] bg-clip-text text-transparent">
                WEB.
              </span>
              <br />
              AI.{" "}
              <span className="bg-gradient-to-r from-[#22c55e] via-[#5f8bff] to-[#a855f7] bg-clip-text text-transparent">
                MARKETING.
              </span>
            </h1>

            {/* Bottom row */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
              {/* Left: client icon badges + stars */}
              <div className="flex items-center gap-4">
                <div className="flex -space-x-3">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 border-2 border-black flex items-center justify-center text-white">
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 border-2 border-black flex items-center justify-center text-white">
                    <BriefcaseIcon className="w-5 h-5" />
                  </div>
                  <div className="w-11 h-11 rounded-full bg-emerald-600 border-2 border-black flex items-center justify-center text-xs font-bold text-white">
                    +150
                  </div>
                </div>
                <div>
                  <div className="flex gap-0.5 mb-0.5 text-red-500">
                    {[...Array(5)].map((_, i) => (
                      <StarFillIcon key={i} className="w-4 h-4" />
                    ))}
                  </div>
                  <p className="text-gray-300 text-xs font-medium">
                    Trusted by 150+ software &amp; growth clients
                  </p>
                </div>
              </div>

              {/* Right: description + buttons removed */}
            </div>
          </div>

          {/* Bottom scroll cue */}
          <div
            ref={scrollHintRef}
            className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.26em] text-white/50"
          >
            <span>Scroll to expand</span>
            <ArrowDownIcon className="w-3.5 h-3.5 animate-bounce" />
          </div>
        </div>
      </section>

      {/* ── Dual-Track Kinetic Typography Marquee ──────────────────────── */}
      <section className="relative bg-[#050507] border-t border-b border-white/10 py-10 md:py-14 overflow-hidden marquee-pause select-none">
        <div className="animate-marquee-left items-center gap-10">
          {[...MARQUEE_TOP, ...MARQUEE_TOP].map((word, i) => (
            <span
              key={`top-${word}-${i}`}
              className={`inline-flex items-center font-black uppercase tracking-tight whitespace-nowrap leading-none ${
                i % 2 === 0 ? "text-white" : "text-stroke-white"
              }`}
              style={{ fontSize: "clamp(2.4rem, 6.2vw, 5.8rem)" }}
            >
              <span>{word}</span>
              <SparkleIcon className="w-7 h-7 md:w-9 md:h-9 text-[#5f8bff] mx-6 flex-shrink-0" />
            </span>
          ))}
        </div>

        <div className="animate-marquee-right items-center gap-10 mt-4">
          {[...MARQUEE_BOTTOM, ...MARQUEE_BOTTOM].map((word, i) => (
            <span
              key={`bot-${word}-${i}`}
              className={`inline-flex items-center font-black uppercase tracking-tight whitespace-nowrap leading-none ${
                i % 2 === 1 ? "text-white/90" : "text-stroke-blue"
              }`}
              style={{ fontSize: "clamp(2.2rem, 5.5vw, 5rem)" }}
            >
              <span>{word}</span>
              <DiamondIcon className="w-6 h-6 md:w-8 md:h-8 text-emerald-400 mx-6 flex-shrink-0" />
            </span>
          ))}
        </div>
      </section>

      {/* ── Big Text Manifesto + Floating Parallax Metrics ─────────────── */}
      <section className="relative bg-[#050507] py-28 md:py-40 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[820px] h-[380px] rounded-full bg-[#5f8bff]/12 blur-[160px]"
        />

        <div className="relative mx-auto max-w-7xl px-6 md:px-10">
          <RevealDiv variant="up" className="mb-8">
            <span className="text-xs font-mono uppercase tracking-[0.26em] text-[#5f8bff]">
              00 // Software House in Pakistan · Mobile, Web &amp; AI
            </span>
          </RevealDiv>

          <KineticWordReveal
            text="WE BUILD MOBILE APPS, CUSTOM WEB SOLUTIONS, INTELLIGENT AI SYSTEMS & DIGITAL MARKETING IN PAKISTAN FOR BRANDS READY TO SCALE."
            highlightWords={["MOBILE", "APPS,", "WEB", "SOLUTIONS,", "AI", "SYSTEMS", "PAKISTAN"]}
            className="font-black uppercase tracking-tight leading-[0.95] text-[clamp(2.3rem,6.2vw,6rem)]"
          />

          {/* Staggered Parallax Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-20">
            <ParallaxLayer speed={-18}>
              <RevealDiv variant="scale" delay={0}>
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-7 hover:border-[#5f8bff]/50 transition-colors">
                  <div className="text-4xl md:text-5xl font-black text-white">
                    <CounterStat end={150} suffix="+" />
                  </div>
                  <div className="text-xs font-mono uppercase tracking-widest text-[#5f8bff] mt-2">
                    Apps &amp; Platforms Shipped
                  </div>
                </div>
              </RevealDiv>
            </ParallaxLayer>

            <ParallaxLayer speed={18}>
              <RevealDiv variant="scale" delay={80}>
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-7 hover:border-emerald-400/50 transition-colors">
                  <div className="text-4xl md:text-5xl font-black text-emerald-400">
                    <CounterStat end={4.8} decimals={1} suffix="x" />
                  </div>
                  <div className="text-xs font-mono uppercase tracking-widest text-white/60 mt-2">
                    Average Meta Ads ROAS
                  </div>
                </div>
              </RevealDiv>
            </ParallaxLayer>

            <ParallaxLayer speed={-14}>
              <RevealDiv variant="scale" delay={160}>
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-7 hover:border-purple-400/50 transition-colors">
                  <div className="text-4xl md:text-5xl font-black text-purple-400">
                    <CounterStat end={72} suffix="%" />
                  </div>
                  <div className="text-xs font-mono uppercase tracking-widest text-white/60 mt-2">
                    Support Automated By AI
                  </div>
                </div>
              </RevealDiv>
            </ParallaxLayer>

            <ParallaxLayer speed={14}>
              <RevealDiv variant="scale" delay={240}>
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-7 hover:border-orange-400/50 transition-colors">
                  <div className="text-4xl md:text-5xl font-black text-white">
                    <CounterStat end={99.9} decimals={1} suffix="%" />
                  </div>
                  <div className="text-xs font-mono uppercase tracking-widest text-white/60 mt-2">
                    Production Cloud Uptime
                  </div>
                </div>
              </RevealDiv>
            </ParallaxLayer>
          </div>
        </div>
      </section>

      {/* ── Left-Slide Cover Image Section (/cover.png) ──────────────────── */}
      <SlideCoverSection />

      {/* ── Interactive Sticky Services Showcase ───────────────────────── */}
      <ServicesShowcase onSelectService={handleBookService} />

      {/* ── Cinematic ScrollExpand Section ───────────────────────────────── */}
      <section className="relative bg-black border-t border-white/10">
        <ScrollExpand
          src="/code.png"
          mediaType="image"
          alt="Programmers Lab Showcase"
          useWindowScroll={true}
          startWidth={60}
          startHeight={40}
          startRadius={40}
          endRadius={0}
          mediaZoom={1.25}
          scrollDistance={1.35}
          holdDistance={0.35}
          overlayScrim={0}
          title=""
          scrollHint=""
        />
      </section>

      {/* ── Bottom Studio Reel Video Showcase (Original Hero Video) ───── */}
      <section
        className="relative py-24 md:py-32 border-t overflow-hidden transition-colors duration-500"
        style={{
          backgroundColor: "var(--background)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[340px] rounded-full blur-[160px]"
          style={{ backgroundColor: "var(--glow)" }}
        />

        <div className="relative mx-auto max-w-7xl px-6 md:px-10">
          <RevealDiv variant="up">
            <div
              className="relative rounded-[2rem] border p-6 md:p-10 lg:p-12 overflow-hidden shadow-2xl transition-colors duration-500"
              style={{
                backgroundColor: "var(--card-bg, var(--surface))",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Copy Column */}
                <div className="lg:col-span-5 space-y-6">
                  <span
                    className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em]"
                    style={{
                      borderColor: "var(--border-subtle)",
                      backgroundColor: "var(--surface)",
                      color: "var(--accent-blue)",
                    }}
                  >
                    <SparkleIcon className="w-3.5 h-3.5" />
                    <span>Studio Reel · Inside The Lab</span>
                  </span>

                  <h2
                    className="font-black uppercase tracking-tight leading-[0.9] text-white"
                    style={{ fontSize: "clamp(2.2rem, 4.5vw, 4rem)" }}
                  >
                    ENGINEERED
                    <br />
                    <span
                      className="bg-clip-text text-transparent"
                      style={{
                        backgroundImage:
                          "linear-gradient(90deg, var(--accent-blue), var(--accent-emerald))",
                      }}
                    >
                      TO SCALE.
                    </span>
                  </h2>

                  <p
                    className="text-sm md:text-base leading-relaxed"
                    style={{ color: "var(--text-muted, rgba(255,255,255,0.7))" }}
                  >
                    Based in Pakistan and serving global clients — we build custom
                    Mobile Apps, SEO-optimized Web Solutions, AI Automation
                    systems, and Digital Marketing campaigns engineered for
                    measurable business growth.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => scrollToSection("contact")}
                      className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-xs md:text-sm font-bold uppercase tracking-wider text-white transition-transform hover:scale-[1.03] shadow-lg cursor-pointer"
                      style={{ backgroundColor: "var(--accent-blue)" }}
                    >
                      <span>Start Your Project</span>
                      <ArrowUpRightIcon className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection("services")}
                      className="inline-flex items-center gap-2 rounded-full border px-5 py-3.5 text-xs md:text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:opacity-80 cursor-pointer"
                      style={{
                        borderColor: "var(--border-subtle)",
                        backgroundColor: "var(--surface)",
                      }}
                    >
                      <span>Explore Services</span>
                    </button>
                  </div>
                </div>

                {/* Video Frame Column */}
                <div className="lg:col-span-7">
                  <div
                    className="relative aspect-video w-full overflow-hidden rounded-2xl md:rounded-3xl border shadow-2xl"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <video
                      src="/ai vidoe 3rd.mp4"
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15"
                    />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                      <span className="inline-flex items-center gap-2 rounded-full bg-black/60 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-widest text-white/90">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        Programmers Lab · Showreel
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </RevealDiv>
        </div>
      </section>

      {/* ── Programmers Lab Training & Computer Courses ────────────────── */}
      {/* <CoursesSectionHome /> */}

      {/* ── Process Timeline + Project Brief + Footer ──────────────────── */}
      <ProcessAndContact
        selectedServices={selectedServices}
        onToggleService={handleToggleService}
      />
    </>
  );
}

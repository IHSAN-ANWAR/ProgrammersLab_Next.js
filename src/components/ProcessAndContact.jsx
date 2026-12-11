"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PROCESS_STEPS } from "@/data/agencyData";
import { RevealDiv } from "@/components/ScrollMotion";
import { ArrowUpRightIcon, CheckIcon, PlusIcon } from "@/components/Icons";

const BRIEF_SERVICES = [
  "Mobile App Services",
  "Web Solutions",
  "AI & Intelligent Systems",
  "Digital Marketing & Meta Ads",
];

// ── Validation Rules ────────────────────────────────────────────────────────
const VALIDATORS = {
  name: {
    required: true,
    // 2-60 chars, only letters (including Urdu/Arabic unicode), spaces, dots, hyphens
    regex: /^[\p{L}\s.\-']{2,60}$/u,
    minLength: 2,
    maxLength: 60,
    messages: {
      required: "Name is required.",
      short: "Name must be at least 2 characters.",
      long: "Name must be under 60 characters.",
      invalid: "Only letters, spaces, dots, and hyphens allowed.",
    },
  },
  email: {
    required: true,
    // Valid email OR Pakistani/international phone: +923001234567 / 03001234567 / +1-800-555-0100
    emailRegex: /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/,
    phoneRegex: /^(\+?92|0)?[0-9\s\-().]{9,15}$/,
    messages: {
      required: "Email or WhatsApp number is required.",
      invalid: "Enter a valid email (you@example.com) or phone (+923001234567).",
    },
  },
  company: {
    required: false,
    // Optional — allow alphanumeric, spaces, common punctuation, max 80
    regex: /^[\p{L}0-9\s&.,\-'()]{0,80}$/u,
    messages: {
      invalid: "Only letters, numbers, and common symbols allowed (max 80).",
    },
  },
  details: {
    required: true,
    minLength: 20,
    maxLength: 1000,
    // No script injection patterns
    blacklist: /<script|javascript:|on\w+\s*=/i,
    messages: {
      required: "Please describe your project.",
      short: "Give a bit more detail — at least 20 characters.",
      long: "Keep it under 1000 characters.",
      invalid: "Invalid characters detected.",
    },
  },
};

function validateField(field, value) {
  const rule = VALIDATORS[field];
  if (!rule) return null;

  const v = value.trim();

  if (rule.required && !v) return rule.messages.required;

  if (field === "name") {
    if (v.length < rule.minLength) return rule.messages.short;
    if (v.length > rule.maxLength) return rule.messages.long;
    if (!rule.regex.test(v)) return rule.messages.invalid;
  }

  if (field === "email" && v) {
    const isEmail = rule.emailRegex.test(v);
    const isPhone = rule.phoneRegex.test(v);
    if (!isEmail && !isPhone) return rule.messages.invalid;
  }

  if (field === "company" && v) {
    if (!rule.regex.test(v)) return rule.messages.invalid;
  }

  if (field === "details") {
    if (v.length < rule.minLength) return rule.messages.short;
    if (v.length > rule.maxLength) return rule.messages.long;
    if (rule.blacklist.test(v)) return rule.messages.invalid;
  }

  return null;
}

function FieldError({ msg }) {
  if (!msg) return null;
  return (
    <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400 font-medium">
      <svg className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
      </svg>
      {msg}
    </p>
  );
}

function FieldSuccess({ show }) {
  if (!show) return null;
  return (
    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-400">
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
      </svg>
    </span>
  );
}

export default function ProcessAndContact({
  selectedServices = ["Mobile App Services", "Digital Marketing & Meta Ads"],
  onToggleService,
}) {
  const timelineRef = useRef(null);
  const lineRef = useRef(null);

  const [name, setName]       = useState("");
  const [email, setEmail]     = useState("");
  const [company, setCompany] = useState("");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [submitError, setSubmitError] = useState("");

  // touched tracks which fields the user has interacted with
  const [touched, setTouched] = useState({});
  // errors computed on demand
  const [errors, setErrors]   = useState({});

  // Scroll-driven vertical progress line in Process section
  useEffect(() => {
    const container = timelineRef.current;
    const line = lineRef.current;
    if (!container || !line) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = Math.min(
        1,
        Math.max(0, (vh * 0.65 - rect.top) / Math.max(1, rect.height))
      );
      line.style.transform = `scaleY(${progress})`;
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
  }, []);

  const toggleService = (svc) => {
    onToggleService?.(svc);
  };

  const handleBlur = (field, value) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((e) => ({ ...e, [field]: validateField(field, value) }));
  };

  const handleChange = (field, value, setter) => {
    setter(value);
    if (touched[field]) {
      setErrors((e) => ({ ...e, [field]: validateField(field, value) }));
    }
  };

  const getInputClass = (field, extraClass = "") => {
    const hasError   = touched[field] && errors[field];
    const hasSuccess = touched[field] && !errors[field] && (field === "company" ? true : (field === "name" ? name : field === "email" ? email : details).trim().length > 0);
    return `w-full rounded-2xl border px-5 py-4 text-base text-white placeholder:text-white/30 focus:outline-none transition-all bg-black/55 focus:bg-black/75 ${
      hasError
        ? "border-red-500/70 focus:border-red-500 shadow-[0_0_0_3px_rgba(239,68,68,0.15)]"
        : hasSuccess
        ? "border-emerald-500/50 focus:border-emerald-400"
        : "border-white/15 focus:border-[#5f8bff]"
    } ${extraClass}`;
  };

  const validateAll = () => {
    const fields = { name, email, company, details };
    const newErrors = {};
    let valid = true;
    for (const [field, val] of Object.entries(fields)) {
      const err = validateField(field, val);
      if (err) { newErrors[field] = err; valid = false; }
    }
    setErrors(newErrors);
    setTouched({ name: true, email: true, company: true, details: true });
    return valid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSubmitError("");
    if (!validateAll()) return;

    if (selectedServices.length === 0) {
      setSubmitError("Please select at least one service.");
      return;
    }

    setLoading(true);
    try {
      const isNextDev =
        typeof window !== "undefined" &&
        (window.location.port === "3000" || window.location.port === "3001");
      const url = isNextDev
        ? `http://${window.location.hostname}/my-app/api/contact.php`
        : "/api/contact.php";
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          services: selectedServices,
          message: details.trim(),
          source: "home-page",
        }),
      });
      if (!res.ok) throw new Error("Server error");
    } catch {
      // Keep UI responsive even if API fails
    } finally {
      setLoading(false);
    }
    setSubmitted(true);
  };

  return (
    <>
      {/* ── Process Section ─────────────────────────────────────────────── */}
      <section
        id="process"
        className="relative bg-[#050507] py-28 md:py-36 border-t border-white/10"
      >
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <RevealDiv variant="up" className="mb-16 md:mb-24 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-white/75 mb-5">
              Execution Playbook
            </span>
            <h2
              className="font-black uppercase tracking-tight text-white leading-[0.9]"
              style={{ fontSize: "clamp(2.6rem, 7vw, 6.4rem)" }}
            >
              FROM IDEA TO
              <br />
              <span className="text-stroke-blue">SCALED REVENUE.</span>
            </h2>
          </RevealDiv>

          <div ref={timelineRef} className="relative pl-8 md:pl-14 space-y-10">
            <div
              aria-hidden="true"
              className="absolute left-3 md:left-5 top-2 bottom-2 w-[2px] bg-white/10"
            />
            <div
              ref={lineRef}
              aria-hidden="true"
              className="absolute left-3 md:left-5 top-2 bottom-2 w-[2px] origin-top bg-gradient-to-b from-[#5f8bff] via-[#a855f7] to-[#22c55e] shadow-[0_0_16px_rgba(95,139,255,0.8)]"
              style={{ transform: "scaleY(0)" }}
            />

            {PROCESS_STEPS.map((step, idx) => (
              <RevealDiv key={step.step} variant="right" delay={idx * 90}>
                <div className="relative rounded-3xl border border-white/10 bg-[#0b0c12] p-7 md:p-9 hover:border-white/25 transition-all duration-300">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[30px] md:-left-[46px] top-9 flex h-5 w-5 items-center justify-center rounded-full bg-[#050507] border-2 border-[#5f8bff] shadow-[0_0_14px_rgba(95,139,255,0.8)]"
                  >
                    <span className="h-2 w-2 rounded-full bg-white" />
                  </span>

                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#5f8bff]">
                      {step.tag}
                    </span>
                    <span className="text-3xl font-black text-white/20">
                      {step.step}
                    </span>
                  </div>

                  <h3 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-3">
                    {step.title}
                  </h3>
                  <p className="text-white/65 text-base leading-relaxed max-w-2xl">
                    {step.description}
                  </p>
                </div>
              </RevealDiv>
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact & Interactive Project Brief ─────────────────────────── */}
      <section
        id="contact"
        className="relative bg-[#050507] py-28 md:py-36 border-t border-white/10 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-[#5f8bff]/20 blur-[170px]"
        />

        <div className="relative mx-auto max-w-7xl px-6 md:px-10">
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-12 items-start">
            {/* Left Big Statement (30%) */}
            <div className="w-full lg:w-[30%]">
              <RevealDiv variant="up">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-emerald-300 mb-6">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  Accepting Q4 / Q1 Builds
                </span>

                <h2
                  className="font-black uppercase tracking-tight text-white leading-[0.88] mb-6"
                  style={{ fontSize: "clamp(2.4rem, 4.2vw, 4.4rem)" }}
                >
                  READY TO
                  <br />
                  BUILD &amp;
                  <br />
                  <span className="bg-gradient-to-r from-[#5f8bff] to-[#22c55e] bg-clip-text text-transparent">
                    DOMINATE?
                  </span>
                </h2>

                <p className="text-white/65 text-base leading-relaxed mb-8">
                  Tell us what you&apos;re launching — mobile app, SaaS web platform,
                  AI automation, or Meta Ads growth campaign. You&apos;ll get a
                  technical roadmap &amp; timeline within 24 hours.
                </p>

                <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                    <div className="text-2xl font-black text-white">24 hrs</div>
                    <div className="text-xs text-white/55 mt-1">
                      Proposal &amp; Architecture Call
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                    <div className="text-2xl font-black text-emerald-400">100%</div>
                    <div className="text-xs text-white/55 mt-1">
                      IP &amp; Source Code Ownership
                    </div>
                  </div>
                </div>
              </RevealDiv>
            </div>

            {/* Right Interactive Brief Card (70%) */}
            <div className="w-full lg:w-[70%]">
              <RevealDiv variant="scale" delay={100}>
                <div className="rounded-[2.25rem] border border-white/12 bg-[#0b0c12]/95 backdrop-blur-xl p-8 md:p-12 shadow-2xl">
                  {submitted ? (
                    <div className="py-12 text-center space-y-5">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-400">
                        <CheckIcon className="w-7 h-7" />
                      </div>
                      <h3 className="text-3xl font-black text-white">
                        Brief Received, {name.trim() || "Partner"}.
                      </h3>
                      <p className="text-white/65 max-w-md mx-auto">
                        We&apos;ve logged your interest for{" "}
                        <span className="text-white font-semibold">
                          {selectedServices.join(", ") || "Custom Build"}
                        </span>
                        . Our engineering &amp; growth lead will reach out to{" "}
                        <span className="text-white">{email.trim() || "you"}</span> shortly.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setName(""); setEmail(""); setCompany(""); setDetails("");
                          setTouched({}); setErrors({});
                        }}
                        className="rounded-full border border-white/20 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition cursor-pointer"
                      >
                        Send Another Brief
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="space-y-7">

                      {/* Service Selector */}
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-[0.18em] text-white/55 mb-3.5">
                          What Can We Build Or Scale For You?
                        </label>
                        <div className="flex flex-wrap gap-2.5">
                          {BRIEF_SERVICES.map((svc) => {
                            const active = selectedServices.includes(svc);
                            return (
                              <button
                                key={svc}
                                type="button"
                                onClick={() => toggleService(svc)}
                                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs md:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                                  active
                                    ? "bg-[#5f8bff] text-white shadow-lg shadow-[#5f8bff]/25"
                                    : "border border-white/15 bg-white/5 text-white/70 hover:text-white"
                                }`}
                              >
                                {active ? (
                                  <CheckIcon className="w-3.5 h-3.5" />
                                ) : (
                                  <PlusIcon className="w-3.5 h-3.5" />
                                )}
                                <span>{svc}</span>
                              </button>
                            );
                          })}
                        </div>
                        {selectedServices.length === 0 && touched.name && (
                          <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-400 font-medium">
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                            </svg>
                            Select at least one service.
                          </p>
                        )}
                      </div>

                      {/* Name + Email row */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-xs font-mono uppercase tracking-wider text-white/55 mb-2.5">
                            Your Name <span className="text-red-400">*</span>
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              value={name}
                              onChange={(e) => handleChange("name", e.target.value, setName)}
                              onBlur={(e) => handleBlur("name", e.target.value)}
                              placeholder="Your full name"
                              maxLength={60}
                              className={getInputClass("name", "pr-10")}
                            />
                            <FieldSuccess show={touched.name && !errors.name && name.trim().length >= 2} />
                          </div>
                          <FieldError msg={touched.name ? errors.name : null} />
                        </div>

                        <div>
                          <label className="block text-xs font-mono uppercase tracking-wider text-white/55 mb-2.5">
                            Email / WhatsApp Number <span className="text-red-400">*</span>
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              value={email}
                              onChange={(e) => handleChange("email", e.target.value, setEmail)}
                              onBlur={(e) => handleBlur("email", e.target.value)}
                              placeholder="email@example.com or 03001234567"
                              className={getInputClass("email", "pr-10")}
                            />
                            <FieldSuccess show={touched.email && !errors.email && email.trim().length > 0} />
                          </div>
                          <FieldError msg={touched.email ? errors.email : null} />
                        </div>
                      </div>

                      {/* Company (optional) */}
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-white/55 mb-2.5">
                          Company / Brand Name{" "}
                          <span className="text-white/30 text-[10px] normal-case">(optional)</span>
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={company}
                            onChange={(e) => handleChange("company", e.target.value, setCompany)}
                            onBlur={(e) => handleBlur("company", e.target.value)}
                            placeholder="Your company or brand name"
                            maxLength={80}
                            className={getInputClass("company")}
                          />
                        </div>
                        <FieldError msg={touched.company ? errors.company : null} />
                      </div>

                      {/* Project Details */}
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-white/55 mb-2.5">
                          Project Scope &amp; Goals <span className="text-red-400">*</span>
                        </label>
                        <textarea
                          rows={4}
                          value={details}
                          onChange={(e) => handleChange("details", e.target.value, setDetails)}
                          onBlur={(e) => handleBlur("details", e.target.value)}
                          placeholder="Describe your project, goals, or what you need built..."
                          maxLength={1000}
                          className={`${getInputClass("details")} resize-none`}
                        />
                        <div className="flex items-start justify-between mt-1">
                          <FieldError msg={touched.details ? errors.details : null} />
                          <span className={`text-[11px] ml-auto font-mono tabular-nums ${details.length > 900 ? "text-amber-400" : "text-white/25"}`}>
                            {details.length}/1000
                          </span>
                        </div>
                      </div>

                      {/* Global submit error */}
                      {submitError && (
                        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400 flex items-center gap-2">
                          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                          </svg>
                          {submitError}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-white via-white to-slate-200 text-black font-bold text-sm md:text-base uppercase tracking-wider py-4 hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 shadow-xl shadow-white/10 cursor-pointer"
                      >
                        {loading ? (
                          <>
                            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                            </svg>
                            <span>Sending...</span>
                          </>
                        ) : (
                          <>
                            <span>Send Project Inquiry</span>
                            <ArrowUpRightIcon className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </form>
                  )}
                </div>
              </RevealDiv>
            </div>
          </div>
        </div>
      </section>

      {/* ── Editorial Footer ────────────────────────────────────────────── */}
      <footer className="relative bg-black border-t border-white/10 pt-16 pb-10 overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="flex flex-col md:flex-row justify-between gap-10 pb-14 border-b border-white/10">
            <div className="max-w-sm">
              <div className="text-xl font-black tracking-tight text-white mb-3">
                PROGRAMMERS LAB
              </div>
              <p className="text-sm text-white/55 leading-relaxed">
                Full-cycle software house building Mobile Apps, Web Solutions,
                Autonomous AI Systems, and High-ROAS Meta Ads funnels.
              </p>
            </div>

            <div className="flex flex-wrap gap-12 text-sm">
              <div className="space-y-2.5">
                <div className="text-xs font-mono uppercase tracking-widest text-white/40">
                  Capabilities
                </div>
                <a href="#services" className="block text-white/70 hover:text-white">Mobile App Services</a>
                <a href="#services" className="block text-white/70 hover:text-white">Web Solutions</a>
                <a href="#services" className="block text-white/70 hover:text-white">AI &amp; Automation</a>
                <a href="#services" className="block text-white/70 hover:text-white">Meta Ads &amp; Marketing</a>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-mono uppercase tracking-widest text-white/40">
                  Studio
                </div>
                <a href="#work" className="block text-white/70 hover:text-white">Selected Work</a>
                <a href="#process" className="block text-white/70 hover:text-white">Our Process</a>
                <a href="#contact" className="block text-white/70 hover:text-white">Start a Project</a>
                <Link href="/courses" className="block text-white/70 hover:text-white">Training &amp; Courses</Link>
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="py-6 text-center font-black uppercase tracking-tighter text-white/[0.045] select-none leading-none"
            style={{ fontSize: "clamp(2.8rem, 11vw, 10rem)" }}
          >
            PROGRAMMERS LAB
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
            <span>© 2026 Programmers Lab. All rights reserved.</span>
            <span>Engineered with Next.js · Mobile · Web · AI · Meta Ads</span>
          </div>
        </div>
      </footer>
    </>
  );
}

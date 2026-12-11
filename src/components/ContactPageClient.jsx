"use client";

import { useState } from "react";
import Link from "next/link";
import { CONTACT_FAQS } from "@/data/agencyData";
import {
  KineticWordReveal,
  RevealDiv,
  ScrollProgressBar,
} from "@/components/ScrollMotion";
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  MailIcon,
  MapPinIcon,
  PlusIcon,
} from "@/components/Icons";
import StudioFooter from "@/components/StudioFooter";

const SERVICE_OPTIONS = [
  "Mobile App Services",
  "Web Solutions",
  "AI & Automation",
  "Digital Marketing",
  "Meta Ads",
  "Careers / IT Training",
];

// ── Regex Validation Rules ──────────────────────────────────────────────────
const RULES = {
  name: {
    regex: /^[\p{L}\s.\-']{2,60}$/u,
    min: 2,
    max: 60,
    msgs: {
      required: "Name is required.",
      short: "At least 2 characters.",
      long: "Max 60 characters.",
      invalid: "Only letters, spaces, dots and hyphens allowed.",
    },
  },
  email: {
    emailRx: /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/,
    msgs: {
      required: "Email is required.",
      invalid: "Enter a valid email (you@example.com).",
    },
  },
  phone: {
    phoneRx: /^(\+?92|0)?[0-9\s\-().]{9,15}$/,
    msgs: {
      required: "Phone number is required.",
      invalid: "Enter a valid phone number (03001234567 or +923001234567).",
    },
  },
  company: {
    regex: /^[\p{L}0-9\s&.,\-'()]{0,80}$/u,
    msgs: {
      invalid: "Only letters, numbers and common symbols allowed (max 80).",
    },
  },
  message: {
    min: 20,
    max: 1000,
    blacklist: /<script|javascript:|on\w+\s*=/i,
    msgs: {
      required: "Please describe your project.",
      short: "Give a bit more detail — at least 20 characters.",
      long: "Max 1000 characters.",
      invalid: "Invalid characters detected.",
    },
  },
};

function validateContactField(field, val) {
  const v = val.trim();
  if (field === "name") {
    if (!v) return RULES.name.msgs.required;
    if (v.length < RULES.name.min) return RULES.name.msgs.short;
    if (v.length > RULES.name.max) return RULES.name.msgs.long;
    if (!RULES.name.regex.test(v)) return RULES.name.msgs.invalid;
  }
  if (field === "email") {
    if (!v) return RULES.email.msgs.required;
    if (!RULES.email.emailRx.test(v)) {
      return RULES.email.msgs.invalid;
    }
  }
  if (field === "phone") {
    if (!v) return RULES.phone.msgs.required;
    if (!RULES.phone.phoneRx.test(v)) {
      return RULES.phone.msgs.invalid;
    }
  }
  if (field === "company" && v) {
    if (!RULES.company.regex.test(v)) return RULES.company.msgs.invalid;
  }
  if (field === "message") {
    if (!v) return RULES.message.msgs.required;
    if (v.length < RULES.message.min) return RULES.message.msgs.short;
    if (v.length > RULES.message.max) return RULES.message.msgs.long;
    if (RULES.message.blacklist.test(v)) return RULES.message.msgs.invalid;
  }
  return null;
}

function ContactFieldError({ msg }) {
  if (!msg) return null;
  return (
    <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400 font-medium">
      <svg className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
      {msg}
    </p>
  );
}

function ContactFieldSuccess({ show }) {
  if (!show) return null;
  return (
    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-400">
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
      </svg>
    </span>
  );
}

export default function ContactPageClient() {
  const [selectedServices, setSelectedServices] = useState([
    "Mobile App Services",
    "Meta Ads",
  ]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});

  const handleBlur = (field, val) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((e) => ({ ...e, [field]: validateContactField(field, val) }));
  };

  const handleChange = (field, val, setter) => {
    setter(val);
    if (touched[field]) {
      setErrors((e) => ({ ...e, [field]: validateContactField(field, val) }));
    }
  };

  const inputCls = (field, extra = "") => {
    const err = touched[field] && errors[field];
    const ok =
      touched[field] &&
      !errors[field] &&
      (field === "company"
        ? true
        : (field === "name" ? name : field === "email" ? email : field === "phone" ? phone : message).trim().length > 0);
    return `w-full rounded-2xl border px-5 py-4 text-base text-white placeholder:text-white/30 focus:outline-none transition-all bg-black/55 focus:bg-black/75 ${
      err
        ? "border-red-500/70 focus:border-red-500 shadow-[0_0_0_3px_rgba(239,68,68,0.15)]"
        : ok
        ? "border-emerald-500/50 focus:border-emerald-400"
        : "border-white/15 focus:border-[#5f8bff]"
    } ${extra}`;
  };

  const toggleService = (svc) => {
    setSelectedServices((prev) =>
      prev.includes(svc) ? prev.filter((item) => item !== svc) : [...prev, svc]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSubmitError("");
    const fields = { name, email, phone, company, message };
    const newErrors = {};
    let valid = true;
    for (const [f, v] of Object.entries(fields)) {
      const err = validateContactField(f, v);
      if (err) {
        newErrors[f] = err;
        valid = false;
      }
    }
    setErrors(newErrors);
    setTouched({ name: true, email: true, phone: true, company: true, message: true });
    if (!valid) return;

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
      await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          phone: phone.trim(),
          services: selectedServices,
          message: message.trim(),
          source: "contact-page",
        }),
      });
    } catch {
      // Keep UI responsive even if network is offline
    } finally {
      setLoading(false);
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white">
      <ScrollProgressBar />

      {/* ── Contact Hero ─────────────────────────────────────────────────── */}
      <section className="relative pt-36 pb-16 md:pt-44 md:pb-24 bg-studio-grid overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[780px] h-[380px] rounded-full bg-[#5f8bff]/20 blur-[160px]"
        />

        <div className="relative mx-auto max-w-7xl px-6 md:px-10">
          <RevealDiv variant="up">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-emerald-300 mb-7">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Direct Studio Desk · Mon-Sat 9 AM - 7 PM
            </span>

            <h1
              className="font-black uppercase tracking-tight text-white leading-[0.88] mb-8"
              style={{ fontSize: "clamp(3rem, 9vw, 9rem)" }}
            >
              LET&apos;S BUILD
              <br />
              SOMETHING{" "}
              <span className="bg-gradient-to-r from-[#5f8bff] via-[#a855f7] to-[#22c55e] bg-clip-text text-transparent">
                UNSTOPPABLE.
              </span>
            </h1>

            <p className="max-w-2xl text-base md:text-xl text-white/70 leading-relaxed">
              Whether you need a custom <span className="text-white font-semibold">Mobile App</span>,
              scalable <span className="text-white font-semibold">Web Solution</span>,
              <span className="text-white font-semibold"> AI workflow</span>,
              or high-ROAS <span className="text-white font-semibold">Meta Ads</span>{" "}
              campaigns — reach our engineering &amp; growth team directly.
            </p>
          </RevealDiv>
        </div>
      </section>

      {/* ── Main Contact Split ───────────────────────────────────────────── */}
      <section className="pb-24 md:pb-32">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="flex flex-col lg:flex-row gap-10 items-start">
            {/* Left Studio Info Cards (30%) */}
            <div className="w-full lg:w-[30%] space-y-5">
              <RevealDiv variant="left">
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-7">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#5f8bff]/15 text-[#5f8bff]">
                      <MapPinIcon className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="text-xs font-mono uppercase tracking-widest text-white/45">
                        Office Address
                      </div>
                      <div className="text-lg font-bold text-white">
                        Rawalpindi, Pakistan
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-white/80 leading-relaxed">
                    Office No. 8, First Floor, Mian Plaza<br />
                    Chandni Chowk, Rawalpindi
                  </p>
                </div>
              </RevealDiv>

              <RevealDiv variant="left" delay={80}>
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-7">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                      <MailIcon className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="text-xs font-mono uppercase tracking-widest text-white/45">
                        Email
                      </div>
                      <div className="text-base font-bold text-white">
                        <a 
                          href="mailto:infoprogrammerslabs@gmail.com" 
                          className="hover:text-emerald-400 transition"
                        >
                          infoprogrammerslabs@gmail.com
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </RevealDiv>

              <RevealDiv variant="left" delay={160}>
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-7">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-400">
                      <ClockIcon className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="text-xs font-mono uppercase tracking-widest text-white/45">
                        Phone
                      </div>
                      <div className="text-lg font-bold text-white">
                        <a 
                          href="tel:+923331912898" 
                          className="hover:text-purple-400 transition block"
                        >
                          +92 333 1912898
                        </a>
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-white/45 mb-2">Office Hours</div>
                  <div className="text-sm text-white/80">
                    Monday – Saturday<br />
                    09:00 AM – 07:00 PM
                  </div>
                </div>
              </RevealDiv>
            </div>

            {/* Right Interactive Brief Form (70%) */}
            <div className="w-full lg:w-[70%]">
              <RevealDiv variant="scale" delay={90}>
                <div className="rounded-[2.25rem] border border-white/12 bg-[#0b0c12] p-8 md:p-12 shadow-2xl">
                  {submitted ? (
                    <div className="py-12 text-center space-y-5">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-400">
                        <CheckIcon className="w-7 h-7" />
                      </div>
                      <h2 className="text-3xl font-black text-white">
                        Message Received, {name || "Partner"}.
                      </h2>
                      <p className="text-white/65 max-w-md mx-auto">
                        We&apos;ve logged your inquiry for{" "}
                        <span className="text-white font-semibold">
                          {selectedServices.join(", ") || "Custom Project"}
                        </span>
                        . Our team will follow up at{" "}
                        <span className="text-white">{email}</span> or{" "}
                        <span className="text-white">{phone}</span> within 24 hours.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setName("");
                          setEmail("");
                          setPhone("");
                          setCompany("");
                          setMessage("");
                          setTouched({});
                          setErrors({});
                          setSubmitError("");
                        }}
                        className="rounded-full border border-white/20 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition cursor-pointer"
                      >
                        Send Another Inquiry
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="space-y-7">
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-[0.18em] text-white/55 mb-3.5">
                          What Can We Build or Scale For You?
                        </label>
                        <div className="flex flex-wrap gap-2.5">
                          {SERVICE_OPTIONS.map((svc) => {
                            const active = selectedServices.includes(svc);
                            return (
                              <button
                                key={svc}
                                type="button"
                                onClick={() => toggleService(svc)}
                                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs md:text-sm font-semibold transition-all cursor-pointer ${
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
                            Select at least one service.
                          </p>
                        )}
                      </div>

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
                              placeholder="Enter your full name"
                              maxLength={60}
                              className={inputCls("name", "pr-10")}
                            />
                            <ContactFieldSuccess show={touched.name && !errors.name && name.trim().length >= 2} />
                          </div>
                          <ContactFieldError msg={touched.name ? errors.name : null} />
                        </div>
                        <div>
                          <label className="block text-xs font-mono uppercase tracking-wider text-white/55 mb-2.5">
                            Email Address <span className="text-red-400">*</span>
                          </label>
                          <div className="relative">
                            <input
                              type="email"
                              value={email}
                              onChange={(e) => handleChange("email", e.target.value, setEmail)}
                              onBlur={(e) => handleBlur("email", e.target.value)}
                              placeholder="you@example.com"
                              className={inputCls("email", "pr-10")}
                            />
                            <ContactFieldSuccess show={touched.email && !errors.email && email.trim().length > 0} />
                          </div>
                          <ContactFieldError msg={touched.email ? errors.email : null} />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-xs font-mono uppercase tracking-wider text-white/55 mb-2.5">
                            Phone / WhatsApp Number <span className="text-red-400">*</span>
                          </label>
                          <div className="relative">
                            <input
                              type="tel"
                              value={phone}
                              onChange={(e) => handleChange("phone", e.target.value, setPhone)}
                              onBlur={(e) => handleBlur("phone", e.target.value)}
                              placeholder="03001234567 or +923001234567"
                              maxLength={20}
                              className={inputCls("phone", "pr-10")}
                            />
                            <ContactFieldSuccess show={touched.phone && !errors.phone && phone.trim().length > 0} />
                          </div>
                          <ContactFieldError msg={touched.phone ? errors.phone : null} />
                        </div>
                        <div>
                          <label className="block text-xs font-mono uppercase tracking-wider text-white/55 mb-2.5">
                            Company / Brand Name{" "}
                            <span className="text-white/30 text-[10px] normal-case">(optional)</span>
                          </label>
                          <input
                            type="text"
                            value={company}
                            onChange={(e) => handleChange("company", e.target.value, setCompany)}
                            onBlur={(e) => handleBlur("company", e.target.value)}
                            placeholder="Your company or brand name"
                            maxLength={80}
                            className={inputCls("company")}
                          />
                          <ContactFieldError msg={touched.company ? errors.company : null} />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-white/55 mb-2.5">
                          Project Scope &amp; Goals <span className="text-red-400">*</span>
                        </label>
                        <textarea
                          rows={5}
                          value={message}
                          onChange={(e) => handleChange("message", e.target.value, setMessage)}
                          onBlur={(e) => handleBlur("message", e.target.value)}
                          placeholder="Describe your project requirements, goals, and timeline..."
                          maxLength={1000}
                          className={`${inputCls("message")} resize-none`}
                        />
                        <div className="flex items-start justify-between mt-1">
                          <ContactFieldError msg={touched.message ? errors.message : null} />
                          <span className={`text-[11px] ml-auto font-mono tabular-nums ${message.length > 900 ? "text-amber-400" : "text-white/25"}`}>
                            {message.length}/1000
                          </span>
                        </div>
                      </div>

                      {submitError && (
                        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                          {submitError}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white text-black font-bold text-sm uppercase tracking-wider py-4 hover:bg-white/90 disabled:opacity-60 disabled:cursor-not-allowed transition shadow-xl shadow-white/10 cursor-pointer"
                      >
                        <span>{loading ? "Sending..." : "Send Project Inquiry"}</span>
                        <ArrowUpRightIcon className="w-4 h-4" />
                      </button>
                    </form>
                  )}
                </div>
              </RevealDiv>
            </div>
          </div>
        </div>
      </section>

      {/* ── Kinetic Statement + FAQ Accordion ────────────────────────────── */}
      <section className="border-t border-white/10 py-20 md:py-28 bg-black/40">
        <div className="mx-auto max-w-5xl px-6 md:px-10">
          <KineticWordReveal
            text="ONE CONVERSATION CAN UNLOCK YOUR NEXT APP, WEBSITE, AI ENGINE & META ADS PIPELINE."
            highlightWords={["APP,", "WEBSITE,", "AI", "META", "ADS"]}
            className="font-black uppercase tracking-tight leading-[0.94] text-[clamp(1.8rem,4.5vw,3.8rem)] mb-14"
          />

          <div className="space-y-4">
            {CONTACT_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <RevealDiv key={faq.q} variant="up" delay={idx * 60}>
                  <div className="rounded-2xl border border-white/10 bg-[#0b0c12] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                    >
                      <span className="font-semibold text-base md:text-lg text-white">
                        {faq.q}
                      </span>
                      <ChevronDownIcon
                        className={`w-5 h-5 flex-shrink-0 text-white/60 transition-transform duration-300 ${
                          isOpen ? "rotate-180 text-[#5f8bff]" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm md:text-base text-white/65 leading-relaxed border-t border-white/8 pt-4">
                        {faq.a}
                      </div>
                    )}
                  </div>
                </RevealDiv>
              );
            })}
          </div>
        </div>
      </section>

      <StudioFooter />
    </div>
  );
}

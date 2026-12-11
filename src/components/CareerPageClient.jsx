"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CAREER_CULTURE_PILLARS,
  CAREER_POSITIONS,
} from "@/data/agencyData";
import {
  CounterStat,
  KineticWordReveal,
  ParallaxLayer,
  RevealDiv,
  ScrollProgressBar,
} from "@/components/ScrollMotion";
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  BriefcaseIcon,
  CheckIcon,
  CodeBracketIcon,
  GraduationCapIcon,
  MapPinIcon,
  SmartphoneIcon,
} from "@/components/Icons";
import StudioFooter from "@/components/StudioFooter";

const DEPARTMENTS = ["All", "Instructors", "Internships", "Engineering", "Marketing"];

const CAREER_RULES = {
  name: /^[\p{L}\s.\-']{2,60}$/u,
  email: /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/,
  phone: /^(\+?92|0)?[0-9\s\-().]{9,15}$/,
  url: /^https?:\/\/[^\s/$.?#].[^\s]*$/i,
  blacklist: /<script|javascript:|on\w+\s*=/i,
};

function validateCareerField(field, val) {
  const v = val.trim();
  if (field === "name") {
    if (!v) return "Full name is required.";
    if (v.length < 2) return "Name must be at least 2 characters.";
    if (!CAREER_RULES.name.test(v)) return "Only letters, spaces, dots and hyphens allowed.";
  }
  if (field === "contact") {
    if (!v) return "Email or phone number is required.";
    if (!CAREER_RULES.email.test(v) && !CAREER_RULES.phone.test(v)) {
      return "Enter a valid email or phone (03001234567).";
    }
  }
  if (field === "portfolio") {
    if (!v) return "Portfolio, GitHub, or CV link is required.";
    if (!CAREER_RULES.url.test(v)) return "Enter a valid URL starting with https:// or http://.";
  }
  if (field === "note" && v) {
    if (CAREER_RULES.blacklist.test(v)) return "Invalid characters detected.";
  }
  return null;
}

export default function CareerPageClient() {
  const [department, setDepartment] = useState("All");
  const [selectedRole, setSelectedRole] = useState(CAREER_POSITIONS[0].title);
  
  // Form fields matching database structure
  const [fullName, setFullName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [gender, setGender] = useState("");
  const [jobType, setJobType] = useState("");
  const [expectedSalary, setExpectedSalary] = useState("");
  const [degree, setDegree] = useState("");
  const [fieldOfStudy, setFieldOfStudy] = useState("");
  const [institute, setInstitute] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [experience, setExperience] = useState("");
  const [lastJobTitle, setLastJobTitle] = useState("");
  const [skills, setSkills] = useState("");
  const [previousExperience, setPreviousExperience] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [resume, setResume] = useState(null);
  
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});

  const filteredRoles =
    department === "All"
      ? CAREER_POSITIONS
      : CAREER_POSITIONS.filter((r) => r.department === department);

  const handleApplyClick = (roleTitle) => {
    setSelectedRole(roleTitle);
    setSubmitted(false);
    document.getElementById("apply-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleFieldBlur = (field, val) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((e) => ({ ...e, [field]: validateCareerField(field, val) }));
  };

  const handleFieldChange = (field, val, setter) => {
    setter(val);
    if (touched[field]) {
      setErrors((e) => ({ ...e, [field]: validateCareerField(field, val) }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!fullName || !email || !phone || !degree || !selectedRole) {
      alert("Please fill all required fields");
      return;
    }
    
    if (!resume) {
      alert("Please upload your resume/CV");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("fullName", fullName.trim());
      formData.append("fatherName", fatherName.trim());
      formData.append("email", email.trim());
      formData.append("phone", phone.trim());
      formData.append("city", city.trim());
      formData.append("gender", gender);
      formData.append("position", selectedRole);
      formData.append("jobType", jobType);
      formData.append("expectedSalary", expectedSalary.trim());
      formData.append("degree", degree);
      formData.append("fieldOfStudy", fieldOfStudy.trim());
      formData.append("institute", institute.trim());
      formData.append("graduationYear", graduationYear.trim());
      formData.append("experience", experience);
      formData.append("lastJobTitle", lastJobTitle.trim());
      formData.append("skills", skills.trim());
      formData.append("previousExperience", previousExperience.trim());
      formData.append("coverLetter", coverLetter.trim());
      formData.append("portfolioUrl", portfolioUrl.trim());
      formData.append("resume", resume);

      const isNextDev =
        typeof window !== "undefined" &&
        (window.location.port === "3000" || window.location.port === "3001");
      const url = isNextDev
        ? `http://${window.location.hostname}/my-app/api/careers.php`
        : "/api/careers.php";

      const response = await fetch(url, {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        setSubmitted(true);
      } else {
        alert("Failed to submit application. Please try again.");
      }
    } catch (error) {
      console.error("Submit error:", error);
      alert("An error occurred. Please try again.");
    }
  };

  const getRoleIcon = (id) => {
    if (id.includes("mobile")) return SmartphoneIcon;
    if (id.includes("instructor")) return GraduationCapIcon;
    if (id.includes("intern") || id.includes("engineer")) return CodeBracketIcon;
    return BriefcaseIcon;
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white">
      <ScrollProgressBar />

      {/* ── Career Hero ──────────────────────────────────────────────────── */}
      <section className="relative pt-36 pb-20 md:pt-44 md:pb-28 bg-studio-grid overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[380px] rounded-full bg-emerald-500/15 blur-[160px]"
        />

        <div className="relative mx-auto max-w-7xl px-6 md:px-10">
          <RevealDiv variant="up">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-emerald-300 mb-7">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Software House Careers &amp; Mentorship
            </span>

            <h1
              className="font-black uppercase tracking-tight text-white leading-[0.88] mb-8"
              style={{ fontSize: "clamp(3rem, 9vw, 9rem)" }}
            >
              BUILD WITH US.
              <br />
              TEACH.{" "}
              <span className="bg-gradient-to-r from-[#5f8bff] via-[#a855f7] to-[#22c55e] bg-clip-text text-transparent">
                SHIP REAL CODE.
              </span>
            </h1>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <p className="max-w-2xl text-base md:text-xl text-white/70 leading-relaxed">
                Programmers Lab is a full-cycle{" "}
                <span className="text-white font-semibold">Software House &amp; Tech Studio</span>{" "}
                building client software, Framer &amp; Next.js platforms, and global
                freelance/enterprise deliveries. We are actively hiring{" "}
                <span className="text-white font-semibold">IT Instructors</span>,{" "}
                <span className="text-white font-semibold">Senior Mobile App Instructors</span>, and{" "}
                <span className="text-white font-semibold">Web Developer Interns</span>.
              </p>

              <div className="flex flex-wrap gap-3">
                <a
                  href="#open-positions"
                  className="inline-flex items-center gap-2 rounded-full bg-white text-black font-bold text-xs md:text-sm uppercase tracking-wider px-6 py-3.5 hover:bg-white/90 transition"
                >
                  <span>View Open Positions</span>
                  <ArrowDownIcon className="w-4 h-4" />
                </a>
                <a
                  href="#apply-form"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 text-white font-bold text-xs md:text-sm uppercase tracking-wider px-6 py-3.5 hover:border-white/40 transition"
                >
                  <span>Apply Directly</span>
                  <ArrowUpRightIcon className="w-4 h-4" />
                </a>
              </div>
            </div>
          </RevealDiv>

          {/* Parallax Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-16">
            <ParallaxLayer speed={-12}>
              <RevealDiv variant="scale">
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-6">
                  <div className="text-3xl md:text-4xl font-black text-white">
                    <CounterStat end={5} suffix=" Open Roles" />
                  </div>
                  <div className="text-xs font-mono uppercase tracking-widest text-[#5f8bff] mt-2">
                    Instructors · Interns · Engineers
                  </div>
                </div>
              </RevealDiv>
            </ParallaxLayer>

            <ParallaxLayer speed={12}>
              <RevealDiv variant="scale" delay={80}>
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-6">
                  <div className="text-3xl md:text-4xl font-black text-emerald-400">
                    Framer + Next.js
                  </div>
                  <div className="text-xs font-mono uppercase tracking-widest text-white/60 mt-2">
                    Global Client &amp; Firm Stack
                  </div>
                </div>
              </RevealDiv>
            </ParallaxLayer>

            <ParallaxLayer speed={-10}>
              <RevealDiv variant="scale" delay={160}>
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-6">
                  <div className="text-3xl md:text-4xl font-black text-purple-400">
                    100% Live
                  </div>
                  <div className="text-xs font-mono uppercase tracking-widest text-white/60 mt-2">
                    Production Sprints &amp; Mentorship
                  </div>
                </div>
              </RevealDiv>
            </ParallaxLayer>
          </div>
        </div>
      </section>

      {/* ── Culture & How Our Firm Works ─────────────────────────────────── */}
      <section className="border-t border-b border-white/10 py-20 md:py-28 bg-black/40">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <KineticWordReveal
            text="WE OPERATE AS A MODERN SOFTWARE FIRM BUILDING ON FRAMER, NEXT.JS, MOBILE & AI FOR GLOBAL CLIENTS."
            highlightWords={["SOFTWARE", "FIRM", "FRAMER,", "NEXT.JS,", "MOBILE", "AI"]}
            className="font-black uppercase tracking-tight leading-[0.94] text-[clamp(1.9rem,4.8vw,4.3rem)] mb-16"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CAREER_CULTURE_PILLARS.map((pillar, idx) => (
              <RevealDiv key={pillar.title} variant="up" delay={idx * 80}>
                <div className="h-full rounded-3xl border border-white/10 bg-[#0b0c12] p-7">
                  <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#5f8bff] mb-3">
                    0{idx + 1} {"//"} Studio Standard
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold text-white mb-3">
                    {pillar.title}
                  </h2>
                  <p className="text-sm md:text-base text-white/65 leading-relaxed">
                    {pillar.detail}
                  </p>
                </div>
              </RevealDiv>
            ))}
          </div>
        </div>
      </section>

      {/* ── Open Positions ───────────────────────────────────────────────── */}
      <section id="open-positions" className="py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <RevealDiv variant="up" className="mb-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <span className="inline-block rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-white/75 mb-5">
                  Hiring Now
                </span>
                <h2
                  className="font-black uppercase tracking-tight text-white leading-[0.9]"
                  style={{ fontSize: "clamp(2.4rem, 6vw, 5.4rem)" }}
                >
                  OPEN POSITIONS &amp;
                  <br />
                  <span className="text-stroke-white">INTERNSHIPS.</span>
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {DEPARTMENTS.map((dept) => {
                  const active = department === dept;
                  return (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => setDepartment(dept)}
                      className={`rounded-full px-4 py-2 text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                        active
                          ? "bg-white text-black shadow-lg shadow-white/10"
                          : "border border-white/15 bg-white/5 text-white/70 hover:text-white hover:border-white/35"
                      }`}
                    >
                      {dept}
                    </button>
                  );
                })}
              </div>
            </div>
          </RevealDiv>

          <div className="space-y-6">
            {filteredRoles.map((role, idx) => {
              const RoleIcon = getRoleIcon(role.id);
              return (
                <RevealDiv key={role.id} variant="up" delay={idx * 65}>
                  <article className="rounded-[2rem] border border-white/10 bg-[#0b0c12] p-7 md:p-10 hover:border-white/25 transition-all duration-300">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-7">
                      <div className="flex items-start gap-4">
                        <span
                          className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/5"
                          style={{ color: role.accent }}
                        >
                          <RoleIcon className="w-5 h-5" />
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span
                              className="rounded-full border px-3 py-0.5 text-[11px] font-mono uppercase tracking-wider"
                              style={{
                                color: role.accent,
                                borderColor: `${role.accent}45`,
                                backgroundColor: `${role.accent}18`,
                              }}
                            >
                              {role.level}
                            </span>
                            <span className="rounded-full border border-white/12 bg-white/5 px-3 py-0.5 text-[11px] font-mono text-white/70">
                              {role.type}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs text-white/55">
                              <MapPinIcon className="w-3.5 h-3.5" />
                              {role.location}
                            </span>
                          </div>
                          <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight">
                            {role.title}
                          </h3>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleApplyClick(role.title)}
                        className="inline-flex items-center gap-2 self-start rounded-full bg-white text-black font-bold text-xs md:text-sm uppercase tracking-wider px-6 py-3 hover:bg-white/90 transition cursor-pointer"
                      >
                        <span>Apply Now</span>
                        <ArrowUpRightIcon className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-white/70 text-base leading-relaxed mb-7 max-w-3xl">
                      {role.summary}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-white/10">
                      <div>
                        <div className="text-xs font-mono uppercase tracking-widest text-white/45 mb-3">
                          What You&apos;ll Do
                        </div>
                        <ul className="space-y-2.5">
                          {role.responsibilities.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-sm text-white/80"
                            >
                              <span
                                className="mt-0.5 flex-shrink-0"
                                style={{ color: role.accent }}
                              >
                                <CheckIcon className="w-4 h-4" />
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <div className="text-xs font-mono uppercase tracking-widest text-white/45 mb-3">
                          What We Look For
                        </div>
                        <ul className="space-y-2.5">
                          {role.requirements.map((req) => (
                            <li
                              key={req}
                              className="flex items-start gap-2.5 text-sm text-white/75"
                            >
                              <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-white/50" />
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </article>
                </RevealDiv>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Quick Application Form ───────────────────────────────────────── */}
      <section
        id="apply-form"
        className="py-24 md:py-32 border-t border-white/10 bg-gradient-to-b from-[#0b0c12] to-[#050507]"
      >
        <div className="mx-auto max-w-4xl px-6 md:px-10">
          <RevealDiv variant="scale">
            <div className="rounded-[2rem] border border-white/12 bg-[#0b0c12] p-7 md:p-11 shadow-2xl">
              <div className="mb-8">
                <span className="text-xs font-mono uppercase tracking-[0.22em] text-[#5f8bff]">
                  Direct Application
                </span>
                <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white mt-2">
                  JOIN PROGRAMMERS LAB.
                </h2>
                <p className="text-white/60 text-sm md:text-base mt-2">
                  Applying as an IT Instructor, Senior Mobile App Instructor, or Web Developer Intern? Send your details below.
                </p>
              </div>

              {submitted ? (
                <div className="py-10 text-center space-y-5">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-400">
                    <CheckIcon className="w-7 h-7" />
                  </div>
                  <h3 className="text-2xl md:text-3xl font-black text-white">
                    Application Submitted, {fullName || "Candidate"}.
                  </h3>
                  <p className="text-white/65 max-w-md mx-auto">
                    We received your application for{" "}
                    <span className="text-white font-semibold">{selectedRole}</span>.
                    Our hiring lead will review your portfolio and email{" "}
                    <span className="text-white">{email}</span> within 48 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="rounded-full border border-white/20 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition cursor-pointer"
                  >
                    Apply for Another Role
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  {/* Position Selection */}
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-widest text-white/50 mb-3">
                      Select Position <span className="text-red-400">*</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {CAREER_POSITIONS.map((role) => {
                        const active = selectedRole === role.title;
                        return (
                          <button
                            key={role.id}
                            type="button"
                            onClick={() => setSelectedRole(role.title)}
                            className={`rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                              active
                                ? "bg-[#5f8bff] text-white shadow-lg shadow-[#5f8bff]/25"
                                : "border border-white/15 bg-white/5 text-white/70 hover:text-white"
                            }`}
                          >
                            {role.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Personal Information */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                        Full Name <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Enter your full name"
                        required
                        className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                        Father Name
                      </label>
                      <input
                        type="text"
                        value={fatherName}
                        onChange={(e) => setFatherName(e.target.value)}
                        placeholder="Enter father's name"
                        className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                        Email <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your.email@example.com"
                        required
                        className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                        Phone <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="03001234567"
                        required
                        className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Location & Demographics */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                        City
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g., Rawalpindi, Islamabad"
                        className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                        Gender
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white focus:border-[#5f8bff] focus:outline-none"
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  {/* Job Preferences */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                        Job Type
                      </label>
                      <select
                        value={jobType}
                        onChange={(e) => setJobType(e.target.value)}
                        className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white focus:border-[#5f8bff] focus:outline-none"
                      >
                        <option value="">Select Job Type</option>
                        <option value="Full Time">Full Time</option>
                        <option value="Part Time">Part Time</option>
                        <option value="Internship">Internship</option>
                        <option value="Hybrid">Hybrid</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                        Expected Salary
                      </label>
                      <input
                        type="text"
                        value={expectedSalary}
                        onChange={(e) => setExpectedSalary(e.target.value)}
                        placeholder="e.g., 50,000 PKR"
                        className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Education */}
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                      Degree <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      required
                      className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white focus:border-[#5f8bff] focus:outline-none"
                    >
                      <option value="">Select Degree</option>
                      <option value="Matric">Matric</option>
                      <option value="Intermediate / FSc / FA">Intermediate / FSc / FA</option>
                      <option value="Bachelor's (BS/BCS/BBA)">Bachelor's (BS/BCS/BBA)</option>
                      <option value="Master's (MS/MCS/MBA)">Master's (MS/MCS/MBA)</option>
                      <option value="PhD">PhD</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                        Field of Study
                      </label>
                      <input
                        type="text"
                        value={fieldOfStudy}
                        onChange={(e) => setFieldOfStudy(e.target.value)}
                        placeholder="e.g., Computer Science"
                        className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                        Institute
                      </label>
                      <input
                        type="text"
                        value={institute}
                        onChange={(e) => setInstitute(e.target.value)}
                        placeholder="e.g., NUML, COMSATS"
                        className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                      Graduation Year
                    </label>
                    <input
                      type="text"
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      placeholder="e.g., 2024"
                      className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                    />
                  </div>

                  {/* Experience */}
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                      Experience Level
                    </label>
                    <select
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white focus:border-[#5f8bff] focus:outline-none"
                    >
                      <option value="">Select Experience</option>
                      <option value="Fresh / No Experience">Fresh / No Experience</option>
                      <option value="Less than 1 year">Less than 1 year</option>
                      <option value="1–2 years">1–2 years</option>
                      <option value="2–5 years">2–5 years</option>
                      <option value="5+ years">5+ years</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                      Last Job Title
                    </label>
                    <input
                      type="text"
                      value={lastJobTitle}
                      onChange={(e) => setLastJobTitle(e.target.value)}
                      placeholder="e.g., Junior Developer"
                      className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                    />
                  </div>

                  {/* Skills & Portfolio */}
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                      Skills
                    </label>
                    <textarea
                      rows={2}
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                      placeholder="e.g., React.js, Next.js, Flutter, Python, Figma"
                      className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                      Previous Experience Details
                    </label>
                    <textarea
                      rows={3}
                      value={previousExperience}
                      onChange={(e) => setPreviousExperience(e.target.value)}
                      placeholder="Describe your previous work experience, projects, or internships..."
                      className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                      Cover Letter / Why You Want to Join
                    </label>
                    <textarea
                      rows={4}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      placeholder="Tell us why you want to join Programmers Lab..."
                      className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                      Portfolio / GitHub / LinkedIn URL
                    </label>
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://github.com/username"
                      className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                    />
                  </div>

                  {/* Resume Upload */}
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                      Resume / CV (PDF only) <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => setResume(e.target.files[0])}
                      required
                      className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#5f8bff] file:text-white hover:file:bg-[#5f8bff]/90 file:cursor-pointer focus:border-[#5f8bff] focus:outline-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4">
                    <Link
                      href="/contact"
                      className="text-xs font-mono uppercase tracking-wider text-white/55 hover:text-white"
                    >
                      Questions? Visit Contact Studio →
                    </Link>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-white text-black font-bold text-sm uppercase tracking-wider px-8 py-4 hover:bg-white/90 transition cursor-pointer"
                    >
                      <span>Submit Application</span>
                      <ArrowUpRightIcon className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </RevealDiv>
        </div>
      </section>

      <StudioFooter />
    </div>
  );
}

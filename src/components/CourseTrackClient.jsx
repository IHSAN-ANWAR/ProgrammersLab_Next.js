"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { COURSE_TRACKS } from "@/data/agencyData";
import { RevealDiv, ScrollProgressBar } from "@/components/ScrollMotion";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  ClockIcon,
  GraduationCapIcon,
  MapPinIcon,
} from "@/components/Icons";
import StudioFooter from "@/components/StudioFooter";

export default function CourseTrackClient({ track }) {
  const [liveCourses, setLiveCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [selectedModule, setSelectedModule] = useState(track.title);
  const [studentName, setStudentName] = useState("");
  const [studentContact, setStudentContact] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const otherTracks = COURSE_TRACKS.filter((t) => t.slug !== track.slug);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const isNextDev =
          typeof window !== "undefined" &&
          (window.location.port === "3000" || window.location.port === "3001");
        const url = isNextDev
          ? `http://${window.location.hostname}/my-app/api/get_courses.php?t=${Date.now()}`
          : `/api/get_courses.php?t=${Date.now()}`;
        const r = await fetch(url, { cache: "no-store" });
        const data = await r.json();
        if (active && data?.ok && Array.isArray(data.courses)) {
          const titleKey = track.title.toLowerCase();
          const shortKey = track.shortTitle.toLowerCase();
          const matched = data.courses.filter((c) => {
            if (Number(c.is_active) !== 1) return false;
            const cat = String(c.category || "").toLowerCase();
            return cat === titleKey || cat.includes(shortKey) || titleKey.includes(cat);
          });
          setLiveCourses(matched);
          if (matched.length > 0) {
            setSelectedModule(matched[0].name);
          }
        }
      } catch {
        // Keep empty if fetch fails
      } finally {
        if (active) setLoadingCourses(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [track.title, track.shortTitle]);

  const handleSubmit = async (e) => {
    e.preventDefault();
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
          name: studentName.trim(),
          email: studentContact.trim(),
          services: [selectedModule],
          message: `Orientation & admission request for ${selectedModule} (${track.title})`,
          source: "course-track",
        }),
      });
    } catch {
      // Keep UI responsive
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white">
      <ScrollProgressBar />

      {/* ── Track Hero ───────────────────────────────────────────────────── */}
      <section className="relative pt-36 pb-20 md:pt-44 md:pb-24 bg-studio-grid overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[740px] h-[360px] rounded-full blur-[160px] opacity-25"
          style={{ background: track.accent }}
        />

        <div className="relative mx-auto max-w-7xl px-6 md:px-10">
          <RevealDiv variant="up">
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <Link
                href="/courses"
                className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-mono uppercase tracking-wider text-white/75 hover:text-white"
              >
                ← All Courses
              </Link>
              <span
                className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-mono uppercase tracking-wider"
                style={{
                  color: track.accent,
                  borderColor: `${track.accent}45`,
                  backgroundColor: `${track.accent}18`,
                }}
              >
                <GraduationCapIcon className="w-3.5 h-3.5" />
                Track {track.num}
              </span>
            </div>

            <h1
              className="font-black uppercase tracking-tight text-white leading-[0.9] mb-6"
              style={{ fontSize: "clamp(2.8rem, 8.2vw, 7.6rem)" }}
            >
              {track.title}
            </h1>

            <p
              className="text-xl md:text-2xl font-semibold mb-4 max-w-3xl"
              style={{ color: track.accent }}
            >
              {track.headline}
            </p>

            <p className="text-base md:text-lg text-white/70 max-w-3xl leading-relaxed mb-8">
              {track.description}
            </p>

            <div className="flex flex-wrap gap-4 text-xs md:text-sm font-mono text-white/75 mb-8">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/60 px-4 py-2">
                <ClockIcon className="w-4 h-4" style={{ color: track.accent }} />
                Duration: {track.duration}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/60 px-4 py-2">
                <MapPinIcon className="w-4 h-4" style={{ color: track.accent }} />
                {track.campus}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/60 px-4 py-2">
                {track.batches}
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/auth?mode=register&course=${encodeURIComponent(
                  selectedModule || track.title
                )}`}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs md:text-sm uppercase tracking-wider px-6 py-3.5 transition shadow-lg shadow-emerald-950/40"
              >
                <span>Register &amp; Enroll</span>
                <ArrowUpRightIcon className="w-4 h-4" />
              </Link>
              <Link
                href="/auth?mode=login"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 text-white font-bold text-xs md:text-sm uppercase tracking-wider px-6 py-3.5 hover:border-white/50 hover:bg-white/10 transition"
              >
                <span>Student Login</span>
                <ArrowUpRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </RevealDiv>
        </div>
      </section>

      {/* ── Sub-Courses & Enrollment Split ───────────────────────────────── */}
      <section className="py-16 md:py-24 border-t border-white/10">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Courses Breakdown */}
            <div className="lg:col-span-7 space-y-6">
              <RevealDiv variant="up">
                <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tight text-white mb-2">
                  Courses Included in This Track
                </h2>
                <p className="text-sm text-white/60 mb-6">
                  Select any specialized module below to inquire or enroll directly.
                </p>
              </RevealDiv>

              {loadingCourses ? (
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-8 text-center text-sm text-white/60">
                  Loading courses...
                </div>
              ) : liveCourses.length === 0 ? (
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-8 text-center space-y-3">
                  <p className="text-sm text-white/60">No courses added in this category yet.</p>
                  <Link
                    href="/courses"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/10 transition"
                  >
                    Browse All Courses
                  </Link>
                </div>
              ) : (
                liveCourses.map((course, idx) => {
                  const tools = String(course.tech_stack || "")
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean);
                  const courseSlug =
                    course.slug ||
                    String(course.name || "")
                      .toLowerCase()
                      .replace(/\s+/g, "-")
                      .replace(/[^\w-]/g, "");
                  return (
                    <RevealDiv key={course.id} variant="up" delay={idx * 70}>
                      <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-7 hover:border-white/25 transition">
                        {course.image_url && (
                          <div className="mb-5 aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black">
                            <img
                              src={course.image_url}
                              alt={course.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                          <span
                            className="text-xs font-mono uppercase tracking-wider"
                            style={{ color: track.accent }}
                          >
                            Course 0{idx + 1} · {course.duration || track.duration}
                          </span>
                          <div className="flex items-center gap-4">
                            <Link
                              href={`/courses/detail?id=${course.id}&slug=${encodeURIComponent(courseSlug)}`}
                              className="text-xs font-bold uppercase tracking-wider text-[#5f8bff] hover:underline"
                            >
                              View Details →
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedModule(course.name);
                                setSubmitted(false);
                              }}
                              className="text-xs font-bold uppercase tracking-wider text-white/80 hover:text-white underline underline-offset-4 cursor-pointer"
                            >
                              Select Course
                            </button>
                          </div>
                        </div>

                        <h3 className="text-xl md:text-2xl font-bold text-white mb-2">
                          {course.name}
                        </h3>
                        {course.price > 0 && (
                          <div className="mb-3 inline-flex items-center gap-3 rounded-xl border border-white/10 bg-black/50 px-3.5 py-1.5 text-xs">
                            <span className="font-bold text-white">Rs. {Number(course.price).toLocaleString()}</span>
                            {course.installment_price > 0 && (
                              <span className="text-[#5f8bff]">Installment: Rs. {Number(course.installment_price).toLocaleString()}</span>
                            )}
                          </div>
                        )}
                        <p className="text-sm md:text-base text-white/65 leading-relaxed mb-5 line-clamp-3">
                          {course.description || `Learn ${course.name} with practical projects at Programmers Lab.`}
                        </p>

                        {tools.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {tools.map((tool) => (
                              <span
                                key={tool}
                                className="rounded-full border border-white/10 bg-black/60 px-3 py-1 text-xs font-mono text-white/75"
                              >
                                {tool}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </RevealDiv>
                  );
                })
              )}

              {/* Track Outcomes */}
              <RevealDiv variant="up" delay={180}>
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-7">
                  <div className="text-xs font-mono uppercase tracking-widest text-white/50 mb-4">
                    Key Outcomes &amp; Perks
                  </div>
                  <ul className="space-y-3">
                    {track.outcomes.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm md:text-base text-white/85">
                        <span className="mt-0.5 flex-shrink-0" style={{ color: track.accent }}>
                          <CheckIcon className="w-4 h-4" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </RevealDiv>
            </div>

            {/* Right Sticky Enrollment Form */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <RevealDiv variant="scale">
                <div className="rounded-[2rem] border border-white/12 bg-[#0b0c12] p-7 md:p-8 shadow-2xl">
                  <div className="text-xs font-mono uppercase tracking-[0.2em] text-emerald-400 mb-2">
                    Admissions Open
                  </div>
                  <h3 className="text-2xl font-black uppercase text-white mb-5">
                    Enroll in {track.shortTitle}
                  </h3>

                  {submitted ? (
                    <div className="py-8 text-center space-y-4">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-400">
                        <CheckIcon className="w-6 h-6" />
                      </div>
                      <h4 className="text-xl font-bold text-white">
                        Seat Request Sent, {studentName}.
                      </h4>
                      <p className="text-sm text-white/65">
                        We&apos;ll send the batch schedule and fee details for{" "}
                        <span className="text-white font-semibold">{selectedModule}</span>{" "}
                        to <span className="text-white">{studentContact}</span>.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-white hover:bg-white/10 transition cursor-pointer"
                      >
                        Reset Form
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                          Selected Course Module
                        </label>
                        <select
                          value={selectedModule}
                          onChange={(e) => setSelectedModule(e.target.value)}
                          className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white focus:border-[#5f8bff] focus:outline-none"
                        >
                          {liveCourses.length > 0 ? (
                            liveCourses.map((c) => (
                              <option key={c.id} value={c.name}>
                                {c.name}
                              </option>
                            ))
                          ) : (
                            <option value={track.title}>{track.title}</option>
                          )}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          placeholder="Enter your full name"
                          className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                          WhatsApp / Email
                        </label>
                        <input
                          type="text"
                          required
                          value={studentContact}
                          onChange={(e) => setStudentContact(e.target.value)}
                          placeholder="+92 300 0000000"
                          className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white text-black font-bold text-xs md:text-sm uppercase tracking-wider py-3.5 hover:bg-white/90 transition cursor-pointer"
                      >
                        <span>Book Free Orientation</span>
                        <ArrowUpRightIcon className="w-4 h-4" />
                      </button>
                    </form>
                  )}
                </div>
              </RevealDiv>
            </div>
          </div>

          {/* Other Tracks Strip */}
          <div className="mt-24 pt-12 border-t border-white/10">
            <h3 className="text-xl font-black uppercase tracking-tight text-white mb-6">
              Explore Other Programmers Lab Tracks
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {otherTracks.map((t) => (
                <Link
                  key={t.slug}
                  href={`/courses/${t.slug}`}
                  className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#0b0c12] px-5 py-4 hover:border-white/30 transition"
                >
                  <div>
                    <div className="text-[11px] font-mono" style={{ color: t.accent }}>
                      {t.duration}
                    </div>
                    <div className="text-base font-bold text-white">{t.title}</div>
                  </div>
                  <ArrowRightIcon className="w-4 h-4 text-white/60 group-hover:text-white group-hover:translate-x-1 transition" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <StudioFooter />
    </div>
  );
}

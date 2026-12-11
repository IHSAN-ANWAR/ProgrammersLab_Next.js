"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { COURSE_HIGHLIGHTS, COURSE_TRACKS } from "@/data/agencyData";
import {
  KineticWordReveal,
  RevealDiv,
  ScrollProgressBar,
} from "@/components/ScrollMotion";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  ClockIcon,
  GraduationCapIcon,
  MapPinIcon,
} from "@/components/Icons";
import StudioFooter from "@/components/StudioFooter";

const TRACK_TABS = ["All Tracks", ...COURSE_TRACKS.map((t) => t.shortTitle)];

export default function CoursesPageClient() {
  const [selectedTab, setSelectedTab] = useState("All Tracks");
  const [selectedCourse, setSelectedCourse] = useState("Full Stack Web Development");
  const [batchType, setBatchType] = useState("Morning Batch (On-Campus)");
  const [studentName, setStudentName] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [enrolled, setEnrolled] = useState(false);
  const [liveCourses, setLiveCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const isNextDev =
          typeof window !== "undefined" &&
          (window.location.port === "3000" || window.location.port === "3001");
        const host = typeof window !== "undefined" ? window.location.hostname : "localhost";
        const phpUrl = isNextDev
          ? `http://${host}/my-app/api/get_courses.php?t=${Date.now()}`
          : `/api/get_courses.php?t=${Date.now()}`;

        let data = null;
        try {
          const r = await fetch(phpUrl, { cache: "no-store" });
          if (r.ok) data = await r.json();
        } catch {}

        if (!data?.ok) {
          try {
            const r = await fetch("/api/courses/");
            if (r.ok) data = await r.json();
          } catch {}
        }

        if (active && data?.ok && Array.isArray(data.courses)) {
          setLiveCourses(data.courses.filter((c) => Number(c.is_active) === 1));
        }
      } catch {
        // Failed to load courses
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Group courses by category
  const groupedCourses = liveCourses.reduce((acc, course) => {
    const category = course.category || 'Other';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(course);
    return acc;
  }, {});

  // Get unique categories for tabs
  const categories = ['All Tracks', ...Object.keys(groupedCourses).sort()];

  // Filter courses based on selected tab
  const displayCourses = selectedTab === 'All Tracks' 
    ? liveCourses 
    : liveCourses.filter(c => c.category === selectedTab);

  const handleEnrollPick = (courseName) => {
    setSelectedCourse(courseName);
    setEnrolled(false);
    document.getElementById("course-enroll")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleEnrollSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: studentName,
          email: studentPhone,
          services: [selectedCourse, batchType],
          message: `Course enrollment request for ${selectedCourse} (${batchType})`,
          source: "courses-page",
        }),
      });
    } catch {
      // Keep UI responsive
    }
    setEnrolled(true);
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white">
      <ScrollProgressBar />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative pt-36 pb-20 md:pt-44 md:pb-28 bg-studio-grid overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[380px] rounded-full bg-[#5f8bff]/20 blur-[160px]"
        />

        <div className="relative mx-auto max-w-7xl px-6 md:px-10">
          <RevealDiv variant="up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-white/80 mb-7">
              <GraduationCapIcon className="w-4 h-4 text-[#5f8bff]" />
              Programmers Lab · Chandni Chowk, Rawalpindi &amp; Islamabad
            </span>

            <h1
              className="font-black uppercase tracking-tight text-white leading-[0.88] mb-8"
              style={{ fontSize: "clamp(3rem, 9vw, 8.8rem)" }}
            >
              BEST COMPUTER
              <br />
              COURSES IN{" "}
              <span className="bg-gradient-to-r from-[#5f8bff] via-[#a855f7] to-[#22c55e] bg-clip-text text-transparent">
                RAWALPINDI.
              </span>
            </h1>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <p className="max-w-2xl text-base md:text-xl text-white/70 leading-relaxed">
                Job-oriented, 100% practical short IT courses in{" "}
                <span className="text-white font-semibold">Web Development</span>,{" "}
                <span className="text-white font-semibold">Mobile App Dev</span>,{" "}
                <span className="text-white font-semibold">Graphic &amp; UI/UX Designing</span>,{" "}
                <span className="text-white font-semibold">Digital Marketing &amp; Meta Ads</span>,{" "}
                <span className="text-white font-semibold">Programming</span>,{" "}
                <span className="text-white font-semibold">Freelancing</span>, and{" "}
                <span className="text-white font-semibold">Database Management</span>.
              </p>

              <div className="flex flex-wrap gap-3">
                <a
                  href="#tracks"
                  className="inline-flex items-center gap-2 rounded-full bg-white text-black font-bold text-xs md:text-sm uppercase tracking-wider px-6 py-3.5 hover:bg-white/90 transition"
                >
                  <span>Browse All Courses</span>
                  <ArrowDownIcon className="w-4 h-4" />
                </a>
                <Link
                  href="/auth?mode=login"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 text-white font-bold text-xs md:text-sm uppercase tracking-wider px-6 py-3.5 hover:border-white/50 hover:bg-white/10 transition"
                >
                  <span>Login</span>
                  <ArrowUpRightIcon className="w-4 h-4" />
                </Link>
                <Link
                  href="/auth?mode=register"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs md:text-sm uppercase tracking-wider px-6 py-3.5 transition shadow-lg shadow-emerald-950/40"
                >
                  <span>Register &amp; Enroll</span>
                  <ArrowUpRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </RevealDiv>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-14">
            {COURSE_HIGHLIGHTS.map((item, idx) => (
              <RevealDiv key={item.label} variant="scale" delay={idx * 60}>
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-6">
                  <div className="text-[11px] font-mono uppercase tracking-widest text-white/45">
                    {item.label}
                  </div>
                  <div className="text-2xl font-black text-white mt-1">
                    {item.value}
                  </div>
                  <div className="text-xs text-white/55 mt-1">{item.detail}</div>
                </div>
              </RevealDiv>
            ))}
          </div>
        </div>
      </section>

      {/* ── Kinetic Manifesto ────────────────────────────────────────────── */}
      <section className="border-t border-b border-white/10 py-16 md:py-24 bg-black/40">
        <div className="mx-auto max-w-7xl px-6 md:px-10 space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#5f8bff]/40 bg-[#5f8bff]/15 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-[#9cb8ff]">
            Become A Solutioner · Join Us
          </div>
          <KineticWordReveal
            text="WE DON'T JUST BUILD SOLUTIONS — WE WANT TO BECOME A SOLUTIONER. JOIN US, WE TRAIN YOU IF YOU WANT TO LEARN."
            highlightWords={["SOLUTIONS", "SOLUTIONER.", "JOIN", "TRAIN", "LEARN."]}
            className="font-black uppercase tracking-tight leading-[0.94] text-[clamp(1.9rem,4.9vw,4.5rem)]"
          />
          <p className="max-w-2xl text-base md:text-lg text-white/70 leading-relaxed">
            Learn inside an active software house — build real projects, master
            production tools, and earn internships &amp; freelance clients.
          </p>
        </div>
      </section>

      {/* ── Filterable Course Catalog ────────────────────────────────────── */}
      <section id="tracks" className="py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <RevealDiv variant="up" className="mb-12">
            <div className="flex flex-wrap gap-2">
              {categories.map((tab) => {
                const active = selectedTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSelectedTab(tab)}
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
          </RevealDiv>

          {loading ? (
            <div className="py-20 text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-white/20 border-t-white"></div>
              <p className="mt-4 text-white/60">Loading courses...</p>
            </div>
          ) : displayCourses.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-white/60">No courses available</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayCourses.map((course, idx) => {
                // Parse tech stack if stored as string
                const techStack = course.tech_stack 
                  ? (typeof course.tech_stack === 'string' ? course.tech_stack.split(',').map(t => t.trim()) : course.tech_stack)
                  : [];

                return (
                  <RevealDiv key={course.id} variant="up" delay={idx * 50}>
                    <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-black/55 p-6 hover:border-white/25 transition h-full">
                      <div>
                        {course.image_url && (
                          <div className="mb-4 aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black">
                            <img
                              src={
                                course.image_url.startsWith("http") || course.image_url.startsWith("/")
                                  ? course.image_url
                                  : typeof window !== "undefined" && (window.location.port === "3000" || window.location.port === "3001")
                                    ? `http://${window.location.hostname}/my-app/uploads/${course.image_url}`
                                    : `/uploads/${course.image_url}`
                              }
                              alt={course.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
                            {course.duration || '3 Months'}
                          </span>
                          <span className="text-[11px] font-mono text-white/40">
                            Certificate
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">
                          {course.name}
                        </h3>
                        <p className="text-sm text-white/60 leading-relaxed mb-4 line-clamp-3">
                          {course.description || `Learn ${course.name} from basics to advanced level.`}
                        </p>
                        
                        {/* Tech Stack Tags */}
                        {techStack.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-5">
                            {techStack.slice(0, 5).map((tool, i) => (
                              <span
                                key={i}
                                className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-mono text-white/75"
                              >
                                {tool}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Pricing */}
                        {course.price > 0 && (
                          <div className="mb-4 rounded-xl border border-white/10 bg-black/40 p-3">
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <div className="text-[10px] font-mono text-white/40 uppercase mb-0.5">Fee</div>
                                <div className="text-base font-black text-white">
                                  Rs. {course.price.toLocaleString()}
                                </div>
                              </div>
                              {course.installment_price > 0 && (
                                <div className="text-right">
                                  <div className="text-[10px] font-mono text-white/40 uppercase mb-0.5">Installment</div>
                                  <div className="text-sm font-bold text-[#5f8bff]">
                                    Rs. {course.installment_price.toLocaleString()}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <Link
                          href={`/courses/detail?id=${course.id}&slug=${encodeURIComponent(
                            course.slug ||
                              course.name
                                .toLowerCase()
                                .replace(/\s+/g, "-")
                                .replace(/[^\w-]/g, "")
                          )}`}
                          className="flex-1 text-center rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-white text-xs font-bold uppercase tracking-wider py-3 transition"
                        >
                          View Details
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleEnrollPick(course.name)}
                          className="flex-1 rounded-full border border-emerald-500/50 bg-emerald-500/10 hover:bg-emerald-500 hover:border-emerald-500 text-emerald-400 hover:text-black text-xs font-bold uppercase tracking-wider py-3 transition cursor-pointer"
                        >
                          Enroll
                        </button>
                      </div>
                    </div>
                  </RevealDiv>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── Quick Course Admission Form ──────────────────────────────────── */}
      <section
        id="course-enroll"
        className="py-24 md:py-32 border-t border-white/10 bg-gradient-to-b from-[#0b0c12] to-[#050507]"
      >
        <div className="mx-auto max-w-4xl px-6 md:px-10">
          <RevealDiv variant="scale">
            <div className="rounded-[2rem] border border-white/12 bg-[#0b0c12] p-7 md:p-11 shadow-2xl">
              <div className="mb-8">
                <span className="text-xs font-mono uppercase tracking-[0.22em] text-emerald-400">
                  Admissions Open · Rawalpindi &amp; Online
                </span>
                <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white mt-2">
                  RESERVE YOUR SEAT.
                </h2>
                <p className="text-white/60 text-sm md:text-base mt-2">
                  Morning &amp; Evening batches at Chandni Chowk, Rawalpindi and live online classes.
                </p>
              </div>

              {enrolled ? (
                <div className="py-10 text-center space-y-5">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-400">
                    <CheckIcon className="w-7 h-7" />
                  </div>
                  <h3 className="text-2xl md:text-3xl font-black text-white">
                    Seat Inquiry Received, {studentName || "Student"}.
                  </h3>
                  <p className="text-white/65 max-w-md mx-auto">
                    Our admissions counselor will contact{" "}
                    <span className="text-white font-semibold">{studentPhone}</span>{" "}
                    with fee schedule and batch timings for{" "}
                    <span className="text-white font-semibold">{selectedCourse}</span>{" "}
                    ({batchType}).
                  </p>
                  <button
                    type="button"
                    onClick={() => setEnrolled(false)}
                    className="rounded-full border border-white/20 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition cursor-pointer"
                  >
                    Register Another Course
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEnrollSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                        Course Name
                      </label>
                      <input
                        type="text"
                        required
                        value={selectedCourse}
                        onChange={(e) => setSelectedCourse(e.target.value)}
                        className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white focus:border-[#5f8bff] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                        Preferred Batch
                      </label>
                      <select
                        value={batchType}
                        onChange={(e) => setBatchType(e.target.value)}
                        className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white focus:border-[#5f8bff] focus:outline-none"
                      >
                        <option value="Morning Batch (On-Campus)">Morning Batch (On-Campus)</option>
                        <option value="Evening Batch (On-Campus)">Evening Batch (On-Campus)</option>
                        <option value="Online Live Cohort">Online Live Cohort</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                        Student Full Name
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
                        WhatsApp / Phone Number
                      </label>
                      <input
                        type="text"
                        required
                        value={studentPhone}
                        onChange={(e) => setStudentPhone(e.target.value)}
                        placeholder="+92 300 0000000"
                        className="w-full rounded-xl border border-white/12 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm uppercase tracking-wider py-4 transition cursor-pointer"
                  >
                    <span>Confirm Course Inquiry</span>
                    <ArrowUpRightIcon className="w-4 h-4" />
                  </button>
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

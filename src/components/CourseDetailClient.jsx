"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import StudioFooter from "@/components/StudioFooter";
import {
  ArrowUpRightIcon,
  CheckIcon,
  ClockIcon,
  GraduationCapIcon,
} from "@/components/Icons";

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/-+/g, "-");
}

function parseSyllabus(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed?.modules)) return parsed.modules;
    if (Array.isArray(parsed?.course?.modules)) return parsed.course.modules;
    return [];
  } catch {
    return [];
  }
}

export default function CourseDetailClient({ initialCourse = null, courseSlug = "" }) {
  const searchParams = useSearchParams();
  const [course, setCourse] = useState(initialCourse);
  const [loading, setLoading] = useState(!initialCourse);
  const [brokenImg, setBrokenImg] = useState(false);

  const queryId = searchParams?.get("id") || "";
  const querySlug = searchParams?.get("slug") || "";

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const pathParts =
          typeof window !== "undefined"
            ? window.location.pathname.split("/").filter(Boolean)
            : [];
        const pathSlug =
          pathParts.length >= 2 && pathParts[0] === "courses" && pathParts[1] !== "detail"
            ? pathParts[1]
            : "";

        const targetSlug = slugify(querySlug || courseSlug || pathSlug);
        const targetId = queryId || (initialCourse?.id ? String(initialCourse.id) : "");

        const isNextDev =
          typeof window !== "undefined" &&
          (window.location.port === "3000" || window.location.port === "3001");
        const url = isNextDev
          ? `http://${window.location.hostname}/my-app/api/get_courses.php?t=${Date.now()}`
          : `/api/get_courses.php?t=${Date.now()}`;

        const r = await fetch(url, { cache: "no-store" });
        const data = await r.json();
        if (!active || !data?.ok || !Array.isArray(data.courses)) return;

        const match = data.courses.find(
          (c) =>
            (targetId && String(c.id) === String(targetId)) ||
            (targetSlug && slugify(c.slug) === targetSlug) ||
            (targetSlug && slugify(c.name) === targetSlug) ||
            (initialCourse?.name &&
              String(c.name || "").toLowerCase() === String(initialCourse.name).toLowerCase())
        );
        if (match) {
          setCourse(match);
          setBrokenImg(false);
        }
      } catch {
        // Keep initialCourse fallback
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [courseSlug, queryId, querySlug, initialCourse?.id, initialCourse?.name]);

  if (loading && !course) {
    return (
      <div className="min-h-screen bg-[#050507] text-white flex items-center justify-center pt-28">
        <div className="text-center space-y-3">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-white/20 border-t-[#5f8bff]" />
          <p className="text-sm text-white/60">Loading course details...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-[#050507] text-white flex items-center justify-center pt-28 px-6">
        <div className="text-center space-y-4 max-w-md">
          <h1 className="text-2xl font-black">Course Not Found</h1>
          <p className="text-sm text-white/60">
            This course may have been updated or moved. Browse all live courses below.
          </p>
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 rounded-full bg-white text-black font-bold text-xs uppercase tracking-wider px-6 py-3"
          >
            ← Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  const outcomes = String(course.learning_outcomes || "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const techStack = String(course.tech_stack || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const modules = parseSyllabus(course.syllabus_json);

  const imgSrc = course.image_url
    ? course.image_url.startsWith("http") || course.image_url.startsWith("/")
      ? course.image_url
      : typeof window !== "undefined" &&
          (window.location.port === "3000" || window.location.port === "3001")
        ? `http://${window.location.hostname}/my-app/uploads/${course.image_url}`
        : `/uploads/${course.image_url}`
    : "";

  return (
    <div className="min-h-screen bg-[#050507] text-white">
      <section className="relative pt-36 pb-20 md:pt-44 md:pb-24 bg-studio-grid overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[740px] h-[360px] rounded-full bg-[#5f8bff]/20 blur-[160px]"
        />

        <div className="relative mx-auto max-w-6xl px-6 md:px-10">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <Link
              href="/courses"
              className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-mono uppercase tracking-wider text-white/75 hover:text-white"
            >
              ← All Courses
            </Link>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#5f8bff]/40 bg-[#5f8bff]/15 px-4 py-1.5 text-xs font-mono uppercase tracking-wider text-[#9cb8ff]">
              <GraduationCapIcon className="w-3.5 h-3.5" />
              {course.category}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6">
              <h1
                className="font-black uppercase tracking-tight text-white leading-[0.95] mb-5"
                style={{ fontSize: "clamp(2.4rem, 5.5vw, 4.4rem)" }}
              >
                {course.name}
              </h1>

              <p className="text-base md:text-lg text-white/70 leading-relaxed mb-8 max-w-2xl whitespace-pre-line">
                {course.description ||
                  `Master ${course.name} with practical, hands-on mentorship inside Programmers Lab Software House.`}
              </p>

              <div className="flex flex-wrap gap-3 text-xs md:text-sm font-mono text-white/80 mb-8">
                {course.duration && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/60 px-4 py-2">
                    <ClockIcon className="w-4 h-4 text-[#5f8bff]" />
                    {course.duration}
                  </span>
                )}
                {course.level && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/60 px-4 py-2">
                    Level: {course.level}
                  </span>
                )}
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-emerald-300">
                  Certificate Included
                </span>
              </div>

              {techStack.length > 0 && (
                <div className="mb-8">
                  <div className="text-xs font-mono uppercase tracking-widest text-white/45 mb-3">
                    Tech Stack &amp; Tools
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {techStack.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-mono text-white/85"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-white/12 bg-[#0b0c12] p-6 shadow-2xl space-y-5">
                {imgSrc && !brokenImg && (
                  <div className="rounded-2xl overflow-hidden border border-white/10 bg-black aspect-video w-full">
                    <img
                      src={imgSrc}
                      alt={course.name}
                      onError={() => setBrokenImg(true)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {Number(course.price) > 0 && (
                  <div className="rounded-2xl border border-white/10 bg-black/50 p-4 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-mono uppercase text-white/45">
                        One-Time Fee
                      </div>
                      <div className="text-2xl font-black text-white">
                        Rs. {Number(course.price).toLocaleString()}
                      </div>
                    </div>
                    {Number(course.installment_price) > 0 && (
                      <div className="text-right">
                        <div className="text-[11px] font-mono uppercase text-white/45">
                          Installment
                        </div>
                        <div className="text-lg font-bold text-[#5f8bff]">
                          Rs. {Number(course.installment_price).toLocaleString()}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <Link
                  href={`/auth?mode=register&course=${encodeURIComponent(course.name)}`}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm uppercase tracking-wider py-4 transition"
                >
                  <span>Enroll Now</span>
                  <ArrowUpRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {(outcomes.length > 0 || modules.length > 0) && (
        <section className="py-16 md:py-24 border-t border-white/10">
          <div className="mx-auto max-w-6xl px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
            {outcomes.length > 0 && (
              <div className={modules.length > 0 ? "lg:col-span-5" : "lg:col-span-12"}>
                <div className="rounded-3xl border border-white/10 bg-[#0b0c12] p-7">
                  <div className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-3">
                    What You&apos;ll Learn
                  </div>
                  <h2 className="text-2xl font-black text-white mb-5">
                    Learning Outcomes
                  </h2>
                  <ul className="space-y-3">
                    {outcomes.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm text-white/80">
                        <CheckIcon className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {modules.length > 0 && (
              <div className={outcomes.length > 0 ? "lg:col-span-7" : "lg:col-span-12"}>
                <div className="text-xs font-mono uppercase tracking-widest text-[#5f8bff] mb-3">
                  Syllabus Breakdown
                </div>
                <h2 className="text-2xl font-black text-white mb-5">
                  Course Curriculum
                </h2>
                <div className="space-y-4">
                  {modules.map((mod, idx) => {
                    const topics = Array.isArray(mod.topics)
                      ? mod.topics
                      : String(mod.topics || "")
                          .split(",")
                          .map((t) => t.trim())
                          .filter(Boolean);
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl border border-white/10 bg-[#0b0c12] p-5"
                      >
                        <h3 className="font-bold text-white text-base mb-2.5">
                          {mod.title || `Module ${idx + 1}`}
                        </h3>
                        {topics.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {topics.map((topic, i) => (
                              <span
                                key={i}
                                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/75"
                              >
                                {topic}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <StudioFooter />
    </div>
  );
}

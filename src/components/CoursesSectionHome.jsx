"use client";

import Link from "next/link";
import { COURSE_HIGHLIGHTS, COURSE_TRACKS } from "@/data/agencyData";
import { RevealDiv } from "@/components/ScrollMotion";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ClockIcon,
  GraduationCapIcon,
} from "@/components/Icons";

export default function CoursesSectionHome() {
  return (
    <section
      id="courses"
      className="relative bg-[#050507] py-28 md:py-36 border-t border-white/10 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-0 w-[620px] h-[340px] rounded-full bg-[#5f8bff]/12 blur-[150px]"
      />

      <div className="relative mx-auto max-w-7xl px-6 md:px-10">
        <RevealDiv variant="up" className="mb-14 md:mb-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-white/80 mb-5">
                <GraduationCapIcon className="w-4 h-4 text-[#5f8bff]" />
                Training Academy · Rawalpindi &amp; Islamabad
              </span>
              <h2
                className="font-black uppercase tracking-tight text-white leading-[0.88]"
                style={{ fontSize: "clamp(2.8rem, 7.2vw, 6.8rem)" }}
              >
                BEST COMPUTER
                <br />
                <span className="text-stroke-white">COURSES &amp;</span>{" "}
                <span className="bg-gradient-to-r from-[#5f8bff] to-[#22c55e] bg-clip-text text-transparent">
                  BOOTCAMPS.
                </span>
              </h2>
            </div>

            <div className="max-w-md space-y-4">
              <p className="text-base text-white/65 leading-relaxed">
                Practical 2–4 month IT &amp; software courses at{" "}
                <span className="text-white font-semibold">Chandni Chowk, Rawalpindi</span>{" "}
                and online — with Morning/Evening batches, verified certificates,
                and software house internships.
              </p>
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 rounded-full bg-white text-black font-bold text-xs md:text-sm uppercase tracking-wider px-6 py-3 hover:bg-white/90 transition"
              >
                <span>Explore Full Course Catalog</span>
                <ArrowUpRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </RevealDiv>

        {/* Solutioner Manifesto Callout */}
        <RevealDiv variant="up" className="mb-10">
          <div className="relative overflow-hidden rounded-[1.75rem] border border-[#5f8bff]/30 bg-gradient-to-r from-[#5f8bff]/12 via-[#0b0c12] to-emerald-500/10 p-6 md:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#5f8bff]/40 bg-[#5f8bff]/15 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.2em] text-[#9cb8ff]">
                  Become A Solutioner
                </span>
                <h3 className="text-xl md:text-2xl lg:text-3xl font-black tracking-tight text-white leading-snug">
                  We don&apos;t just build solutions — we want you to{" "}
                  <span className="bg-gradient-to-r from-[#5f8bff] to-emerald-400 bg-clip-text text-transparent">
                    become a Solutioner.
                  </span>
                </h3>
                <p className="text-sm md:text-base text-white/70 leading-relaxed">
                  Join us — we train you if you want to learn. Step inside an active
                  software house, work alongside senior engineers, and turn real-world
                  problems into shipped products.
                </p>
              </div>
              <Link
                href="/courses"
                className="flex-shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs md:text-sm uppercase tracking-wider px-6 py-3.5 transition"
              >
                <span>Join &amp; Start Learning</span>
                <ArrowUpRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </RevealDiv>

        {/* Highlight Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {COURSE_HIGHLIGHTS.map((item, idx) => (
            <RevealDiv key={item.label} variant="scale" delay={idx * 60}>
              <div className="rounded-2xl border border-white/10 bg-[#0b0c12] p-5">
                <div className="text-[11px] font-mono uppercase tracking-widest text-white/45">
                  {item.label}
                </div>
                <div className="text-xl md:text-2xl font-black text-white mt-1">
                  {item.value}
                </div>
                <div className="text-xs text-white/55 mt-1">{item.detail}</div>
              </div>
            </RevealDiv>
          ))}
        </div>

        {/* 7 Course Track Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {COURSE_TRACKS.map((track, idx) => (
            <RevealDiv key={track.slug} variant="up" delay={idx * 60}>
              <Link
                href={`/courses/${track.slug}`}
                className="group flex h-full flex-col justify-between rounded-[1.75rem] border border-white/10 bg-[#0b0c12] p-7 hover:border-white/30 hover:-translate-y-1 transition-all duration-300"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span
                      className="rounded-full border px-3 py-1 text-[11px] font-mono uppercase tracking-wider"
                      style={{
                        color: track.accent,
                        borderColor: `${track.accent}45`,
                        backgroundColor: `${track.accent}18`,
                      }}
                    >
                      {track.num} · {track.shortTitle}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-white/55">
                      <ClockIcon className="w-3.5 h-3.5" style={{ color: track.accent }} />
                      {track.duration}
                    </span>
                  </div>

                  <h3 className="text-2xl font-black text-white tracking-tight mb-2 group-hover:text-white">
                    {track.title}
                  </h3>
                  <p className="text-sm text-white/65 leading-relaxed mb-5">
                    {track.headline}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {track.subCourses.map((sub) => (
                      <span
                        key={sub.name}
                        className="rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-[11px] text-white/75"
                      >
                        {sub.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/10 text-xs font-semibold uppercase tracking-wider text-white/80 group-hover:text-white">
                  <span>View Syllabus &amp; Batches</span>
                  <ArrowRightIcon className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </RevealDiv>
          ))}

          {/* Summary Card to /courses */}
          <RevealDiv variant="scale" delay={420}>
            <Link
              href="/courses"
              className="group flex h-full flex-col justify-between rounded-[1.75rem] border border-dashed border-white/25 bg-gradient-to-br from-[#5f8bff]/15 via-[#0b0c12] to-emerald-500/10 p-7 hover:border-white/50 transition-all duration-300"
            >
              <div>
                <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-white mb-5">
                  All 7 Tracks · 20+ Modules
                </span>
                <h3 className="text-3xl font-black uppercase tracking-tight text-white leading-tight mb-3">
                  See Every Course &amp; Outline
                </h3>
                <p className="text-sm text-white/70 leading-relaxed">
                  Compare durations, tools, morning &amp; evening schedules, and
                  internship eligibility across all Programmers Lab courses.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white pt-6">
                <span>Browse All Courses</span>
                <ArrowUpRightIcon className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
          </RevealDiv>
        </div>
      </div>
    </section>
  );
}

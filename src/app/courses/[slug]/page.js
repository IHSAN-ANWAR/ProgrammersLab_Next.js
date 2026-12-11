import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isDbConfigured, query } from "@/lib/db";
import CourseTrackClient from "@/components/CourseTrackClient";
import CourseDetailClient from "@/components/CourseDetailClient";
import { COURSE_TRACKS } from "@/data/agencyData";

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/-+/g, "-");
}

export async function generateStaticParams() {
  const slugs = new Set(COURSE_TRACKS.map((t) => t.slug).filter(Boolean));
  try {
    if (isDbConfigured()) {
      const rows = await query("SELECT name, slug FROM courses WHERE is_active = 1");
      for (const r of rows) {
        if (r.slug) slugs.add(r.slug);
        if (r.name) slugs.add(slugify(r.name));
      }
    }
  } catch {
    // Fallback to static tracks if DB is unavailable
  }
  return Array.from(slugs).map((slug) => ({ slug }));
}

export default async function CourseDetailPage({ params }) {
  const { slug } = await params;

  let course = null;
  try {
    if (isDbConfigured()) {
      const rows = await query(
        `SELECT id, name, category, price, original_price, installment_price,
                duration, image_url, description, slug, level,
                learning_outcomes, syllabus_json, tech_stack
         FROM courses WHERE is_active = 1`
      );
      course =
        rows.find((c) => c.slug === slug) ||
        rows.find((c) => slugify(c.slug) === slug) ||
        rows.find((c) => slugify(c.name) === slug) ||
        null;
    }
  } catch {
    course = null;
  }

  if (!course) {
    const track = COURSE_TRACKS.find((t) => t.slug === slug);
    if (track) {
      return <CourseTrackClient track={track} />;
    }
    notFound();
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050507]" />}>
      <CourseDetailClient initialCourse={course} courseSlug={course.slug || slug} />
    </Suspense>
  );
}

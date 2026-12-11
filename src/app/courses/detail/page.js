import { Suspense } from "react";
import CourseDetailClient from "@/components/CourseDetailClient";

export const metadata = {
  title: "Course Details | Programmers Lab",
  description:
    "Explore full course syllabus, curriculum modules, fees, duration, and learning outcomes at Programmers Lab.",
};

export default function CourseDetailDynamicPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050507]" />}>
      <CourseDetailClient />
    </Suspense>
  );
}

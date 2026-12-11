import { Suspense } from "react";
import AuthPageClient from "@/components/AuthPageClient";

export const metadata = {
  title: "Login & Register — Course Enrollment Portal | Programmers Lab",
  description:
    "Sign in or register as a student or admin to enroll in Programmers Lab courses and manage your batch details.",
};

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050507]" />}>
      <AuthPageClient />
    </Suspense>
  );
}

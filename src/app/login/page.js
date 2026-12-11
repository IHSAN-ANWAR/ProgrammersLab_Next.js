import { Suspense } from "react";
import AuthPageClient from "@/components/AuthPageClient";

export const metadata = {
  title: "Login — Programmers Lab Portal",
  description:
    "Sign in or register as a student or admin to access the Programmers Lab portal.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050507]" />}>
      <AuthPageClient />
    </Suspense>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { COURSE_TRACKS } from "@/data/agencyData";
import { ArrowUpRightIcon, GraduationCapIcon } from "@/components/Icons";
import StudioFooter from "@/components/StudioFooter";

const ALL_COURSE_TITLES = COURSE_TRACKS.flatMap((t) =>
  t.subCourses.map((s) => s.name)
);

function getPhpApiBase() {
  if (typeof window !== "undefined" && (window.location.port === "3000" || window.location.port === "3001")) {
    return "http://localhost/my-app/api";
  }
  return "/api";
}

export default function AuthPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialMode =
    searchParams.get("mode") === "register" ? "register" : "login";
  const preselectedCourse = searchParams.get("course") || "";

  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [enrollCourse, setEnrollCourse] = useState(
    preselectedCourse || ALL_COURSE_TITLES[0] || "Full Stack Web Development"
  );
  const [batchType, setBatchType] = useState("Morning Batch (On-Campus)");
  const [autoEnroll, setAutoEnroll] = useState(Boolean(preselectedCourse));
  const [error, setError] = useState("");
  const [existingUser, setExistingUser] = useState(null);

  useEffect(() => {
    setMode(searchParams.get("mode") === "register" ? "register" : "login");
    const c = searchParams.get("course");
    if (c) {
      setEnrollCourse(c);
      setAutoEnroll(true);
    }
    fetch(`${getPhpApiBase()}/auth.php?action=me`, { credentials: "include" })
      .then((r) => r.json())
      .then((res) => {
        if (res?.user) setExistingUser(res.user);
      })
      .catch(() => {});
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const apiBase = getPhpApiBase();

    try {
      if (mode === "login") {
        const res = await fetch(`${apiBase}/auth.php?action=login`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        }).then((r) => r.json());
        if (!res.ok) {
          setError(res.error || "Login failed.");
          return;
        }
        if (typeof window !== "undefined") {
          if (res.token) localStorage.setItem("pl_portal_token", res.token);
          if (res.user) localStorage.setItem("pl_portal_user", JSON.stringify(res.user));
        }
        router.push("/admin");
        return;
      }

      const res = await fetch(`${apiBase}/auth.php?action=register`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          phone,
          autoEnroll,
          enrollCourse,
          batchType,
        }),
      }).then((r) => r.json());

      if (!res.ok) {
        setError(res.error || "Registration failed.");
        return;
      }
      if (typeof window !== "undefined") {
        if (res.token) localStorage.setItem("pl_portal_token", res.token);
        if (res.user) localStorage.setItem("pl_portal_user", JSON.stringify(res.user));
      }
      router.push("/admin");
    } catch {
      setError("Network error while connecting to server.");
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white">
      <section className="relative pt-36 pb-24 md:pt-44 md:pb-32 bg-studio-grid overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[340px] rounded-full bg-[#5f8bff]/20 blur-[160px]"
        />

        <div className="relative mx-auto max-w-2xl px-6">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-white/80 mb-5">
              <GraduationCapIcon className="w-4 h-4 text-[#5f8bff]" />
              Programmers Lab · Student Academy Portal
            </span>
            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white">
              {mode === "login" ? "Welcome Back" : "Register & Enroll"}
            </h1>
            <p className="text-sm md:text-base text-white/65 mt-3">
              {mode === "login"
                ? "Sign in to manage your enrolled courses and batch timings."
                : "Create your student account to enroll in a course and customize your batch details."}
            </p>
          </div>

          {existingUser && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4">
              <div className="text-sm">
                Signed in as{" "}
                <span className="font-bold text-white">{existingUser.name}</span>{" "}
                <span className="text-xs font-mono uppercase text-emerald-300">
                  ({existingUser.role})
                </span>
              </div>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold uppercase tracking-wider text-black hover:bg-emerald-400 transition"
              >
                <span>Open Portal</span>
                <ArrowUpRightIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          <div className="rounded-[2rem] border border-white/12 bg-[#0b0c12] p-7 md:p-10 shadow-2xl">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-black/50 p-1.5 mb-7">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`rounded-xl py-2.5 text-xs md:text-sm font-bold uppercase tracking-wider transition cursor-pointer ${
                  mode === "login"
                    ? "bg-white text-black shadow"
                    : "text-white/65 hover:text-white"
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className={`rounded-xl py-2.5 text-xs md:text-sm font-bold uppercase tracking-wider transition cursor-pointer ${
                  mode === "register"
                    ? "bg-[#5f8bff] text-white shadow"
                    : "text-white/65 hover:text-white"
                }`}
              >
                Register
              </button>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {mode === "register" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/55 mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full rounded-2xl border border-white/15 bg-black/55 px-4 py-3.5 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-white/55 mb-2">
                        WhatsApp / Phone
                      </label>
                      <input
                        type="text"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+92 300 0000000"
                        className="w-full rounded-2xl border border-white/15 bg-black/55 px-4 py-3.5 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-white/55 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-white/15 bg-black/55 px-4 py-3.5 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-white/55 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-white/15 bg-black/55 px-4 py-3.5 text-sm text-white placeholder:text-white/30 focus:border-[#5f8bff] focus:outline-none"
                />
              </div>

              {mode === "register" && (
                <div className="rounded-2xl border border-white/10 bg-black/40 p-4 space-y-4">
                  <label className="flex items-center gap-2.5 text-xs font-semibold text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoEnroll}
                      onChange={(e) => setAutoEnroll(e.target.checked)}
                      className="h-4 w-4 accent-[#22c55e]"
                    />
                    <span>Enroll me in a course right away</span>
                  </label>

                  {autoEnroll && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono uppercase tracking-wider text-white/50 mb-1.5">
                          Select Course
                        </label>
                        <select
                          value={enrollCourse}
                          onChange={(e) => setEnrollCourse(e.target.value)}
                          className="w-full rounded-xl border border-white/15 bg-[#0b0c12] px-3 py-2.5 text-xs text-white focus:border-[#5f8bff] focus:outline-none"
                        >
                          {ALL_COURSE_TITLES.map((title) => (
                            <option key={title} value={title}>
                              {title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono uppercase tracking-wider text-white/50 mb-1.5">
                          Preferred Batch
                        </label>
                        <select
                          value={batchType}
                          onChange={(e) => setBatchType(e.target.value)}
                          className="w-full rounded-xl border border-white/15 bg-[#0b0c12] px-3 py-2.5 text-xs text-white focus:border-[#5f8bff] focus:outline-none"
                        >
                          <option value="Morning Batch (On-Campus)">
                            Morning Batch (On-Campus)
                          </option>
                          <option value="Evening Batch (On-Campus)">
                            Evening Batch (On-Campus)
                          </option>
                          <option value="Online Live Cohort">
                            Online Live Cohort
                          </option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm uppercase tracking-wider py-4 transition cursor-pointer"
              >
                <span>
                  {mode === "login" ? "Login to Portal" : "Create Account & Continue"}
                </span>
                <ArrowUpRightIcon className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </section>

      <StudioFooter />
    </div>
  );
}

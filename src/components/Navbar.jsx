"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { label: "Home",      href: "/"          },
  { label: "Services",  href: "/services"  },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Career",    href: "/career"    },
  { label: "Contact",   href: "/contact"   },
];

const COURSES = [
  { label: "Web Development",   href: "/courses/web-development",   icon: "fa-code",        tag: "Full-Stack" },
  { label: "Mobile App Dev",    href: "/courses/mobile-app",        icon: "fa-mobile",      tag: "iOS & Android" },
  { label: "Graphic Designing", href: "/courses/graphic-designing", icon: "fa-paint-brush", tag: "UI & Brand" },
  { label: "Digital Marketing", href: "/courses/digital-marketing", icon: "fa-line-chart",  tag: "Meta & SEO" },
  { label: "Programming",       href: "/courses/programming",       icon: "fa-terminal",    tag: "Core Logic" },
  { label: "Freelancing",       href: "/courses/freelancing",       icon: "fa-briefcase",   tag: "Client Ops" },
  { label: "Database Mgmt",     href: "/courses/database",          icon: "fa-database",    tag: "SQL & Cloud" },
  { label: "All Courses",       href: "/courses",                   icon: "fa-th-large",    tag: "View Catalog →" },
];

// ─── Courses Dropdown ────────────────────────────────────────────────────────

function CoursesDropdown({ onNavigate }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const closeTimer = useRef(null);
  const isActive = pathname.startsWith("/courses");

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const handleMouseEnter = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 140);
  };

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link
        href="/courses"
        prefetch={false}
        onClick={() => {
          setOpen(false);
          onNavigate?.();
        }}
        className={[
          "relative flex items-center gap-1.5 rounded-full px-4 py-2 text-[15px] font-medium transition-all duration-200 cursor-pointer whitespace-nowrap",
          isActive
            ? "bg-white/[0.12] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_10px_rgba(0,0,0,0.3)]"
            : open
            ? "bg-white/[0.08] text-white"
            : "text-white/65 hover:text-white hover:bg-white/[0.05]",
        ].join(" ")}
      >
        {isActive && (
          <span className="h-1.5 w-1.5 rounded-full bg-[#5f8bff] shadow-[0_0_8px_#5f8bff]" />
        )}
        <span>Courses</span>
        <svg
          className={`w-3 h-3 opacity-70 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </Link>

      {/* Mega Popover */}
      <div
        className={[
          "absolute top-full left-1/2 -translate-x-1/2 mt-3.5 w-[540px] z-50",
          "transition-all duration-200 origin-top",
          open
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
            : "opacity-0 -translate-y-2 scale-[0.98] pointer-events-none",
          "bg-[#0b0d14]/95 backdrop-blur-2xl border border-white/[0.12] rounded-2xl p-4",
          "shadow-[0_28px_70px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.08)]",
        ].join(" ")}
      >
        <div className="flex items-center justify-between px-1.5 pb-3 mb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5f8bff]" />
            <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#5f8bff]">
              Academy · Become a Solutioner
            </span>
          </div>
          <Link
            href="/courses"
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
            className="text-[11px] font-medium text-white/55 hover:text-white transition-colors"
          >
            Browse all tracks →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {COURSES.map((course) => {
            const activeCourse = pathname === course.href;
            return (
              <Link
                key={course.href}
                href={course.href}
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
                className={[
                  "group flex items-center gap-3 rounded-xl p-2.5 border transition-all duration-150",
                  activeCourse
                    ? "bg-[#5f8bff]/15 border-[#5f8bff]/35 text-white"
                    : "border-transparent hover:border-white/[0.08] hover:bg-white/[0.05] text-white/75 hover:text-white",
                ].join(" ")}
              >
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white/[0.06] border border-white/[0.06] text-sm text-[#5f8bff] group-hover:bg-[#5f8bff]/20 group-hover:text-white group-hover:border-[#5f8bff]/30 transition-all">
                  <i className={`fa ${course.icon}`} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold leading-tight truncate">
                    {course.label}
                  </div>
                  <div className="text-[10px] font-mono text-white/40 group-hover:text-white/60 mt-0.5 truncate">
                    {course.tag}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Mobile Menu ─────────────────────────────────────────────────────────────

function MobileMenu({ open, onClose }) {
  const pathname = usePathname();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    onClose();
  }, [pathname]); // eslint-disable-line

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [open, onClose]);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className={`fixed inset-y-0 right-0 z-50 flex w-80 max-w-full flex-col bg-[#050507] border-l border-white/10 shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <Link
            href="/"
            onClick={onClose}
            className="inline-flex items-center justify-center overflow-hidden rounded-xl px-2.5 py-1"
          >
            <Image
              src="/Programmers Lab.png"
              alt="Programmers Lab"
              width={240}
              height={64}
              className="h-11 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/65 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <i className="fa fa-times" aria-hidden="true" />
          </button>
        </div>

        {/* Links */}
        <nav className="flex-1 overflow-y-auto px-4 py-5">
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/35 px-3 mb-2">
            Navigation
          </div>
          <ul className="space-y-1">
            {NAV_LINKS.map(({ label, href }) => {
              const isActive = pathname === href;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onClose}
                    className={[
                      "flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-medium transition-all",
                      isActive
                        ? "bg-white/[0.11] text-white border border-white/10"
                        : "text-white/65 hover:bg-white/[0.06] hover:text-white",
                    ].join(" ")}
                  >
                    <span>{label}</span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#5f8bff] shadow-[0_0_8px_#5f8bff]" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Courses Section */}
          <div className="mt-6 pt-5 border-t border-white/[0.08]">
            <div className="text-[#5f8bff] px-3 pb-2.5 text-[10px] font-mono uppercase tracking-[0.2em]">
              Courses · Become a Solutioner
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {COURSES.map(({ label, href, icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={onClose}
                  className="flex items-center gap-2 rounded-xl border border-transparent hover:border-white/[0.08] px-2.5 py-2 text-xs text-white/65 hover:text-white hover:bg-white/[0.06] transition-all"
                >
                  <i className={`fa ${icon} text-[11px] text-[#5f8bff]`} aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </nav>

        {/* Bottom CTA */}
        <div className="border-t border-white/[0.08] p-4">
          <Link
            href="/contact"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-white text-[#050507] hover:bg-[#5f8bff] hover:text-white py-3 text-xs font-bold uppercase tracking-wider transition-all shadow-lg"
          >
            <span>Start a Project</span>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M7 7h10v10" />
            </svg>
          </Link>
        </div>
      </div>
    </>
  );
}

// ─── Main Navbar ──────────────────────────────────────────────────────────────

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 pointer-events-none">
        <div
          className={[
            "pointer-events-auto relative w-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            "border-b",
            scrolled
              ? "bg-[#050507]/98 border-white/[0.13] backdrop-blur-md shadow-[0_14px_40px_rgba(0,0,0,0.75)]"
              : "bg-[#050507] lg:bg-[#050507]/95 border-white/[0.10] shadow-[0_10px_30px_rgba(0,0,0,0.45)]",
          ].join(" ")}
        >
          {/* Subtle top specular accent line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#5f8bff]/45 to-transparent"
          />

          <div className="flex h-20 md:h-[88px] w-full items-center justify-between px-4 sm:px-6 md:px-10 lg:px-12 gap-4">
            {/* Left: Crisp Brand Plaque */}
            <Link
              href="/"
              aria-label="Programmers Lab Home"
              className="group flex-shrink-0 inline-flex items-center justify-center overflow-hidden rounded-xl px-3.5 py-1.5 hover:scale-[1.02] transition-all duration-300"
            >
              <Image
                src="/Programmers Lab.png"
                alt="Programmers Lab — Build · Develop · Market · Grow"
                width={320}
                height={90}
                priority
                className="h-16 sm:h-18 md:h-20 w-auto object-contain"
              />
            </Link>

            {/* Center: Segmented Navigation Track (Desktop) */}
            <nav
              aria-label="Primary"
              className="hidden lg:flex items-center gap-0.5 rounded-full bg-white/[0.04] border border-white/[0.07] p-1"
            >
              {NAV_LINKS.map(({ label, href }) => (
                <NavLink key={href} href={href} label={label} />
              ))}
              <CoursesDropdown onNavigate={closeMenu} />
            </nav>

            {/* Right: Clean Primary CTA (Desktop) */}
            <div className="hidden lg:flex items-center gap-2.5 flex-shrink-0">
              <Link
                href="/contact"
                prefetch={false}
                className="group inline-flex items-center gap-2 rounded-full bg-white text-[#050507] hover:bg-[#5f8bff] hover:text-white px-5 py-2.5 text-sm font-semibold tracking-wide transition-colors duration-200 shadow-[0_0_20px_rgba(255,255,255,0.12)] hover:shadow-[0_0_24px_rgba(95,139,255,0.45)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 group-hover:bg-white transition-colors" />
                <span>Start a Project</span>
                <svg
                  className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.4}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M7 7h10v10" />
                </svg>
              </Link>
            </div>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Open menu"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <span className="flex h-4 w-5 flex-col justify-between" aria-hidden="true">
                <span
                  className={`block h-0.5 w-full rounded-full bg-current transition-all duration-300 origin-center ${
                    menuOpen ? "translate-y-[7px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-0.5 rounded-full bg-current transition-all duration-300 ${
                    menuOpen ? "w-0 opacity-0" : "w-full"
                  }`}
                />
                <span
                  className={`block h-0.5 w-full rounded-full bg-current transition-all duration-300 origin-center ${
                    menuOpen ? "-translate-y-[7px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={closeMenu} />
    </>
  );
}

// ─── NavLink ─────────────────────────────────────────────────────────────────

function NavLink({ href, label }) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      prefetch={false}
      className={[
        "relative flex items-center gap-1.5 rounded-full px-4 py-2 text-[15px] font-medium transition-colors duration-150 whitespace-nowrap",
        isActive
          ? "bg-white/[0.12] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_10px_rgba(0,0,0,0.3)]"
          : "text-white/65 hover:text-white hover:bg-white/[0.05]",
      ].join(" ")}
    >
      {isActive && (
        <span className="h-1.5 w-1.5 rounded-full bg-[#5f8bff] shadow-[0_0_8px_#5f8bff]" />
      )}
      <span>{label}</span>
    </Link>
  );
}

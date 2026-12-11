"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const BATCH_OPTIONS = [
  "Morning Batch (On-Campus)",
  "Evening Batch (On-Campus)",
  "Online Live Cohort",
];
const ENROLL_STATUS_OPTIONS = ["Pending", "Approved", "Active", "Completed"];
const FEE_OPTIONS = ["Unpaid", "Partial", "Paid"];
const LEAD_STATUS_OPTIONS = ["New", "Contacted", "Qualified", "Closed"];
const CAREER_STATUS_OPTIONS = ["New", "Shortlisted", "Interview", "Hired", "Rejected"];

const TABS = [
  { id: "enrollments", label: "Enrollments", icon: "fa-graduation-cap" },
  { id: "courses", label: "Courses", icon: "fa-book" },
  { id: "services", label: "Services", icon: "fa-cogs" },
  { id: "leads", label: "Contact Leads", icon: "fa-envelope" },
  { id: "careers", label: "Career Apps", icon: "fa-briefcase" },
];

function getPhpApiBase() {
  if (typeof window !== "undefined" && (window.location.port === "3000" || window.location.port === "3001")) {
    return "http://localhost/my-app/api";
  }
  return "/api";
}

function StatusBadge({ value }) {
  const map = {
    Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Approved: "bg-blue-50 text-blue-700 border-blue-200",
    Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Qualified: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Hired: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Shortlisted: "bg-blue-50 text-blue-700 border-blue-200",
    Interview: "bg-indigo-50 text-indigo-700 border-indigo-200",
    Contacted: "bg-blue-50 text-blue-700 border-blue-200",
    Completed: "bg-slate-100 text-slate-700 border-slate-200",
    Closed: "bg-slate-100 text-slate-600 border-slate-200",
    Partial: "bg-amber-50 text-amber-700 border-amber-200",
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    New: "bg-blue-50 text-blue-700 border-blue-200",
    Unpaid: "bg-rose-50 text-rose-700 border-rose-200",
    Rejected: "bg-rose-50 text-rose-700 border-rose-200",
  };
  const cls = map[value] || "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {value}
    </span>
  );
}

export default function AdminPanelClient() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("enrollments");
  const [toast, setToast] = useState("");

  // Data states
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [services, setServices] = useState([]);
  const [leads, setLeads] = useState([]);
  const [careers, setCareers] = useState([]);

  // Enrollment form
  const [showEnrollForm, setShowEnrollForm] = useState(false);
  const [enrollForm, setEnrollForm] = useState({
    studentName: "",
    studentPhone: "",
    courseTitle: "Full Stack Web Development",
    batchType: BATCH_OPTIONS[0],
    notes: "",
  });

  // Course form (Create / Edit)
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [courseForm, setCourseForm] = useState({
    title: "",
    category: "Software Engineering",
    price: "PKR 35,000",
    duration: "3 Months",
    level: "Beginner to Pro",
    image_url: "/images/portfolio/web-saas-showcase.jpg",
    description: "",
  });

  // Service form (Create / Edit)
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    title: "",
    tagline: "",
    description: "",
    deliverables: "",
    accent_color: "#2563eb",
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const loadAllData = useCallback(async (currentUser) => {
    const apiBase = getPhpApiBase();
    const coursesRes = await fetch(`${apiBase}/get_courses.php`).then((r) => r.json()).catch(() => null);
    if (coursesRes?.ok) {
      const normalized = (coursesRes.courses || []).map((c) => ({
        ...c,
        title: c.title || c.name,
        price: typeof c.price === "number" ? `PKR ${c.price.toLocaleString()}` : c.price,
      }));
      setCourses(normalized);
      if (normalized.length) {
        setEnrollForm((f) => ({ ...f, courseTitle: normalized[0].title }));
      }
    }

    const servicesRes = await fetch("/api/services").then((r) => r.json()).catch(() => null);
    if (servicesRes?.ok) setServices(servicesRes.services || []);

    const enrRes = await fetch(`${apiBase}/enrollments.php`, { credentials: "include" }).then((r) => r.json()).catch(() => null);
    if (enrRes?.ok) setEnrollments(enrRes.enrollments || []);

    if (currentUser?.role === "admin") {
      const [leadsRes, careersRes] = await Promise.all([
        fetch("/api/contact").then((r) => r.json()).catch(() => null),
        fetch("/api/careers").then((r) => r.json()).catch(() => null),
      ]);
      if (leadsRes?.ok) setLeads(leadsRes.leads || []);
      if (careersRes?.ok) setCareers(careersRes.applications || []);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const apiBase = getPhpApiBase();
        const meRes = await fetch(`${apiBase}/auth.php?action=me`, { credentials: "include" }).then((r) => r.json());
        if (!active) return;
        const currentUser = meRes?.user || null;
        setUser(currentUser);
        if (currentUser) {
          setEnrollForm((f) => ({
            ...f,
            studentName: currentUser.name || "",
            studentPhone: currentUser.phone || "",
          }));
          await loadAllData(currentUser);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadAllData]);

  const isAdmin = user?.role === "admin";

  const stats = useMemo(() => {
    const activeEnr = enrollments.filter(
      (e) => e.status === "Active" || e.status === "Approved"
    ).length;
    return {
      enrollments: enrollments.length,
      activeEnr,
      courses: courses.length,
      services: services.length,
      leads: leads.length,
      careers: careers.length,
    };
  }, [enrollments, courses, services, leads, careers]);

  const handleLogout = async () => {
    await fetch(`${getPhpApiBase()}/auth.php?action=logout`, {
      method: "POST",
      credentials: "include",
    });
    setUser(null);
    router.push("/auth");
  };

  // ── Enrollment CRUD ──
  const handleAddEnrollment = async (e) => {
    e.preventDefault();
    const res = await fetch(`${getPhpApiBase()}/enrollments.php`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enrollForm),
    }).then((r) => r.json());
    if (!res.ok) return notify(res.error || "Failed to add enrollment");
    setEnrollments((prev) => [res.enrollment, ...prev]);
    setShowEnrollForm(false);
    setEnrollForm((f) => ({ ...f, notes: "" }));
    notify("Enrollment saved to database.");
  };

  const handleUpdateEnrollment = async (id, patch) => {
    const res = await fetch(`${getPhpApiBase()}/enrollments.php`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    }).then((r) => r.json());
    if (!res.ok) return notify(res.error || "Update failed");
    setEnrollments((prev) => prev.map((e) => (e.id === id ? res.enrollment : e)));
    notify("Enrollment updated.");
  };

  const handleDeleteEnrollment = async (id) => {
    const res = await fetch(`${getPhpApiBase()}/enrollments.php?id=${id}`, {
      method: "DELETE",
      credentials: "include",
    }).then((r) => r.json());
    if (!res.ok) return notify(res.error || "Delete failed");
    setEnrollments((prev) => prev.filter((e) => e.id !== id));
    notify("Enrollment deleted.");
  };

  // ── Course CRUD ──
  const openCreateCourse = () => {
    setEditingCourseId(null);
    setCourseForm({
      title: "",
      category: "Software Engineering",
      price: "PKR 35,000",
      duration: "3 Months",
      level: "Beginner to Pro",
      image_url: "/images/portfolio/web-saas-showcase.jpg",
      description: "",
    });
    setShowCourseForm(true);
  };

  const openEditCourse = (c) => {
    setEditingCourseId(c.id);
    setCourseForm({
      title: c.title || "",
      category: c.category || "Software Engineering",
      price: c.price || "",
      duration: c.duration || "",
      level: c.level || "",
      image_url: c.image_url || "",
      description: c.description || "",
    });
    setShowCourseForm(true);
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    const method = editingCourseId ? "PATCH" : "POST";
    const payload = editingCourseId ? { id: editingCourseId, ...courseForm } : courseForm;
    const res = await fetch("/api/courses", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then((r) => r.json());
    if (!res.ok) return notify(res.error || "Failed to save course");
    if (editingCourseId) {
      setCourses((prev) => prev.map((c) => (c.id === editingCourseId ? res.course : c)));
      notify("Course updated in database.");
    } else {
      setCourses((prev) => [res.course, ...prev]);
      notify("New course added to database.");
    }
    setShowCourseForm(false);
    setEditingCourseId(null);
  };

  const handleDeleteCourse = async (id) => {
    const res = await fetch(`/api/courses?id=${id}`, { method: "DELETE" }).then((r) => r.json());
    if (!res.ok) return notify(res.error || "Delete failed");
    setCourses((prev) => prev.filter((c) => c.id !== id));
    notify("Course deleted.");
  };

  // ── Service CRUD ──
  const openCreateService = () => {
    setEditingServiceId(null);
    setServiceForm({
      title: "",
      tagline: "",
      description: "",
      deliverables: "",
      accent_color: "#2563eb",
    });
    setShowServiceForm(true);
  };

  const openEditService = (s) => {
    setEditingServiceId(s.id);
    setServiceForm({
      title: s.title || "",
      tagline: s.tagline || "",
      description: s.description || "",
      deliverables: Array.isArray(s.deliverables) ? s.deliverables.join(", ") : "",
      accent_color: s.accent_color || "#2563eb",
    });
    setShowServiceForm(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    const method = editingServiceId ? "PATCH" : "POST";
    const payload = editingServiceId ? { id: editingServiceId, ...serviceForm } : serviceForm;
    const res = await fetch("/api/services", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then((r) => r.json());
    if (!res.ok) return notify(res.error || "Failed to save service");
    if (editingServiceId) {
      setServices((prev) => prev.map((s) => (s.id === editingServiceId ? res.service : s)));
      notify("Service updated.");
    } else {
      setServices((prev) => [...prev, res.service]);
      notify("New service added.");
    }
    setShowServiceForm(false);
    setEditingServiceId(null);
  };

  const handleDeleteService = async (id) => {
    const res = await fetch(`/api/services?id=${id}`, { method: "DELETE" }).then((r) => r.json());
    if (!res.ok) return notify(res.error || "Delete failed");
    setServices((prev) => prev.filter((s) => s.id !== id));
    notify("Service deleted.");
  };

  // ── Leads & Careers ──
  const handleUpdateLead = async (id, patch) => {
    const res = await fetch("/api/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    }).then((r) => r.json());
    if (!res.ok) return notify(res.error || "Failed to update lead");
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    notify("Lead status updated.");
  };

  const handleDeleteLead = async (id) => {
    const res = await fetch(`/api/contact?id=${id}`, { method: "DELETE" }).then((r) => r.json());
    if (!res.ok) return notify(res.error || "Delete failed");
    setLeads((prev) => prev.filter((l) => l.id !== id));
    notify("Lead removed.");
  };

  const handleUpdateCareer = async (id, status) => {
    const res = await fetch("/api/careers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    }).then((r) => r.json());
    if (!res.ok) return notify(res.error || "Failed to update application");
    setCareers((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    notify("Application status updated.");
  };

  const handleDeleteCareer = async (id) => {
    const res = await fetch(`/api/careers?id=${id}`, { method: "DELETE" }).then((r) => r.json());
    if (!res.ok) return notify(res.error || "Delete failed");
    setCareers((prev) => prev.filter((c) => c.id !== id));
    notify("Application removed.");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] flex items-center justify-center">
        <div className="flex items-center gap-3 rounded-2xl bg-white border border-slate-200 px-6 py-4 shadow-sm text-slate-700 font-medium">
          <span className="h-3 w-3 rounded-full bg-blue-600 animate-ping" />
          Loading Studio Admin Console...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] text-slate-900 pt-32 pb-20 px-6 flex items-center justify-center">
        <div className="max-w-md w-full rounded-3xl bg-white border border-slate-200 p-8 shadow-xl text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 text-2xl">
            <i className="fa fa-lock" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Sign In Required</h1>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            Log in with your Admin or Student account to access enrollments, courses, services, and leads.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/auth?mode=login"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-6 py-3 transition-colors shadow-sm"
            >
              Login to Portal
            </Link>
            <Link
              href="/auth?mode=register"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm px-6 py-3 transition-colors"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 pt-24 pb-16">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-blue-600 text-white px-5 py-3 text-sm font-semibold shadow-xl">
          {toast}
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ── Clean White & Blue Top Header ── */}
        <div className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 mb-2">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                {isAdmin ? "Programmers Lab · Admin Control Center" : "Student Academy Portal"}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Welcome back, {user.name}
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                {user.email} · {isAdmin ? "Full Hostinger MySQL CRUD Access" : "Track your course enrollments"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 text-xs font-semibold transition-colors"
              >
                <i className="fa fa-globe text-blue-600" aria-hidden="true" />
                View Website
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                <i className="fa fa-sign-out" aria-hidden="true" />
                Sign Out
              </button>
            </div>
          </div>

          {/* ── KPI Summary Row ── */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-100">
            <div className="rounded-2xl bg-blue-50/70 border border-blue-100 p-4">
              <div className="text-xs font-medium text-blue-700">Enrollments</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.enrollments}</div>
              <div className="text-[11px] text-blue-600 mt-0.5">{stats.activeEnr} active</div>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4">
              <div className="text-xs font-medium text-slate-500">Live Courses</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.courses}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Price &amp; media synced</div>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4">
              <div className="text-xs font-medium text-slate-500">Studio Services</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.services}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Active pillars</div>
            </div>
            {isAdmin && (
              <>
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4">
                  <div className="text-xs font-medium text-slate-500">Contact Leads</div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.leads}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">From website forms</div>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4">
                  <div className="text-xs font-medium text-slate-500">Career Apps</div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.careers}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Applicant pipeline</div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* ── Navigation Tabs ── */}
        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={[
                    "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer",
                    active
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-blue-50 hover:text-blue-700",
                  ].join(" ")}
                >
                  <i className={`fa ${t.icon} text-xs`} aria-hidden="true" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* TAB 1: ENROLLMENTS                                                */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {(!isAdmin || activeTab === "enrollments") && (
          <div className="rounded-3xl bg-white border border-slate-200/90 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Course Enrollments</h2>
                <p className="text-xs text-slate-500">
                  Manage student admissions, batch schedules, fee statuses, and mentor notes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowEnrollForm((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                <i className="fa fa-plus" aria-hidden="true" />
                {showEnrollForm ? "Close Form" : "New Enrollment"}
              </button>
            </div>

            {showEnrollForm && (
              <form
                onSubmit={handleAddEnrollment}
                className="mb-6 rounded-2xl bg-blue-50/60 border border-blue-100 p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Student Name
                  </label>
                  <input
                    type="text"
                    required
                    value={enrollForm.studentName}
                    onChange={(e) => setEnrollForm({ ...enrollForm, studentName: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="text"
                    required
                    value={enrollForm.studentPhone}
                    onChange={(e) => setEnrollForm({ ...enrollForm, studentPhone: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Course
                  </label>
                  <select
                    value={enrollForm.courseTitle}
                    onChange={(e) => setEnrollForm({ ...enrollForm, courseTitle: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.title} ({c.price})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Batch Type
                  </label>
                  <select
                    value={enrollForm.batchType}
                    onChange={(e) => setEnrollForm({ ...enrollForm, batchType: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  >
                    {BATCH_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Notes
                  </label>
                  <input
                    type="text"
                    value={enrollForm.notes}
                    onChange={(e) => setEnrollForm({ ...enrollForm, notes: e.target.value })}
                    placeholder="Optional onboarding notes..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 text-xs font-semibold cursor-pointer"
                  >
                    Save Enrollment
                  </button>
                </div>
              </form>
            )}

            {enrollments.length === 0 ? (
              <div className="text-center py-12 text-sm text-slate-500">
                No enrollments found yet.
              </div>
            ) : (
              <div className="space-y-3">
                {enrollments.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900">{item.course_title}</span>
                        <StatusBadge value={item.status} />
                        <StatusBadge value={item.fee_status} />
                      </div>
                      <div className="text-xs text-slate-600">
                        {item.student_name} · {item.user_email} · {item.student_phone}
                      </div>
                      <div className="text-xs text-slate-500">
                        {item.batch_type} ({item.campus_mode})
                      </div>
                    </div>

                    {isAdmin && (
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={item.status}
                          onChange={(e) =>
                            handleUpdateEnrollment(item.id, { status: e.target.value })
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                        >
                          {ENROLL_STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <select
                          value={item.fee_status}
                          onChange={(e) =>
                            handleUpdateEnrollment(item.id, { fee_status: e.target.value })
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                        >
                          {FEE_OPTIONS.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteEnrollment(item.id)}
                          className="rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* TAB 2: COURSES (PRICE, IMAGE, DESCRIPTION)                        */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {isAdmin && activeTab === "courses" && (
          <div className="rounded-3xl bg-white border border-slate-200/90 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Courses Manager (Price, Image &amp; Description)
                </h2>
                <p className="text-xs text-slate-500">
                  Courses managed here feed the live `/api/courses` endpoint used across the website.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateCourse}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-xs font-semibold cursor-pointer"
              >
                <i className="fa fa-plus" aria-hidden="true" />
                Add Course
              </button>
            </div>

            {showCourseForm && (
              <form
                onSubmit={handleSaveCourse}
                className="mb-6 rounded-2xl bg-blue-50/60 border border-blue-100 p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Course Title
                  </label>
                  <input
                    type="text"
                    required
                    value={courseForm.title}
                    onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Price / Fee
                  </label>
                  <input
                    type="text"
                    required
                    value={courseForm.price}
                    onChange={(e) => setCourseForm({ ...courseForm, price: e.target.value })}
                    placeholder="e.g. PKR 35,000"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    value={courseForm.category}
                    onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Image URL
                  </label>
                  <input
                    type="text"
                    value={courseForm.image_url}
                    onChange={(e) => setCourseForm({ ...courseForm, image_url: e.target.value })}
                    placeholder="/images/portfolio/web-saas-showcase.jpg or https://..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={courseForm.description}
                    onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="md:col-span-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCourseForm(false)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 text-xs font-semibold cursor-pointer"
                  >
                    {editingCourseId ? "Update Course" : "Create Course"}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {courses.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm flex flex-col"
                >
                  <div className="h-36 bg-slate-100 relative overflow-hidden">
                    {c.image_url ? (
                      <img
                        src={c.image_url}
                        alt={c.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-400 text-xs">
                        No Image
                      </div>
                    )}
                    <span className="absolute top-2.5 right-2.5 rounded-full bg-blue-600 text-white px-3 py-1 text-xs font-bold shadow">
                      {c.price}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                      {c.category} · {c.duration}
                    </div>
                    <h3 className="font-bold text-slate-900 mt-1">{c.title}</h3>
                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 flex-1">
                      {c.description}
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditCourse(c)}
                        className="flex-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(c.id)}
                        className="rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* TAB 3: SERVICES                                                   */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {isAdmin && activeTab === "services" && (
          <div className="rounded-3xl bg-white border border-slate-200/90 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Studio Services Manager</h2>
                <p className="text-xs text-slate-500">
                  Manage services synced with `/api/services` and rendered on the Services &amp; Home pages.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateService}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-xs font-semibold cursor-pointer"
              >
                <i className="fa fa-plus" aria-hidden="true" />
                Add Service
              </button>
            </div>

            {showServiceForm && (
              <form
                onSubmit={handleSaveService}
                className="mb-6 rounded-2xl bg-blue-50/60 border border-blue-100 p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Service Title
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceForm.title}
                    onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={serviceForm.tagline}
                    onChange={(e) => setServiceForm({ ...serviceForm, tagline: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={serviceForm.description}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, description: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Deliverables (comma separated)
                  </label>
                  <input
                    type="text"
                    value={serviceForm.deliverables}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, deliverables: e.target.value })
                    }
                    placeholder="Next.js App, REST API, Cloud Deploy"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="md:col-span-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowServiceForm(false)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 text-xs font-semibold cursor-pointer"
                  >
                    {editingServiceId ? "Update Service" : "Create Service"}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-slate-900">{s.title}</h3>
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: s.accent_color || "#2563eb" }}
                      />
                    </div>
                    {s.tagline && (
                      <div className="text-xs font-semibold text-blue-600 mt-0.5">{s.tagline}</div>
                    )}
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">{s.description}</p>
                    {Array.isArray(s.deliverables) && s.deliverables.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {s.deliverables.map((d, idx) => (
                          <span
                            key={idx}
                            className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] text-slate-600"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditService(s)}
                      className="rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteService(s.id)}
                      className="rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* TAB 4: CONTACT LEADS                                              */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {isAdmin && activeTab === "leads" && (
          <div className="rounded-3xl bg-white border border-slate-200/90 p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900">Contact &amp; Project Leads</h2>
              <p className="text-xs text-slate-500">
                Every submission from the Home &amp; Contact page forms arrives here in real time.
              </p>
            </div>

            {leads.length === 0 ? (
              <div className="text-center py-12 text-sm text-slate-500">
                No contact leads submitted yet.
              </div>
            ) : (
              <div className="space-y-3">
                {leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900">{lead.name}</span>
                        <span className="text-xs text-blue-600 font-medium">{lead.email}</span>
                        <StatusBadge value={lead.status} />
                      </div>
                      <p className="text-xs text-slate-600">{lead.message}</p>
                      {Array.isArray(lead.services) && lead.services.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {lead.services.map((svc, idx) => (
                            <span
                              key={idx}
                              className="rounded-full bg-blue-50 border border-blue-100 px-2.5 py-0.5 text-[11px] font-medium text-blue-700"
                            >
                              {svc}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={lead.status}
                        onChange={(e) => handleUpdateLead(lead.id, { status: e.target.value })}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                      >
                        {LEAD_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteLead(lead.id)}
                        className="rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* TAB 5: CAREER APPLICATIONS                                        */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {isAdmin && activeTab === "careers" && (
          <div className="rounded-3xl bg-white border border-slate-200/90 p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900">Career Applications</h2>
              <p className="text-xs text-slate-500">
                Candidate applications submitted from `/career`.
              </p>
            </div>

            {careers.length === 0 ? (
              <div className="text-center py-12 text-sm text-slate-500">
                No career applications yet.
              </div>
            ) : (
              <div className="space-y-3">
                {careers.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900">{app.name}</span>
                        <span className="text-xs font-semibold text-blue-600">
                          {app.role_applied}
                        </span>
                        <StatusBadge value={app.status} />
                      </div>
                      <div className="text-xs text-slate-500">
                        {app.email} {app.phone ? `· ${app.phone}` : ""}{" "}
                        {app.experience ? `· ${app.experience}` : ""}
                      </div>
                      {app.cover_note && (
                        <p className="text-xs text-slate-600 mt-1">{app.cover_note}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={app.status}
                        onChange={(e) => handleUpdateCareer(app.id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                      >
                        {CAREER_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteCareer(app.id)}
                        className="rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

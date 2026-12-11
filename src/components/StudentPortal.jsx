"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function getPhpApiBase() {
  if (typeof window !== "undefined" && (window.location.port === "3000" || window.location.port === "3001")) {
    return `http://${window.location.hostname}/my-app/api`;
  }
  return "/api";
}

function getAuthHeaders() {
  const token = typeof window !== "undefined" ? localStorage.getItem("pl_portal_token") : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const MENU_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "fa-home" },
  { id: "profile", label: "My Profile", icon: "fa-user" },
  { id: "enrollments", label: "Enrollments", icon: "fa-graduation-cap" },
  { id: "courses", label: "Courses", icon: "fa-book" },
  { id: "certificates", label: "Certificates", icon: "fa-certificate" },
  { id: "teacher", label: "My Teacher", icon: "fa-chalkboard-teacher" },
  { id: "jobs", label: "Jobs & Career", icon: "fa-briefcase" },
  { id: "messages", label: "Messages", icon: "fa-envelope" },
];

function StatusBadge({ value }) {
  const map = {
    approved: "bg-blue-50 text-blue-700 border-blue-200",
    in_progress: "bg-emerald-50 text-emerald-700 border-emerald-200",
    completed: "bg-slate-100 text-slate-700 border-slate-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    rejected: "bg-rose-50 text-rose-700 border-rose-200",
  };
  const cls = map[value] || "bg-slate-100 text-slate-700 border-slate-200";
  const label = value ? value.replace("_", " ").toUpperCase() : "PENDING";
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${cls}`}>
      {label}
    </span>
  );
}

export default function StudentPortal() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Data states
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [messages, setMessages] = useState([]);
  const [teacherAssignments, setTeacherAssignments] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loadingChat, setLoadingChat] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);

  // Enrollment form
  const [showEnrollForm, setShowEnrollForm] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrollForm, setEnrollForm] = useState({
    studentName: "",
    studentPhone: "",
    courseTitle: "",
    studyMode: "Onsite",
    notes: "",
  });
  const [enrolling, setEnrolling] = useState(false);

  // Job application form
  const [showJobForm, setShowJobForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobForm, setJobForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    position: "",
    experience: "",
    coverLetter: "",
  });
  const [applying, setApplying] = useState(false);
  const [noticeModal, setNoticeModal] = useState(null);

  const showNotice = (title, message, type = "success") => {
    setNoticeModal({ title, message, type });
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const apiBase = getPhpApiBase();
      const res = await fetch(`${apiBase}/auth.php?action=me`, {
        credentials: "include",
        headers: getAuthHeaders(),
      });
      const data = await res.json();

      if (!res.ok || !data.ok || !data.user) {
        router.push("/login");
        return;
      }

      setUser(data.user);
      await loadData();
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  const loadData = async () => {
    try {
      const apiBase = getPhpApiBase();
      const safeJson = (p) => p.then((r) => (r.ok ? r.json() : { ok: false })).catch(() => ({ ok: false }));
      const [enrRes, coursesRes, jobsRes, appsRes, msgRes, teacherRes] = await Promise.all([
        safeJson(fetch(`${apiBase}/enrollments.php`, { credentials: "include", headers: getAuthHeaders() })),
        safeJson(fetch(`${apiBase}/get_courses.php`)),
        safeJson(fetch(`${apiBase}/careers.php?type=jobs`)),
        safeJson(fetch(`${apiBase}/careers.php`, { credentials: "include", headers: getAuthHeaders() })),
        safeJson(fetch("/api/messages")),
        safeJson(fetch("/api/my-teacher")),
      ]);

      if (enrRes.ok) setEnrollments(enrRes.enrollments || []);
      if (coursesRes.ok) setCourses(coursesRes.courses || []);
      if (jobsRes.ok) setJobs(jobsRes.jobs || []);
      if (appsRes.ok) setMyApplications(appsRes.applications || []);
      if (msgRes.ok) setMessages(msgRes.messages || []);
      if (teacherRes.ok) {
        setTeacherAssignments(teacherRes.assignments || []);
      }
    } catch {
      // Silent fail - data loading errors
    }
  };

  const handleLogout = async () => {
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem("pl_portal_token");
        localStorage.removeItem("pl_portal_user");
      }
      await fetch(`${getPhpApiBase()}/auth.php?action=logout`, {
        method: "POST",
        credentials: "include",
      });
      router.push("/");
    } catch {
      router.push("/");
    }
  };

  // Chat functions
  const loadChatMessages = async (assignmentId) => {
    if (!assignmentId) return;
    setLoadingChat(true);
    try {
      const res = await fetch(`/api/teacher-chat?assignment_id=${assignmentId}`);
      const data = await res.json();
      if (data.ok) {
        setChatMessages(data.messages || []);
      }
    } catch (err) {
      // Silent fail
    } finally {
      setLoadingChat(false);
    }
  };

  const sendChatMessage = async () => {
    if (!newMessage.trim() || !selectedTeacher) return;
    setSendingMessage(true);
    try {
      const res = await fetch("/api/teacher-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignment_id: selectedTeacher.id,
          message: newMessage,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setNewMessage("");
        await loadChatMessages(selectedTeacher.id);
      } else {
        showNotice("Message Failed", data.error || "Could not send message.", "error");
      }
    } catch {
      showNotice("Message Failed", "Failed to send message. Please try again.", "error");
    } finally {
      setSendingMessage(false);
    }
  };

  // Load chat when teacher is selected
  useEffect(() => {
    if (selectedTeacher) {
      loadChatMessages(selectedTeacher.id);
      const interval = setInterval(() => {
        loadChatMessages(selectedTeacher.id);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedTeacher]);

  const openEnrollForm = (course) => {
    setSelectedCourse(course);
    setEnrollForm({
      studentName: user?.name || "",
      studentPhone: user?.phone || "",
      courseTitle: course.name,
      studyMode: "Onsite",
      notes: "",
    });
    setShowEnrollForm(true);
  };

  const closeEnrollForm = () => {
    setShowEnrollForm(false);
    setSelectedCourse(null);
  };

  const handleEnrollSubmit = async (e) => {
    e.preventDefault();
    setEnrolling(true);

    try {
      const res = await fetch(`${getPhpApiBase()}/enrollments.php`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          studentName: enrollForm.studentName,
          userEmail: user?.email,
          studentPhone: enrollForm.studentPhone,
          courseTitle: enrollForm.courseTitle,
          studyMode: enrollForm.studyMode,
          notes: enrollForm.notes,
        }),
      });

      const data = await res.json();

      if (data.ok) {
        await loadData();
        closeEnrollForm();
        showNotice("Enrollment Submitted", "Your course enrollment request has been submitted successfully.", "success");
      } else {
        showNotice("Enrollment Failed", data.error || "Could not submit enrollment.", "error");
      }
    } catch {
      showNotice("Enrollment Failed", "Failed to submit enrollment. Please try again.", "error");
    } finally {
      setEnrolling(false);
    }
  };

  const openJobForm = (job) => {
    setSelectedJob(job);
    setJobForm({
      fullName: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      position: job.title,
      experience: "",
      coverLetter: "",
    });
    setShowJobForm(true);
  };

  const closeJobForm = () => {
    setShowJobForm(false);
    setSelectedJob(null);
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    setApplying(true);

    try {
      const res = await fetch(`${getPhpApiBase()}/careers.php`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          full_name: jobForm.fullName,
          email: jobForm.email,
          phone: jobForm.phone,
          position: jobForm.position,
          experience: jobForm.experience,
          cover_letter: jobForm.coverLetter,
        }),
      });

      const data = await res.json();

      if (data.ok) {
        await loadData();
        closeJobForm();
        showNotice("Application Submitted", "Your application has been submitted. We will contact you soon.", "success");
      } else {
        showNotice("Application Failed", data.error || "Unknown error", "error");
      }
    } catch {
      showNotice("Application Failed", "Failed to submit application. Please try again.", "error");
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-slate-300 border-t-blue-600"></div>
          <p className="text-sm font-medium text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  const stats = {
    totalEnrollments: enrollments.length,
    activeEnrollments: enrollments.filter(e => e.enrollment_status === "in_progress").length,
    totalCourses: courses.length,
    pendingEnrollments: enrollments.filter(e => !e.enrollment_status || e.enrollment_status === "pending").length,
    totalJobs: jobs.length,
    myApplications: myApplications.length,
  };

  return (
    <div className="flex h-screen bg-slate-100">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? "w-64" : "w-20"} flex flex-col border-r border-slate-200 bg-white transition-all duration-300`}>
        {/* Logo Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
          {sidebarOpen && (
            <div>
              <h2 className="text-lg font-bold text-slate-900">Student Portal</h2>
              <p className="text-xs text-slate-500">Programmers Lab</p>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            <i className={`fas fa-${sidebarOpen ? "chevron-left" : "chevron-right"}`}></i>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-2">
            {MENU_ITEMS.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setActiveMenu(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    activeMenu === item.id
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <i className={`fas ${item.icon} ${sidebarOpen ? "w-5" : "w-auto"}`}></i>
                  {sidebarOpen && <span>{item.label}</span>}
                </button>
              </li>
            ))}
          </ul>

          {/* View Site Button */}
          <div className="mt-6 border-t border-slate-200 pt-4">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50 ${!sidebarOpen && "justify-center"}`}
            >
              <i className="fas fa-external-link-alt"></i>
              {sidebarOpen && <span>View Site</span>}
            </a>
          </div>
        </nav>

        {/* User Section */}
        <div className="border-t border-slate-200 p-4">
          {sidebarOpen ? (
            <div className="mb-3">
              <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
          ) : (
            <div className="mb-3 flex justify-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 ${!sidebarOpen && "justify-center"}`}
          >
            <i className="fas fa-sign-out-alt"></i>
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Top Bar */}
        <header className="border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {MENU_ITEMS.find(m => m.id === activeMenu)?.label || "Dashboard"}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {activeMenu === "dashboard" && "Overview of your system"}
                {activeMenu === "enrollments" && "Manage student enrollments"}
                {activeMenu === "courses" && "Manage available courses"}
                {activeMenu === "certificates" && "View and download your certificates"}
                {activeMenu === "teacher" && "Chat with your assigned teacher"}
                {activeMenu === "jobs" && "Browse job openings and your applications"}
                {activeMenu === "messages" && "View contact messages"}
              </p>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-6">
          {/* Dashboard View */}
          {activeMenu === "dashboard" && (
            <div>
              <div className="mb-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-600">Total Enrollments</span>
                    <i className="fas fa-graduation-cap text-blue-600"></i>
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{stats.totalEnrollments}</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-600">Active Students</span>
                    <i className="fas fa-user-check text-emerald-600"></i>
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{stats.activeEnrollments}</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-600">Total Courses</span>
                    <i className="fas fa-book text-slate-600"></i>
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{stats.totalCourses}</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-600">Pending</span>
                    <i className="fas fa-clock text-amber-600"></i>
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{stats.pendingEnrollments}</p>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 text-lg font-bold text-slate-900">Recent Activity</h3>
                <div className="space-y-3">
                  {enrollments.slice(0, 5).map((enr) => (
                    <div key={enr.id} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{enr.full_name}</p>
                        <p className="text-xs text-slate-600">{enr.course_interest}</p>
                      </div>
                      <StatusBadge value={enr.enrollment_status} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Profile View */}
          {activeMenu === "profile" && (
            <div className="space-y-6">
              {/* Profile Header Card */}
              <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-blue-50 to-purple-50 p-8 shadow-sm">
                <div className="flex flex-col items-center text-center sm:flex-row sm:text-left">
                  <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-3xl font-bold text-white sm:mb-0 sm:mr-6">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <div className="flex-1">
                    <h2 className="mb-2 text-2xl font-bold text-slate-900">{user?.name || 'Student'}</h2>
                    <p className="mb-1 text-sm text-slate-600">
                      <i className="fas fa-envelope mr-2"></i>
                      {user?.email}
                    </p>
                    {user?.phone && (
                      <p className="text-sm text-slate-600">
                        <i className="fas fa-phone mr-2"></i>
                        {user?.phone}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                        <i className="fas fa-user mr-1.5"></i>
                        Student
                      </span>
                      {enrollments.length > 0 && (
                        <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                          <i className="fas fa-check-circle mr-1.5"></i>
                          Active Learner
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                    <i className="fas fa-graduation-cap text-xl text-blue-600"></i>
                  </div>
                  <p className="mb-1 text-2xl font-bold text-slate-900">{enrollments.length}</p>
                  <p className="text-xs text-slate-600">Total Enrollments</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100">
                    <i className="fas fa-clock text-xl text-emerald-600"></i>
                  </div>
                  <p className="mb-1 text-2xl font-bold text-slate-900">
                    {enrollments.filter(e => e.enrollment_status === 'in_progress').length}
                  </p>
                  <p className="text-xs text-slate-600">In Progress</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
                    <i className="fas fa-certificate text-xl text-purple-600"></i>
                  </div>
                  <p className="mb-1 text-2xl font-bold text-slate-900">
                    {enrollments.filter(e => e.enrollment_status === 'completed').length}
                  </p>
                  <p className="text-xs text-slate-600">Completed</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
                    <i className="fas fa-chalkboard-teacher text-xl text-amber-600"></i>
                  </div>
                  <p className="mb-1 text-2xl font-bold text-slate-900">{teacherAssignments.length}</p>
                  <p className="text-xs text-slate-600">Assigned Teachers</p>
                </div>
              </div>

              {/* Enrollments Details */}
              <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-6 py-4">
                  <h3 className="text-lg font-bold text-slate-900">My Enrollments</h3>
                  <p className="mt-1 text-sm text-slate-600">Your enrolled courses and progress</p>
                </div>
                <div className="p-6">
                  {enrollments.length === 0 ? (
                    <div className="py-12 text-center">
                      <i className="fas fa-graduation-cap mb-4 text-5xl text-slate-300"></i>
                      <h4 className="mb-2 font-semibold text-slate-900">No Enrollments Yet</h4>
                      <p className="mb-4 text-sm text-slate-600">Start your learning journey by enrolling in a course</p>
                      <button
                        onClick={() => setActiveMenu('courses')}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        <i className="fas fa-book"></i>
                        Browse Courses
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {enrollments.map((enr) => (
                        <div
                          key={enr.id}
                          className="flex flex-col gap-4 rounded-lg border border-slate-200 p-4 transition hover:border-blue-500 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex-1">
                            <h4 className="mb-1 font-bold text-slate-900">{enr.course_interest}</h4>
                            <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                              <span>
                                <i className="fas fa-calendar mr-1"></i>
                                Enrolled: {new Date(enr.created_at).toLocaleDateString()}
                              </span>
                              {enr.study_mode && (
                                <span>
                                  <i className="fas fa-map-marker-alt mr-1"></i>
                                  {enr.study_mode}
                                </span>
                              )}
                              {enr.starting_date && (
                                <span>
                                  <i className="fas fa-play-circle mr-1"></i>
                                  Started: {new Date(enr.starting_date).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          </div>
                          <StatusBadge value={enr.enrollment_status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Account Information */}
              <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-6 py-4">
                  <h3 className="text-lg font-bold text-slate-900">Account Information</h3>
                  <p className="mt-1 text-sm text-slate-600">Your personal details</p>
                </div>
                <div className="p-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 p-4">
                      <p className="mb-1 text-xs font-semibold text-slate-500">Full Name</p>
                      <p className="text-sm font-medium text-slate-900">{user?.name || '-'}</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-4">
                      <p className="mb-1 text-xs font-semibold text-slate-500">Email Address</p>
                      <p className="text-sm font-medium text-slate-900">{user?.email || '-'}</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-4">
                      <p className="mb-1 text-xs font-semibold text-slate-500">Phone Number</p>
                      <p className="text-sm font-medium text-slate-900">{user?.phone || '-'}</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-4">
                      <p className="mb-1 text-xs font-semibold text-slate-500">Account Status</p>
                      <p className="text-sm font-medium text-emerald-600">
                        <i className="fas fa-check-circle mr-1"></i>
                        Active
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Enrollments View */}
          {activeMenu === "enrollments" && (
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-6 py-4">
                <h3 className="text-lg font-bold text-slate-900">All Enrollments</h3>
                <p className="mt-1 text-sm text-slate-600">{enrollments.length} total students</p>
              </div>
              <div className="p-6">
                {enrollments.length === 0 ? (
                  <div className="py-12 text-center">
                    <i className="fas fa-graduation-cap mb-4 text-5xl text-slate-300"></i>
                    <p className="text-sm text-slate-600">No enrollments found</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 bg-slate-50">
                        <tr>
                          <th className="px-4 py-3 font-semibold text-slate-700">Student</th>
                          <th className="px-4 py-3 font-semibold text-slate-700">Course</th>
                          <th className="px-4 py-3 font-semibold text-slate-700">Phone</th>
                          <th className="px-4 py-3 font-semibold text-slate-700">Mode</th>
                          <th className="px-4 py-3 font-semibold text-slate-700">Status</th>
                          <th className="px-4 py-3 font-semibold text-slate-700">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {enrollments.map((enr) => (
                          <tr key={enr.id} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-slate-900">{enr.full_name}</td>
                            <td className="px-4 py-3 text-slate-700">{enr.course_interest}</td>
                            <td className="px-4 py-3 text-slate-600">{enr.phone}</td>
                            <td className="px-4 py-3 text-slate-600">{enr.study_mode || "-"}</td>
                            <td className="px-4 py-3">
                              <StatusBadge value={enr.enrollment_status} />
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              {new Date(enr.created_at).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Courses View */}
          {activeMenu === "courses" && (
            <div>
              {/* Admin-only: Course Management */}
              {user?.role === "admin" && (
                <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Course Management</h3>
                      <p className="text-sm text-slate-600">Add and manage available courses</p>
                    </div>
                    <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                      <i className="fas fa-plus mr-2"></i>
                      Add New Course
                    </button>
                  </div>

                  {/* Courses Table for Admin */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b-2 border-slate-200 bg-slate-50">
                        <tr>
                          <th className="px-4 py-3 font-semibold text-slate-700">Course Name</th>
                          <th className="px-4 py-3 font-semibold text-slate-700">Category</th>
                          <th className="px-4 py-3 font-semibold text-slate-700">Duration</th>
                          <th className="px-4 py-3 font-semibold text-slate-700">Price</th>
                          <th className="px-4 py-3 font-semibold text-slate-700">Status</th>
                          <th className="px-4 py-3 font-semibold text-slate-700">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {courses.map((course) => (
                          <tr key={course.id} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-slate-900">{course.name}</td>
                            <td className="px-4 py-3 text-slate-700">{course.category}</td>
                            <td className="px-4 py-3 text-slate-600">{course.duration}</td>
                            <td className="px-4 py-3">
                              <div className="text-sm">
                                <div className="font-bold text-blue-700">Rs. {course.price?.toLocaleString()}</div>
                                {course.original_price && course.original_price > course.price && (
                                  <div className="text-xs text-slate-500 line-through">
                                    Rs. {course.original_price?.toLocaleString()}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                course.is_active 
                                  ? "bg-emerald-50 text-emerald-700" 
                                  : "bg-slate-100 text-slate-600"
                              }`}>
                                {course.is_active ? "Active" : "Inactive"}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <button className="rounded-lg p-2 text-blue-600 hover:bg-blue-50">
                                  <i className="fas fa-edit"></i>
                                </button>
                                <button className="rounded-lg p-2 text-rose-600 hover:bg-rose-50">
                                  <i className="fas fa-trash"></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Student View: Course Cards */}
              <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-6 py-4">
                  <h3 className="text-lg font-bold text-slate-900">Available Courses</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {courses.length} courses available - Click to enroll
                  </p>
                </div>
                <div className="p-6">
                  {courses.length === 0 ? (
                    <div className="py-12 text-center">
                      <i className="fas fa-book mb-4 text-5xl text-slate-300"></i>
                      <p className="text-sm text-slate-600">No courses found</p>
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                      {courses.map((course) => {
                        // Category-based icons and colors
                        const getCategoryStyle = (category) => {
                          const styles = {
                            "Web Development": { 
                              icon: "fa-code", 
                              gradient: "from-blue-600 to-cyan-500",
                              iconColor: "text-white"
                            },
                            "Mobile App Development": { 
                              icon: "fa-mobile-alt", 
                              gradient: "from-purple-600 to-pink-500",
                              iconColor: "text-white"
                            },
                            "Graphic Designing": { 
                              icon: "fa-palette", 
                              gradient: "from-pink-600 to-rose-500",
                              iconColor: "text-white"
                            },
                            "Digital Marketing": { 
                              icon: "fa-bullhorn", 
                              gradient: "from-emerald-600 to-teal-500",
                              iconColor: "text-white"
                            },
                            "Programming": { 
                              icon: "fa-laptop-code", 
                              gradient: "from-indigo-600 to-purple-500",
                              iconColor: "text-white"
                            },
                            "Other": { 
                              icon: "fa-book-open", 
                              gradient: "from-slate-600 to-slate-700",
                              iconColor: "text-white"
                            },
                          };
                          return styles[category] || styles["Other"];
                        };

                        const style = getCategoryStyle(course.category);

                        return (
                          <div
                            key={course.id}
                            className="group cursor-pointer overflow-hidden rounded-lg border border-slate-200 bg-white transition hover:border-blue-500 hover:shadow-md"
                            onClick={() => openEnrollForm(course)}
                          >
                            {/* Course Icon Header - Category-specific gradient */}
                            <div className={`relative flex h-28 items-center justify-center bg-gradient-to-br ${style.gradient}`}>
                              <i className={`fas ${style.icon} ${style.iconColor} text-5xl transition group-hover:scale-110`}></i>
                              
                              {/* Category Badge */}
                              <div className="absolute right-2 top-2 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-slate-700 shadow-sm backdrop-blur-sm">
                                {course.category.split(' ')[0]}
                              </div>
                            </div>

                            {/* Course Info - White background */}
                            <div className="p-3 bg-white">
                              <h4 className="mb-2 line-clamp-2 text-sm font-bold text-slate-900 group-hover:text-blue-700" style={{ minHeight: "2.5rem" }}>
                                {course.name}
                              </h4>

                              {/* Course Details - Compact */}
                              <div className="mb-2 flex items-center gap-3 border-t border-slate-100 pt-2 text-[10px] text-slate-600">
                                <span className="flex items-center gap-1">
                                  <i className="fas fa-clock text-blue-600"></i>
                                  {course.duration}
                                </span>
                              </div>

                              {/* Pricing - Compact */}
                              <div className="mb-2">
                                <div className="flex items-baseline gap-1">
                                  <span className="text-lg font-bold text-slate-900">
                                    Rs. {(course.price / 1000).toFixed(0)}k
                                  </span>
                                  {course.original_price && course.original_price > course.price && (
                                    <span className="text-[10px] text-slate-500 line-through">
                                      {(course.original_price / 1000).toFixed(0)}k
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Enroll Button - Compact */}
                              <button className="flex w-full items-center justify-center gap-1 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white transition hover:bg-blue-700">
                                <span>Enroll Now</span>
                                <i className="fas fa-arrow-right text-[10px] transition group-hover:translate-x-1"></i>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Certificates View */}
          {activeMenu === "certificates" && (
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-6 py-4">
                <h3 className="text-lg font-bold text-slate-900">My Certificates</h3>
                <p className="mt-1 text-sm text-slate-600">
                  View and download certificates for completed courses
                </p>
              </div>
              <div className="p-6">
                {enrollments.filter(e => e.enrollment_status === "completed" && e.certificate_file).length === 0 ? (
                  <div className="py-12 text-center">
                    <i className="fas fa-certificate mb-4 text-5xl text-slate-300"></i>
                    <h4 className="mb-2 font-semibold text-slate-900">No Certificates Yet</h4>
                    <p className="text-sm text-slate-600">
                      Complete your courses to earn certificates
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {enrollments
                      .filter(e => e.enrollment_status === "completed")
                      .map((enrollment) => (
                        <div
                          key={enrollment.id}
                          className="group overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-blue-50 to-purple-50 transition hover:shadow-lg"
                        >
                          {/* Certificate Icon */}
                          <div className="flex items-center justify-center bg-gradient-to-br from-blue-600 to-purple-600 p-6">
                            <i className="fas fa-certificate text-6xl text-white"></i>
                          </div>

                          {/* Certificate Info */}
                          <div className="p-5 bg-white">
                            <div className="mb-3">
                              <h4 className="mb-1 text-base font-bold text-slate-900">
                                {enrollment.course_interest}
                              </h4>
                              <p className="text-xs text-slate-600">
                                Certificate of Completion
                              </p>
                            </div>

                            {/* Completion Date */}
                            {enrollment.completion_date && (
                              <div className="mb-4 flex items-center gap-2 text-xs text-slate-600">
                                <i className="fas fa-calendar-check text-emerald-600"></i>
                                <span>Completed: {new Date(enrollment.completion_date).toLocaleDateString()}</span>
                              </div>
                            )}

                            {/* Certificate Status */}
                            {enrollment.certificate_file ? (
                              <a
                                href={enrollment.certificate_file}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <i className="fas fa-download"></i>
                                <span>Download Certificate</span>
                              </a>
                            ) : (
                              <div className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-50 py-2.5 text-sm font-semibold text-amber-700 border border-amber-200">
                                <i className="fas fa-clock"></i>
                                <span>Certificate Pending</span>
                              </div>
                            )}

                            {/* Student Name Badge */}
                            <div className="mt-3 rounded-lg bg-slate-50 p-2 text-center">
                              <p className="text-xs font-semibold text-slate-700">
                                Awarded to: {enrollment.full_name}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}

                {/* All Enrollments Progress */}
                {enrollments.length > 0 && (
                  <div className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-6">
                    <h4 className="mb-4 font-bold text-slate-900">Your Progress</h4>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="text-center">
                        <div className="mb-1 text-2xl font-bold text-blue-600">
                          {enrollments.filter(e => e.enrollment_status === "completed").length}
                        </div>
                        <div className="text-xs text-slate-600">Completed</div>
                      </div>
                      <div className="text-center">
                        <div className="mb-1 text-2xl font-bold text-emerald-600">
                          {enrollments.filter(e => e.enrollment_status === "in_progress").length}
                        </div>
                        <div className="text-xs text-slate-600">In Progress</div>
                      </div>
                      <div className="text-center">
                        <div className="mb-1 text-2xl font-bold text-amber-600">
                          {enrollments.filter(e => e.enrollment_status === "approved").length}
                        </div>
                        <div className="text-xs text-slate-600">Approved</div>
                      </div>
                      <div className="text-center">
                        <div className="mb-1 text-2xl font-bold text-slate-600">
                          {enrollments.length}
                        </div>
                        <div className="text-xs text-slate-600">Total Enrollments</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* My Teacher View */}
          {activeMenu === "teacher" && (
            <div className="space-y-6">
              {teacherAssignments.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                  <i className="fas fa-chalkboard-teacher mb-4 text-5xl text-slate-300"></i>
                  <h4 className="mb-2 font-semibold text-slate-900">No Teacher Assigned</h4>
                  <p className="text-sm text-slate-600">Your teacher will be assigned soon</p>
                </div>
              ) : (
                <div className="grid gap-6 lg:grid-cols-3">
                  {/* Teachers List */}
                  <div className="rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-1">
                    <div className="border-b border-slate-200 px-4 py-3">
                      <h3 className="font-bold text-slate-900">My Teachers</h3>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {teacherAssignments.map((assignment) => (
                        <button
                          key={assignment.id}
                          onClick={() => setSelectedTeacher(assignment)}
                          className={`w-full p-4 text-left transition hover:bg-slate-50 ${
                            selectedTeacher?.id === assignment.id ? "bg-blue-50" : ""
                          }`}
                        >
                          <div className="mb-1 font-semibold text-slate-900">{assignment.full_name}</div>
                          <div className="text-xs text-slate-600">{assignment.course_interest}</div>
                          {assignment.subject && (
                            <div className="mt-1 text-xs text-blue-600">📚 {assignment.subject}</div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Chat Area */}
                  <div className="rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
                    {selectedTeacher ? (
                      <div className="flex h-[600px] flex-col">
                        {/* Teacher Header */}
                        <div className="border-b border-slate-200 p-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
                              {selectedTeacher.full_name.charAt(0)}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900">{selectedTeacher.full_name}</div>
                              <div className="text-xs text-slate-600">{selectedTeacher.teacher_email}</div>
                            </div>
                          </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-4">
                          {loadingChat ? (
                            <div className="flex h-full items-center justify-center text-sm text-slate-500">
                              <i className="fas fa-spinner fa-spin mr-2"></i>
                              Loading messages...
                            </div>
                          ) : chatMessages.length === 0 ? (
                            <div className="flex h-full items-center justify-center text-center text-sm text-slate-500">
                              <div>
                                <i className="fas fa-comment-dots mb-2 text-4xl"></i>
                                <p>Chat with your teacher about {selectedTeacher.course_interest}</p>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              {chatMessages.map((msg, index) => {
                                const isStudent = msg.sender_type === 'student';
                                const time = new Date(msg.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                                return (
                                  <div key={index} className={`flex gap-3 ${isStudent ? 'flex-row-reverse' : ''}`}>
                                    <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                                      isStudent ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'
                                    }`}>
                                      {isStudent ? user?.name?.charAt(0) : selectedTeacher.full_name.charAt(0)}
                                    </div>
                                    <div className={`max-w-[70%] ${isStudent ? 'text-right' : ''}`}>
                                      <div className={`inline-block rounded-lg px-4 py-2 text-sm ${
                                        isStudent ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-900'
                                      }`}>
                                        {msg.body}
                                      </div>
                                      <div className="mt-1 text-xs text-slate-500">{time}</div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Input Area */}
                        <div className="border-t border-slate-200 p-4">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newMessage}
                              onChange={(e) => setNewMessage(e.target.value)}
                              onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                              placeholder="Type your message..."
                              className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
                              disabled={sendingMessage}
                            />
                            <button 
                              onClick={sendChatMessage}
                              disabled={sendingMessage || !newMessage.trim()}
                              className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed"
                            >
                              {sendingMessage ? (
                                <i className="fas fa-spinner fa-spin"></i>
                              ) : (
                                <i className="fas fa-paper-plane"></i>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex h-[600px] items-center justify-center text-slate-500">
                        Select a teacher to start chatting
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Jobs & Career View */}
          {activeMenu === "jobs" && (
            <div className="space-y-6">
              {/* My Applications Section */}
              {myApplications.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="border-b border-slate-200 px-6 py-4">
                    <h3 className="text-lg font-bold text-slate-900">My Applications</h3>
                    <p className="mt-1 text-sm text-slate-600">{myApplications.length} applications submitted</p>
                  </div>
                  <div className="p-6">
                    <div className="space-y-3">
                      {myApplications.map((app) => (
                        <div key={app.id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-4">
                          <div className="flex-1">
                            <h4 className="mb-1 font-semibold text-slate-900">{app.position}</h4>
                            <p className="text-xs text-slate-600">Applied on {new Date(app.created_at).toLocaleDateString()}</p>
                          </div>
                          <StatusBadge value={app.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Available Jobs */}
              <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-6 py-4">
                  <h3 className="text-lg font-bold text-slate-900">Available Positions</h3>
                  <p className="mt-1 text-sm text-slate-600">{jobs.length} job openings - Click to apply</p>
                </div>
                <div className="p-6">
                  {jobs.length === 0 ? (
                    <div className="py-12 text-center">
                      <i className="fas fa-briefcase mb-4 text-5xl text-slate-300"></i>
                      <p className="text-sm text-slate-600">No job openings available</p>
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {jobs.map((job) => {
                        const getJobTypeStyle = (type) => {
                          const styles = {
                            internship: { bg: "bg-blue-50", text: "text-blue-700", icon: "fa-user-graduate" },
                            fulltime: { bg: "bg-emerald-50", text: "text-emerald-700", icon: "fa-briefcase" },
                            parttime: { bg: "bg-amber-50", text: "text-amber-700", icon: "fa-clock" },
                          };
                          return styles[type] || styles.internship;
                        };

                        const style = getJobTypeStyle(job.badge_type);
                        const alreadyApplied = myApplications.some(app => app.position === job.title);

                        return (
                          <div
                            key={job.id}
                            className={`group overflow-hidden rounded-lg border ${
                              alreadyApplied ? "border-slate-200 bg-slate-50" : "border-slate-200 bg-white hover:border-blue-500 hover:shadow-md"
                            } transition ${!alreadyApplied && "cursor-pointer"}`}
                            onClick={() => !alreadyApplied && openJobForm(job)}
                          >
                            <div className="p-4">
                              {/* Header: Badge + Featured */}
                              <div className="mb-3 flex items-center justify-between">
                                <span className={`inline-flex items-center gap-1.5 rounded-full ${style.bg} px-2.5 py-1 text-[11px] font-semibold ${style.text}`}>
                                  <i className={`fas ${style.icon}`}></i>
                                  {job.job_type}
                                </span>
                                {job.is_featured && (
                                  <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                                    Featured
                                  </span>
                                )}
                              </div>

                              {/* Job Title - Compact */}
                              <h4 className="mb-2 text-base font-bold text-slate-900 line-clamp-1 group-hover:text-blue-700">
                                {job.title}
                              </h4>

                              {/* Job Details - Compact */}
                              <div className="mb-3 space-y-1.5 text-xs text-slate-600">
                                {job.duration && (
                                  <div className="flex items-center gap-1.5">
                                    <i className="fas fa-calendar-alt w-3 text-slate-400"></i>
                                    <span className="line-clamp-1">{job.duration}</span>
                                  </div>
                                )}
                                {job.location && (
                                  <div className="flex items-center gap-1.5">
                                    <i className="fas fa-map-marker-alt w-3 text-slate-400"></i>
                                    <span className="line-clamp-1">{job.location}</span>
                                  </div>
                                )}
                                {job.salary_label && (
                                  <div className="flex items-center gap-1.5">
                                    <i className="fas fa-money-bill-wave w-3 text-slate-400"></i>
                                    <span className="line-clamp-1">{job.salary_label}</span>
                                  </div>
                                )}
                              </div>

                              {/* Description - Shorter */}
                              {job.description && (
                                <p className="mb-3 line-clamp-2 text-xs text-slate-600">
                                  {job.description}
                                </p>
                              )}

                              {/* Apply Button - Compact */}
                              {alreadyApplied ? (
                                <div className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
                                  <i className="fas fa-check-circle"></i>
                                  <span>Applied</span>
                                </div>
                              ) : (
                                <button className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white transition hover:bg-blue-700">
                                  <span>Apply Now</span>
                                  <i className="fas fa-arrow-right text-[10px] transition group-hover:translate-x-1"></i>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Messages View */}
          {activeMenu === "messages" && (
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-6 py-4">
                <h3 className="text-lg font-bold text-slate-900">Messages from Admin</h3>
                <p className="mt-1 text-sm text-slate-600">
                  {messages.length} message{messages.length !== 1 ? "s" : ""} from administration
                </p>
              </div>
              <div className="p-6">
                {messages.length === 0 ? (
                  <div className="py-12 text-center">
                    <i className="fas fa-envelope-open mb-4 text-5xl text-slate-300"></i>
                    <h4 className="mb-2 font-semibold text-slate-900">No Messages</h4>
                    <p className="text-sm text-slate-600">You don't have any messages yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map((msg) => {
                      const getMessageStyle = (type) => {
                        const styles = {
                          info: { bg: "bg-blue-50", border: "border-blue-200", icon: "fa-info-circle", iconColor: "text-blue-600" },
                          success: { bg: "bg-emerald-50", border: "border-emerald-200", icon: "fa-check-circle", iconColor: "text-emerald-600" },
                          warning: { bg: "bg-amber-50", border: "border-amber-200", icon: "fa-exclamation-triangle", iconColor: "text-amber-600" },
                          urgent: { bg: "bg-rose-50", border: "border-rose-200", icon: "fa-exclamation-circle", iconColor: "text-rose-600" },
                        };
                        return styles[msg.msg_type] || styles.info;
                      };

                      const style = getMessageStyle(msg.msg_type);

                      return (
                        <div
                          key={msg.id}
                          className={`rounded-lg border-2 ${style.border} ${style.bg} p-5`}
                        >
                          <div className="mb-3 flex items-start gap-3">
                            <i className={`fas ${style.icon} ${style.iconColor} mt-1 text-xl`}></i>
                            <div className="flex-1">
                              <h4 className="mb-1 text-base font-bold text-slate-900">
                                {msg.title}
                              </h4>
                              <p className="text-xs text-slate-600">
                                <i className="fas fa-calendar-alt mr-1"></i>
                                {new Date(msg.created_at).toLocaleDateString()} at{" "}
                                {new Date(msg.created_at).toLocaleTimeString()}
                              </p>
                            </div>
                            {msg.msg_type === "urgent" && (
                              <span className="rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white">
                                URGENT
                              </span>
                            )}
                          </div>
                          <div className="ml-9 text-sm text-slate-700 leading-relaxed">
                            {msg.body}
                          </div>
                          {msg.target_type === "student" && (
                            <div className="ml-9 mt-3 inline-flex items-center gap-1 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-slate-600">
                              <i className="fas fa-user"></i>
                              Personal Message
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Enrollment Modal */}
      {showEnrollForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="border-b border-slate-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">Enroll in Course</h3>
                <button
                  onClick={closeEnrollForm}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
            </div>

            <form onSubmit={handleEnrollSubmit} className="p-6">
              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Selected Course
                </label>
                <div className="rounded-lg border-2 border-blue-200 bg-blue-50 p-3">
                  <p className="font-bold text-blue-900">{selectedCourse?.name}</p>
                  <p className="text-sm text-blue-700">{selectedCourse?.category}</p>
                </div>
              </div>

              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Your Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={enrollForm.studentName}
                  onChange={(e) => setEnrollForm({ ...enrollForm, studentName: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Enter your full name"
                />
              </div>

              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone Number <span className="text-rose-600">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={enrollForm.studentPhone}
                  onChange={(e) => setEnrollForm({ ...enrollForm, studentPhone: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="03XX-XXXXXXX"
                />
              </div>

              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Study Mode <span className="text-rose-600">*</span>
                </label>
                <select
                  required
                  value={enrollForm.studyMode}
                  onChange={(e) => setEnrollForm({ ...enrollForm, studyMode: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="Onsite">Onsite</option>
                  <option value="Online">Online</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Additional Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={enrollForm.notes}
                  onChange={(e) => setEnrollForm({ ...enrollForm, notes: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Any questions or special requests..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeEnrollForm}
                  className="flex-1 rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={enrolling}
                  className="flex-1 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {enrolling ? "Enrolling..." : "Submit Enrollment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Job Application Modal */}
      {showJobForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="border-b border-slate-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">Apply for Position</h3>
                <button
                  onClick={closeJobForm}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
            </div>

            <form onSubmit={handleJobSubmit} className="p-6">
              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Position
                </label>
                <div className="rounded-lg border-2 border-blue-200 bg-blue-50 p-3">
                  <p className="font-bold text-blue-900">{selectedJob?.title}</p>
                  <p className="text-sm text-blue-700">{selectedJob?.job_type}</p>
                </div>
              </div>

              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={jobForm.fullName}
                  onChange={(e) => setJobForm({ ...jobForm, fullName: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Enter your full name"
                />
              </div>

              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email <span className="text-rose-600">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={jobForm.email}
                  onChange={(e) => setJobForm({ ...jobForm, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="your@email.com"
                />
              </div>

              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone Number <span className="text-rose-600">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={jobForm.phone}
                  onChange={(e) => setJobForm({ ...jobForm, phone: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="03XX-XXXXXXX"
                />
              </div>

              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Experience
                </label>
                <input
                  type="text"
                  value={jobForm.experience}
                  onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="e.g., 2 years in web development"
                />
              </div>

              <div className="mb-6">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Cover Letter <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={jobForm.coverLetter}
                  onChange={(e) => setJobForm({ ...jobForm, coverLetter: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Tell us why you're interested in this position..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeJobForm}
                  className="flex-1 rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={applying}
                  className="flex-1 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {applying ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Clean Alert Modal Box */}
      {noticeModal && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          onClick={() => setNoticeModal(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
                noticeModal.type === "error"
                  ? "bg-rose-100 text-rose-600"
                  : "bg-emerald-100 text-emerald-600"
              }`}
            >
              <i
                className={`fa ${
                  noticeModal.type === "error" ? "fa-exclamation-circle" : "fa-check-circle"
                } text-xl`}
              />
            </div>
            <h3 className="text-lg font-bold text-slate-900">{noticeModal.title}</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{noticeModal.message}</p>
            <button
              type="button"
              onClick={() => setNoticeModal(null)}
              className="mt-5 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition cursor-pointer"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

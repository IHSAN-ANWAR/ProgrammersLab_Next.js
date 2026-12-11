"use client";

const USERS_KEY = "pl_academy_users_v1";
const SESSION_KEY = "pl_academy_session_v1";
const ENROLLMENTS_KEY = "pl_academy_enrollments_v1";

const DEFAULT_USERS = [
  {
    id: "admin-1",
    name: "Studio Admin",
    email: "admin@programmerslab.studio",
    password: "admin123",
    phone: "+92 300 0000001",
    role: "admin",
  },
  {
    id: "student-1",
    name: "Bilal Ahmed",
    email: "student@programmerslab.studio",
    password: "student123",
    phone: "+92 300 1234567",
    role: "student",
  },
];

const DEFAULT_ENROLLMENTS = [
  {
    id: "enr-101",
    studentName: "Bilal Ahmed",
    userEmail: "student@programmerslab.studio",
    studentPhone: "+92 300 1234567",
    courseTitle: "Full Stack Web Development",
    batchType: "Morning Batch (On-Campus)",
    campusMode: "Chandni Chowk, Rawalpindi",
    status: "Active",
    feeStatus: "Paid",
    notes: "Week 3 — React & Next.js module",
    createdAt: "2026-11-10",
  },
  {
    id: "enr-102",
    studentName: "Ayesha Tariq",
    userEmail: "ayesha@example.com",
    studentPhone: "+92 321 9876543",
    courseTitle: "Mobile App Development",
    batchType: "Evening Batch (On-Campus)",
    campusMode: "Chandni Chowk, Rawalpindi",
    status: "Approved",
    feeStatus: "Partial",
    notes: "Flutter track — laptop verified",
    createdAt: "2026-11-18",
  },
  {
    id: "enr-103",
    studentName: "Hamza Raza",
    userEmail: "hamza@example.com",
    studentPhone: "+92 333 5551212",
    courseTitle: "Digital Marketing & Meta Ads",
    batchType: "Online Live Cohort",
    campusMode: "Online Zoom Cohort",
    status: "Pending",
    feeStatus: "Unpaid",
    notes: "Requested evening slot",
    createdAt: "2026-11-24",
  },
];

function safeRead(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function getUsers() {
  return safeRead(USERS_KEY, DEFAULT_USERS);
}

export function getCurrentUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function loginUser({ email, password }) {
  const users = getUsers();
  const normalized = email.trim().toLowerCase();
  const found = users.find(
    (u) => u.email.toLowerCase() === normalized && u.password === password
  );
  if (!found) {
    return { ok: false, error: "Invalid email or password." };
  }
  const session = {
    id: found.id,
    name: found.name,
    email: found.email,
    phone: found.phone,
    role: found.role,
  };
  safeWrite(SESSION_KEY, session);
  return { ok: true, user: session };
}

export function registerUser({ name, email, password, phone, role = "student" }) {
  const users = getUsers();
  const normalized = email.trim().toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === normalized)) {
    return { ok: false, error: "An account with this email already exists." };
  }
  const newUser = {
    id: `usr-${Date.now()}`,
    name: name.trim(),
    email: normalized,
    password,
    phone: phone?.trim() || "",
    role: role === "admin" ? "admin" : "student",
  };
  safeWrite(USERS_KEY, [...users, newUser]);
  const session = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    phone: newUser.phone,
    role: newUser.role,
  };
  safeWrite(SESSION_KEY, session);
  return { ok: true, user: session };
}

export function logoutUser() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
}

export function getEnrollments() {
  return safeRead(ENROLLMENTS_KEY, DEFAULT_ENROLLMENTS);
}

export function addEnrollment(payload) {
  const list = getEnrollments();
  const item = {
    id: `enr-${Date.now()}`,
    studentName: payload.studentName || "Student",
    userEmail: (payload.userEmail || "").toLowerCase(),
    studentPhone: payload.studentPhone || "",
    courseTitle: payload.courseTitle || "Full Stack Web Development",
    batchType: payload.batchType || "Morning Batch (On-Campus)",
    campusMode: payload.campusMode || "Chandni Chowk, Rawalpindi",
    status: payload.status || "Pending",
    feeStatus: payload.feeStatus || "Unpaid",
    notes: payload.notes || "",
    createdAt: new Date().toISOString().slice(0, 10),
  };
  const updated = [item, ...list];
  safeWrite(ENROLLMENTS_KEY, updated);
  return item;
}

export function updateEnrollment(id, patch) {
  const list = getEnrollments();
  const updated = list.map((item) =>
    item.id === id ? { ...item, ...patch } : item
  );
  safeWrite(ENROLLMENTS_KEY, updated);
  return updated;
}

export function deleteEnrollment(id) {
  const list = getEnrollments();
  const updated = list.filter((item) => item.id !== id);
  safeWrite(ENROLLMENTS_KEY, updated);
  return updated;
}

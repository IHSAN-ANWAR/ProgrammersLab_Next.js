import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { CASE_STUDIES, COURSE_TRACKS, PORTFOLIO_CATEGORIES, SERVICES } from "@/data/agencyData";

let pool = null;
let schemaReadyPromise = null;

export function isDbConfigured() {
  return Boolean(
    process.env.DB_HOST &&
      process.env.DB_USER &&
      process.env.DB_NAME
  );
}

export function getPool() {
  if (!isDbConfigured()) {
    throw new Error(
      "Database environment variables (DB_HOST, DB_USER, DB_NAME) are not configured in .env.local"
    );
  }
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return pool;
}

export async function ensureSchema() {
  if (!isDbConfigured()) return false;
  if (schemaReadyPromise) return schemaReadyPromise;

  schemaReadyPromise = (async () => {
    const db = getPool();

    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        phone VARCHAR(60) DEFAULT '',
        role VARCHAR(32) NOT NULL DEFAULT 'student',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS courses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        slug VARCHAR(160) NOT NULL UNIQUE,
        title VARCHAR(190) NOT NULL,
        category VARCHAR(120) NOT NULL DEFAULT 'Software Engineering',
        price VARCHAR(80) NOT NULL DEFAULT 'PKR 35,000',
        duration VARCHAR(80) NOT NULL DEFAULT '3 Months',
        level VARCHAR(80) NOT NULL DEFAULT 'Beginner to Pro',
        image_url TEXT,
        description TEXT,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS services (
        id INT AUTO_INCREMENT PRIMARY KEY,
        slug VARCHAR(160) NOT NULL UNIQUE,
        title VARCHAR(190) NOT NULL,
        tagline VARCHAR(255) DEFAULT '',
        description TEXT,
        deliverables_json TEXT,
        accent_color VARCHAR(32) DEFAULT '#5f8bff',
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS enrollments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_name VARCHAR(150) NOT NULL,
        user_email VARCHAR(190) NOT NULL,
        student_phone VARCHAR(60) DEFAULT '',
        course_title VARCHAR(190) NOT NULL,
        batch_type VARCHAR(120) NOT NULL DEFAULT 'Morning Batch (On-Campus)',
        campus_mode VARCHAR(120) NOT NULL DEFAULT 'Chandni Chowk, Rawalpindi',
        status VARCHAR(40) NOT NULL DEFAULT 'Pending',
        fee_status VARCHAR(40) NOT NULL DEFAULT 'Unpaid',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS contact_leads (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        email VARCHAR(190) NOT NULL,
        services_json TEXT,
        message TEXT NOT NULL,
        source VARCHAR(80) DEFAULT 'website',
        status VARCHAR(40) NOT NULL DEFAULT 'New',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS career_applications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        email VARCHAR(190) NOT NULL,
        phone VARCHAR(60) DEFAULT '',
        role_applied VARCHAR(150) NOT NULL,
        portfolio_url VARCHAR(255) DEFAULT '',
        experience VARCHAR(80) DEFAULT '',
        cover_note TEXT,
        status VARCHAR(40) NOT NULL DEFAULT 'New',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Seed default users if empty
    const [userRows] = await db.query("SELECT COUNT(*) AS cnt FROM users");
    if (userRows[0].cnt === 0) {
      const adminHash = await bcrypt.hash("admin123", 10);
      const studentHash = await bcrypt.hash("student123", 10);
      await db.query(
        "INSERT INTO users (name, email, password_hash, phone, role) VALUES (?, ?, ?, ?, ?), (?, ?, ?, ?, ?)",
        [
          "Studio Admin",
          "admin@programmerslab.studio",
          adminHash,
          "+92 300 0000001",
          "admin",
          "Bilal Ahmed",
          "student@programmerslab.studio",
          studentHash,
          "+92 300 1234567",
          "student",
        ]
      );
    }

    // Seed default courses from COURSE_TRACKS if empty
    const [courseRows] = await db.query("SELECT COUNT(*) AS cnt FROM courses");
    if (courseRows[0].cnt === 0) {
      const defaultImages = [
        "/images/portfolio/web-saas-showcase.jpg",
        "/images/portfolio/mobile-showcase.jpg",
        "/images/portfolio/ai-automation-showcase.jpg",
        "/images/portfolio/growth-ecom-showcase.jpg",
      ];
      let idx = 0;
      for (const track of COURSE_TRACKS) {
        const sub = track.subCourses?.[0];
        const title = sub ? sub.name : track.title;
        const slug = track.slug || `course-${idx + 1}`;
        const img = defaultImages[idx % defaultImages.length];
        await db.query(
          "INSERT IGNORE INTO courses (slug, title, category, price, duration, level, image_url, description, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)",
          [
            slug,
            title,
            track.title,
            sub?.fee || "PKR 35,000",
            sub?.duration || "3 Months",
            sub?.level || "Beginner to Pro",
            img,
            track.description || sub?.outcome || "Hands-on mentor-led training at Programmers Lab.",
          ]
        );
        idx++;
      }
    }

    // Seed default services from SERVICES if empty
    const [serviceRows] = await db.query("SELECT COUNT(*) AS cnt FROM services");
    if (serviceRows[0].cnt === 0) {
      for (const svc of SERVICES) {
        await db.query(
          "INSERT IGNORE INTO services (slug, title, tagline, description, deliverables_json, accent_color, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)",
          [
            svc.slug || svc.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            svc.title,
            svc.tagline || "",
            svc.description || "",
            JSON.stringify(svc.deliverables || []),
            svc.accent || "#5f8bff",
          ]
        );
      }
    }

    // Portfolio categories table
    await db.query(`
      CREATE TABLE IF NOT EXISTS portfolio_categories (
        id           INT AUTO_INCREMENT PRIMARY KEY,
        name         VARCHAR(190) NOT NULL,
        slug         VARCHAR(160) NOT NULL UNIQUE,
        accent_color VARCHAR(32)  NOT NULL DEFAULT '#5f8bff',
        sort_order   INT          NOT NULL DEFAULT 0,
        is_active    TINYINT(1)   NOT NULL DEFAULT 1,
        created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Portfolio items table
    await db.query(`
      CREATE TABLE IF NOT EXISTS portfolio (
        id           INT AUTO_INCREMENT PRIMARY KEY,
        category_id  INT          NOT NULL DEFAULT 1,
        title        VARCHAR(255) NOT NULL,
        slug         VARCHAR(160) NOT NULL UNIQUE,
        client       VARCHAR(190) DEFAULT '',
        description  TEXT,
        image_url    TEXT,
        tags_json    TEXT,
        metric       VARCHAR(120) DEFAULT '',
        sub_metric   VARCHAR(255) DEFAULT '',
        accent_color VARCHAR(32)  NOT NULL DEFAULT '#5f8bff',
        is_featured  TINYINT(1)   NOT NULL DEFAULT 0,
        is_active    TINYINT(1)   NOT NULL DEFAULT 1,
        sort_order   INT          NOT NULL DEFAULT 0,
        created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Seed portfolio categories from PORTFOLIO_CATEGORIES if empty
    const [portCatRows] = await db.query("SELECT COUNT(*) AS cnt FROM portfolio_categories");
    if (portCatRows[0].cnt === 0) {
      let sortIdx = 1;
      for (const cat of PORTFOLIO_CATEGORIES) {
        if (cat.id === "All") continue;
        const slug = cat.id.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        await db.query(
          "INSERT IGNORE INTO portfolio_categories (name, slug, accent_color, sort_order, is_active) VALUES (?, ?, ?, ?, 1)",
          [cat.label, slug, cat.accent || "#5f8bff", sortIdx]
        );
        sortIdx++;
      }
    }

    // Seed portfolio items from CASE_STUDIES if empty
    const [portRows] = await db.query("SELECT COUNT(*) AS cnt FROM portfolio");
    if (portRows[0].cnt === 0) {
      // Build a category slug → id map
      const catMap = {};
      const [cats] = await db.query("SELECT id, slug FROM portfolio_categories");
      for (const c of cats) {
        catMap[c.slug] = c.id;
      }
      // Map CASE_STUDIES category labels to slugs
      const categorySlugMap = {
        "Mobile Apps": "mobile-apps",
        "Web Solutions": "web-saas",
        "AI Systems": "ai-automation",
        "Meta Ads": "meta-ads-growth",
        "E-Commerce": "ecommerce",
        "FinTech & Enterprise": "fintech-enterprise",
        "Web & SaaS": "web-saas",
      };
      let sortOrder = 1;
      for (const item of CASE_STUDIES) {
        const catSlug = categorySlugMap[item.category] || "web-saas";
        const categoryId = catMap[catSlug] || 1;
        await db.query(
          "INSERT IGNORE INTO portfolio (category_id, title, slug, client, description, image_url, tags_json, metric, sub_metric, accent_color, is_featured, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)",
          [
            categoryId,
            item.title,
            item.id,
            item.client || "",
            item.summary || "",
            "/images/portfolio/web-saas-showcase.jpg",
            JSON.stringify(item.tags || []),
            item.metric || "",
            item.subMetric || "",
            item.accent || "#5f8bff",
            item.metric ? 1 : 0,
            sortOrder,
          ]
        );
        sortOrder++;
      }
    }

    // Seed sample enrollment if empty
    const [enrRows] = await db.query("SELECT COUNT(*) AS cnt FROM enrollments");
    if (enrRows[0].cnt === 0) {
      await db.query(
        "INSERT INTO enrollments (student_name, user_email, student_phone, course_title, batch_type, campus_mode, status, fee_status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          "Bilal Ahmed",
          "student@programmerslab.studio",
          "+92 300 1234567",
          "Full Stack Web Development",
          "Morning Batch (On-Campus)",
          "Chandni Chowk, Rawalpindi",
          "Active",
          "Paid",
          "Week 3 — React & Next.js module",
        ]
      );
    }

    return true;
  })().catch((err) => {
    schemaReadyPromise = null;
    throw err;
  });

  return schemaReadyPromise;
}

export async function query(sql, params = []) {
  await ensureSchema();
  const db = getPool();
  const [rows] = await db.query(sql, params);
  return rows;
}

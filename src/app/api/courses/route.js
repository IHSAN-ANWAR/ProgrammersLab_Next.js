import { NextResponse } from "next/server";
import { isDbConfigured, query } from "@/lib/db";

export const dynamic = "force-static";

export async function GET() {
  try {
    if (!isDbConfigured()) {
      return NextResponse.json(
        { ok: false, error: "Database not configured.", courses: [] },
        { status: 503 }
      );
    }

    const rows = await query(
      `SELECT id, name, category, sort_order, is_active,
        IFNULL(price, 0) AS price,
        IFNULL(original_price, 0) AS original_price,
        IFNULL(installment_price, 0) AS installment_price,
        IFNULL(duration, '') AS duration,
        IFNULL(image_url, '') AS image_url,
        IFNULL(description, '') AS description,
        IFNULL(slug, '') AS slug,
        IFNULL(level, 'Beginner to Pro') AS level,
        IFNULL(learning_outcomes, '') AS learning_outcomes,
        IFNULL(syllabus_json, '') AS syllabus_json,
        IFNULL(tech_stack, '') AS tech_stack
      FROM courses
      WHERE is_active = 1
      ORDER BY category ASC, sort_order ASC, name ASC`
    );

    return NextResponse.json({ ok: true, source: "mysql", courses: rows });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to load courses.", courses: [] },
      { status: 500 }
    );
  }
}

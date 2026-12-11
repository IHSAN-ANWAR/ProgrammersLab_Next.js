"use client";

import { useEffect, useState } from "react";

export default function CourseDetailImage({ initialSrc, courseName, courseSlug }) {
  const [src, setSrc] = useState(initialSrc || "");
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const isNextDev =
          typeof window !== "undefined" &&
          (window.location.port === "3000" || window.location.port === "3001");
        const url = isNextDev
          ? `http://${window.location.hostname}/my-app/api/get_courses.php`
          : "/api/get_courses.php";
        const r = await fetch(url);
        const data = await r.json();
        if (!active || !data?.ok || !Array.isArray(data.courses)) return;

        const match = data.courses.find(
          (c) =>
            c.slug === courseSlug ||
            String(c.name || "").toLowerCase() === String(courseName || "").toLowerCase()
        );
        if (match?.image_url) {
          setSrc(match.image_url);
          setBroken(false);
        }
      } catch {
        // Keep initialSrc
      }
    })();
    return () => {
      active = false;
    };
  }, [courseName, courseSlug]);

  if (!src || broken) return null;

  return (
    <div className="rounded-2xl overflow-hidden border border-white/10 bg-black h-[260px] sm:h-[320px] lg:h-[360px] w-full">
      <img
        src={src}
        alt={courseName}
        onError={() => setBroken(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

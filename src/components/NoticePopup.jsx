"use client";

import { useEffect, useState } from "react";

// PHP backend URL - works for both local and production
const getBaseUrl = () => {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return '';
};

export default function NoticePopup() {
  const [notice, setNotice] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    loadNotice();
  }, []);

  const loadNotice = async () => {
    try {
      // Use PHP backend directly instead of Next.js API
      const res = await fetch(`${getBaseUrl()}/admin/get_notice.php`);
      const data = await res.json();
      
      if (data.ok && data.notice) {
        const dismissedNotices = JSON.parse(localStorage.getItem("dismissedNotices") || "[]");
        if (!dismissedNotices.includes(data.notice.id)) {
          setNotice(data.notice);
          setTimeout(() => setIsVisible(true), 1000);
        }
      }
    } catch (err) {
      // Failed to load notice - silent fail
    }
  };

  const closeNotice = () => {
    setIsVisible(false);
    if (notice) {
      const dismissedNotices = JSON.parse(localStorage.getItem("dismissedNotices") || "[]");
      dismissedNotices.push(notice.id);
      localStorage.setItem("dismissedNotices", JSON.stringify(dismissedNotices));
    }
  };

  if (!notice || !isVisible) return null;

  const imageUrl = notice.image 
    ? `${getBaseUrl()}/uploads/${notice.image}`
    : null;

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
        onClick={closeNotice}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className={`relative w-full max-w-md transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all duration-300 ${
            isVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
          }`}
        >
          <button
            onClick={closeNotice}
            className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm transition hover:bg-white hover:text-slate-900"
          >
            <i className="fas fa-times"></i>
          </button>

          {imageUrl && (
            <div className="relative h-48 w-full overflow-hidden">
              <img src={imageUrl} alt={notice.title} className="h-full w-full object-cover" />
            </div>
          )}

          <div className="p-6">
            {notice.badge && (
              <span
                className="mb-3 inline-block rounded-full px-3 py-1 text-xs font-bold"
                style={{ backgroundColor: `${notice.badge_color}22`, color: notice.badge_color }}
              >
                {notice.badge}
              </span>
            )}
            <h3 className="mb-3 text-xl font-bold text-slate-900">{notice.title}</h3>
            <p className="mb-5 text-sm leading-relaxed text-slate-600">{notice.message}</p>
            {notice.btn_text && notice.btn_url && (
              <a
                href={notice.btn_url}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-bold text-white transition hover:opacity-90"
                style={{ backgroundColor: notice.badge_color || "#2563eb" }}
              >
                <span>{notice.btn_text}</span>
                <i className="fas fa-arrow-right text-xs"></i>
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

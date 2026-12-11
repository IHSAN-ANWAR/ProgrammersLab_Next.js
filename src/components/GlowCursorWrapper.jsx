"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import GlowCursor from "@/components/GlowCursor";

function GlowCursorContent() {
  const pathname = usePathname();
  
  // Hide glow cursor on admin and auth routes
  const hideGlow = pathname?.startsWith("/admin") || pathname?.startsWith("/auth");
  
  if (hideGlow) {
    return null;
  }
  
  return (
    <GlowCursor
      color="#5f8bff"
      intensity={0.22}
      trailWidth={1.85}
      linger={0.85}
      glow={0.65}
      maxDevicePixelRatio={1}
      clickBurst={false}
      theme="dark"
      style={{ position: "fixed", inset: 0, zIndex: 9999, pointerEvents: "none" }}
    />
  );
}

export default function GlowCursorWrapper() {
  return (
    <Suspense fallback={null}>
      <GlowCursorContent />
    </Suspense>
  );
}

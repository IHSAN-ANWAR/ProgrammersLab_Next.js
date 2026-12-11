"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import Navbar from "@/components/Navbar";

function NavbarContent() {
  const pathname = usePathname();
  
  // Hide navbar on admin and auth routes
  const hideNavbar = pathname?.startsWith("/admin") || pathname?.startsWith("/auth");
  
  if (hideNavbar) {
    return null;
  }
  
  return <Navbar />;
}

export default function NavbarWrapper() {
  return (
    <Suspense fallback={null}>
      <NavbarContent />
    </Suspense>
  );
}

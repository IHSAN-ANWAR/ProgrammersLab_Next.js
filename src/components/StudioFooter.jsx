import Link from "next/link";

export default function StudioFooter() {
  return (
    <footer className="relative bg-black border-t border-white/10 pt-16 pb-10 overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="flex flex-col md:flex-row justify-between gap-10 pb-14 border-b border-white/10">
          <div className="max-w-sm">
            <div className="text-xl font-black tracking-tight text-white mb-3">
              PROGRAMMERS LAB
            </div>
            <p className="text-sm text-white/55 leading-relaxed">
              Full-cycle software house building Mobile Apps, Web Solutions,
              Autonomous AI Systems, Digital Marketing, and High-ROAS Meta Ads funnels.
            </p>
          </div>

          <div className="flex flex-wrap gap-12 text-sm">
            <div className="space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-widest text-white/40">
                Services
              </div>
              <Link href="/services#mobile-apps" className="block text-white/70 hover:text-white">
                Mobile App Services
              </Link>
              <Link href="/services#web-solutions" className="block text-white/70 hover:text-white">
                Web Solutions
              </Link>
              <Link href="/services#ai-automation" className="block text-white/70 hover:text-white">
                AI &amp; Automation
              </Link>
              <Link href="/services#digital-marketing" className="block text-white/70 hover:text-white">
                Digital Marketing
              </Link>
              <Link href="/services#meta-ads" className="block text-white/70 hover:text-white">
                Meta Ads
              </Link>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-widest text-white/40">
                Courses
              </div>
              <Link href="/courses" className="block text-white/70 hover:text-white">
                All Courses
              </Link>
              <Link href="/courses/web-development" className="block text-white/70 hover:text-white">
                Web Development
              </Link>
              <Link href="/courses/mobile-app" className="block text-white/70 hover:text-white">
                Mobile App Dev
              </Link>
              <Link href="/courses/digital-marketing" className="block text-white/70 hover:text-white">
                Digital Marketing
              </Link>
              <Link href="/courses/freelancing" className="block text-white/70 hover:text-white">
                Freelancing
              </Link>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-widest text-white/40">
                Company
              </div>
              <Link href="/" className="block text-white/70 hover:text-white">
                Home
              </Link>
              <Link href="/services" className="block text-white/70 hover:text-white">
                All Services
              </Link>
              <Link href="/career" className="block text-white/70 hover:text-white">
                Careers &amp; Internships
              </Link>
              <Link href="/contact" className="block text-white/70 hover:text-white">
                Contact Studio
              </Link>
            </div>
          </div>
        </div>

        {/* Oversized Wordmark */}
        <div
          aria-hidden="true"
          className="py-6 text-center font-black uppercase tracking-tighter text-white/[0.045] select-none leading-none"
          style={{ fontSize: "clamp(2.8rem, 11vw, 10rem)" }}
        >
          PROGRAMMERS LAB
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
          <span>© 2026 Programmers Lab. All rights reserved.</span>
          <span>Mobile Apps · Web Solutions · AI · Digital Marketing · Meta Ads</span>
        </div>
      </div>
    </footer>
  );
}

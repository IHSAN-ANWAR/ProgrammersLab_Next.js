"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CourseDetailPage({ params }) {
  const router = useRouter();
  const [course, setCourse] = useState(null);
  const [relatedCourses, setRelatedCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("about");

  useEffect(() => {
    loadCourse();
  }, [params.slug]);

  const loadCourse = async () => {
    try {
      const res = await fetch(`/api/courses/${params.slug}`);
      const data = await res.json();
      
      if (data.ok && data.course) {
        setCourse(data.course);
        setRelatedCourses(data.relatedCourses || []);
      } else {
        router.push("/courses");
      }
    } catch (err) {
      router.push("/courses");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050507]">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-white/20 border-t-blue-500 mb-4"></div>
          <p className="text-white/60">Loading course...</p>
        </div>
      </div>
    );
  }

  if (!course) return null;

  const syllabus = course.syllabus_json ? JSON.parse(course.syllabus_json) : [];
  const outcomes = course.learning_outcomes ? course.learning_outcomes.split('\n').filter(Boolean) : [];
  const techStack = course.tech_stack ? course.tech_stack.split(',').map(t => t.trim()) : [];
  
  const getImageUrl = () => {
    if (!course.image_url) return '/images/portfolio/web-saas-showcase.jpg';
    if (course.image_url.startsWith('http')) return course.image_url;
    return `http://localhost/my-app/uploads/${course.image_url}`;
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white">
      {/* Breadcrumb */}
      <div className="border-b border-white/5 bg-[#0a0a0f]">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-2 text-sm">
            <Link href="/" className="text-white/50 hover:text-white transition">Home</Link>
            <i className="fas fa-chevron-right text-xs text-white/30"></i>
            <Link href="/courses" className="text-white/50 hover:text-white transition">Courses</Link>
            <i className="fas fa-chevron-right text-xs text-white/30"></i>
            <span className="text-white font-medium">{course.name}</span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative bg-[#0a0a0f] border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-purple-600/5 to-transparent"></div>
        
        <div className="container mx-auto px-6 py-16 md:py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center relative">
            {/* Left: Course Info */}
            <div className="space-y-6">
              <div className="inline-block">
                <span className="inline-flex items-center gap-2 rounded-full bg-blue-600/10 border border-blue-500/20 px-4 py-2 text-sm font-semibold text-blue-400">
                  <i className="fas fa-layer-group"></i>
                  {course.category}
                </span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-tight">
                {course.name}
              </h1>
              
              <p className="text-lg md:text-xl text-white/70 leading-relaxed">
                {course.description || `Master ${course.name} from basics to advanced level in just ${course.duration || '2-3 months'}.`}
              </p>

              {/* Quick Stats */}
              <div className="flex flex-wrap gap-6 py-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600/10 border border-blue-500/20">
                    <i className="fas fa-clock text-blue-400"></i>
                  </div>
                  <div>
                    <div className="text-xs text-white/50 uppercase tracking-wider">Duration</div>
                    <div className="font-bold">{course.duration || '2-3 Months'}</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600/10 border border-emerald-500/20">
                    <i className="fas fa-rupee-sign text-emerald-400"></i>
                  </div>
                  <div>
                    <div className="text-xs text-white/50 uppercase tracking-wider">Course Fee</div>
                    <div className="font-bold">Rs. {course.price?.toLocaleString()}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-600/10 border border-purple-500/20">
                    <i className="fas fa-project-diagram text-purple-400"></i>
                  </div>
                  <div>
                    <div className="text-xs text-white/50 uppercase tracking-wider">Projects</div>
                    <div className="font-bold">15+ Projects</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-600/10 border border-amber-500/20">
                    <i className="fas fa-certificate text-amber-400"></i>
                  </div>
                  <div>
                    <div className="text-xs text-white/50 uppercase tracking-wider">Certificate</div>
                    <div className="font-bold">Included</div>
                  </div>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-wrap gap-4 pt-4">
                <Link
                  href="/enroll"
                  className="inline-flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-700 px-8 py-4 font-bold uppercase tracking-wider text-sm transition-all shadow-lg shadow-blue-600/25"
                >
                  <span>Enroll Now</span>
                  <i className="fas fa-arrow-right"></i>
                </Link>
                <button
                  onClick={() => setActiveTab("syllabus")}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 px-8 py-4 font-bold uppercase tracking-wider text-sm transition-all"
                >
                  <i className="fas fa-book-open"></i>
                  <span>View Curriculum</span>
                </button>
              </div>

              <div className="flex items-center gap-3 pt-4">
                <div className="flex -space-x-2">
                  <div className="h-8 w-8 rounded-full border-2 border-[#0a0a0f] bg-gradient-to-br from-blue-500 to-purple-500"></div>
                  <div className="h-8 w-8 rounded-full border-2 border-[#0a0a0f] bg-gradient-to-br from-emerald-500 to-teal-500"></div>
                  <div className="h-8 w-8 rounded-full border-2 border-[#0a0a0f] bg-gradient-to-br from-amber-500 to-orange-500"></div>
                </div>
                <div className="text-sm">
                  <span className="text-white/50">Instructors: </span>
                  <span className="font-semibold text-white">{course.instructor_name || 'Programmers Lab Team'}</span>
                </div>
              </div>
            </div>

            {/* Right: Course Image */}
            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                <div className="aspect-[4/3] bg-gradient-to-br from-blue-600/20 to-purple-600/20">
                  <img 
                    src={getImageUrl()} 
                    alt={course.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = '/images/portfolio/web-saas-showcase.jpg';
                    }}
                  />
                </div>
                
                <div className="absolute top-6 right-6">
                  <div className="rounded-full bg-emerald-500 px-4 py-2 font-bold text-sm text-black shadow-lg">
                    <i className="fas fa-check-circle mr-2"></i>
                    Active Course
                  </div>
                </div>
              </div>

              {/* Stats Card */}
              <div className="absolute -bottom-6 left-6 right-6 rounded-2xl border border-white/10 bg-[#0a0a0f]/95 backdrop-blur-xl p-6 shadow-2xl">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 rounded-xl bg-blue-600/10 border border-blue-500/20">
                    <div className="text-2xl md:text-3xl font-black text-blue-400">{course.duration || '2-3 Mo'}</div>
                    <div className="text-xs text-white/60 uppercase tracking-wider mt-1">Duration</div>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-emerald-600/10 border border-emerald-500/20">
                    <div className="text-2xl md:text-3xl font-black text-emerald-400">{course.schedule || 'Mon-Thu'}</div>
                    <div className="text-xs text-white/60 uppercase tracking-wider mt-1">Schedule</div>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-purple-600/10 border border-purple-500/20">
                    <div className="text-2xl md:text-3xl font-black text-purple-400">Rs. {(course.price || 0).toLocaleString().split(',')[0]}K</div>
                    <div className="text-xs text-white/60 uppercase tracking-wider mt-1">One-Time</div>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-amber-600/10 border border-amber-500/20">
                    <div className="text-2xl md:text-3xl font-black text-amber-400">Rs. {(course.installment_price || 0).toLocaleString().split(',')[0]}K</div>
                    <div className="text-xs text-white/60 uppercase tracking-wider mt-1">Installment</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Enrollment Banner */}
          <div className="mt-16 relative rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-600/10 to-purple-600/10 p-6 text-center backdrop-blur-sm">
            <div className="flex items-center justify-center gap-3">
              <i className="fas fa-users text-2xl text-blue-400"></i>
              <span className="text-lg font-bold">
                <span className="text-blue-400">{course.total_students || 500}+</span> Students Already Enrolled
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="sticky top-0 z-30 border-b border-white/5 bg-[#0a0a0f]/95 backdrop-blur-xl">
        <div className="container mx-auto px-6">
          <div className="flex gap-1 overflow-x-auto scrollbar-hide">
            {[
              { id: "about", label: "About", icon: "fa-info-circle" },
              { id: "outcomes", label: "Learning Outcomes", icon: "fa-graduation-cap" },
              { id: "techstack", label: "Tech Stack", icon: "fa-code" },
              { id: "syllabus", label: "Full Syllabus", icon: "fa-book-open" },
              { id: "fees", label: "Fees", icon: "fa-rupee-sign" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 whitespace-nowrap px-6 py-4 font-semibold text-sm uppercase tracking-wider transition-all border-b-2 ${
                  activeTab === tab.id
                    ? "border-blue-500 text-white bg-blue-600/5"
                    : "border-transparent text-white/50 hover:text-white hover:bg-white/5"
                }`}
              >
                <i className={`fas ${tab.icon}`}></i>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 py-16">
        {activeTab === "about" && (
          <div className="mx-auto max-w-4xl space-y-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-black uppercase mb-4">About This Course</h2>
              <p className="text-white/60 text-lg">Complete course overview</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/40 p-10">
              <p className="text-lg leading-relaxed text-white/80">
                {course.description || `The ${course.name} course at Programmers Lab is a comprehensive ${course.duration || '2-3 month'} program.`}
              </p>
            </div>
          </div>
        )}

        {activeTab === "outcomes" && (
          <div className="mx-auto max-w-5xl space-y-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-black uppercase mb-4">Learning Outcomes</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {outcomes.length > 0 ? outcomes.map((outcome, i) => (
                <div key={i} className="rounded-2xl border border-white/10 bg-black/40 p-6">
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/10 border border-blue-500/20">
                      <i className="fas fa-check-circle text-xl text-blue-400"></i>
                    </div>
                    <p className="font-semibold text-lg">{outcome}</p>
                  </div>
                </div>
              )) : (
                <div className="col-span-2 text-center text-white/60">No outcomes defined</div>
              )}
            </div>
          </div>
        )}

        {activeTab === "techstack" && (
          <div className="mx-auto max-w-4xl space-y-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-black uppercase mb-4">Tech Stack</h2>
            </div>
            <div className="flex flex-wrap gap-4">
              {techStack.length > 0 ? techStack.map((tech, i) => (
                <div key={i} className="rounded-xl border border-white/10 bg-black/40 px-6 py-4">
                  <span className="font-semibold text-lg">{tech}</span>
                </div>
              )) : (
                <div className="text-white/60">No tech stack defined</div>
              )}
            </div>
          </div>
        )}

        {activeTab === "syllabus" && (
          <div className="mx-auto max-w-4xl space-y-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-black uppercase mb-4">Full Syllabus</h2>
            </div>
            <div className="space-y-4">
              {syllabus.length > 0 ? syllabus.map((module, i) => (
                <details key={i} className="group rounded-2xl border border-white/10 bg-black/40 overflow-hidden">
                  <summary className="cursor-pointer p-6 font-bold text-lg hover:bg-white/5 flex items-center justify-between">
                    <span>
                      <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400 mr-4 text-sm">
                        {i + 1}
                      </span>
                      {module.title}
                    </span>
                    <i className="fas fa-chevron-down group-open:rotate-180 transition-transform"></i>
                  </summary>
                  <div className="border-t border-white/10 p-6 bg-white/5">
                    <ul className="space-y-3">
                      {module.topics.map((topic, j) => (
                        <li key={j} className="flex items-start gap-3">
                          <i className="fas fa-check-circle mt-1 text-blue-400"></i>
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              )) : (
                <div className="text-center text-white/60">Syllabus will be provided upon enrollment</div>
              )}
            </div>
          </div>
        )}

        {activeTab === "fees" && (
          <div className="mx-auto max-w-5xl space-y-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-black uppercase mb-4">Course Fees</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="relative rounded-3xl border border-white/10 bg-black/40 p-10">
                <div className="absolute -top-3 left-6">
                  <span className="inline-block rounded-full bg-emerald-500 px-4 py-1 text-xs font-bold uppercase text-black">
                    Best Value
                  </span>
                </div>
                <h3 className="text-xl font-bold uppercase mb-2">One-Time Payment</h3>
                <div className="text-5xl font-black text-blue-400 mb-6">{course.price?.toLocaleString()}</div>
                <Link href="/enroll" className="block w-full rounded-full bg-blue-600 hover:bg-blue-700 py-4 text-center font-bold uppercase">
                  Enroll Now
                </Link>
              </div>
              <div className="rounded-3xl border border-white/10 bg-black/40 p-10">
                <h3 className="text-xl font-bold uppercase mb-2">Installment Plan</h3>
                <div className="text-5xl font-black text-purple-400 mb-6">{course.installment_price?.toLocaleString()}</div>
                <Link href="/enroll" className="block w-full rounded-full border border-white/20 bg-white/5 hover:bg-white/10 py-4 text-center font-bold uppercase">
                  Enroll Now
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CTA */}
      <section className="border-y border-white/5 bg-gradient-to-r from-blue-600/10 to-purple-600/10 py-20">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-black uppercase mb-4">Ready to Start Learning?</h2>
          <p className="text-xl text-white/70 mb-8">
            Join <span className="text-blue-400 font-bold">{course.total_students || 500}+</span> students
          </p>
          <Link href="/enroll" className="inline-flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-700 px-8 py-4 font-bold uppercase">
            Enroll Now
            <i className="fas fa-arrow-right"></i>
          </Link>
        </div>
      </section>

      {/* Related */}
      {relatedCourses.length > 0 && (
        <section className="container mx-auto px-6 py-20">
          <h2 className="text-4xl font-black uppercase mb-12">Related Courses</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {relatedCourses.slice(0, 3).map((related) => (
              <Link
                key={related.id}
                href={`/courses/${related.slug || related.name.toLowerCase().replace(/\s+/g, '-')}`}
                className="group rounded-2xl border border-white/10 bg-black/40 p-6 hover:border-blue-500/50"
              >
                <h3 className="text-xl font-bold mb-3 group-hover:text-blue-400">{related.name}</h3>
                <p className="text-sm text-white/60 mb-4 line-clamp-2">
                  {related.description || `Learn ${related.name}`}
                </p>
                <div className="flex items-center gap-2 text-blue-400 font-semibold">
                  View Course
                  <i className="fas fa-arrow-right"></i>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

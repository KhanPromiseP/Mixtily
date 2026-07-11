import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import {
  ArrowRight,
  Zap,
  Target,
  Brain,
  TrendingUp,
  Users,
  CheckCircle2,
  Leaf,
  Sparkles,
  Shield,
  Globe,
  Bookmark,
  BarChart3,
  ChevronRight,
} from "lucide-react";
import PublicLayout from "@/components/PublicLayout";
import { useState } from "react";

// Map category to display properties
const categoryConfig: Record<string, { label: string; bg: string; text: string }> = {
  job: { label: "Job", bg: "bg-blue-100", text: "text-blue-800" },
  internship: { label: "Internship", bg: "bg-amber-100", text: "text-amber-800" },
  scholarship: { label: "Scholarship", bg: "bg-emerald-100", text: "text-emerald-800" },
  grant: { label: "Grant", bg: "bg-purple-100", text: "text-purple-800" },
};

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [yearly, setYearly] = useState(false);

  const featuredQuery = trpc.opportunities.list.useQuery({
    limit: 3,
  });

  const opportunities = featuredQuery.data || [];

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-green-50 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-700">
                Mixtily Engine v2.0 — Live
              </div>
              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl" style={{ fontFamily: "Geist, sans-serif" }}>
                Your AI Career Agent for{" "}
                <span className="text-emerald-600">
                  Scholarships, Jobs, Grants & Internships
                </span>
              </h1>
              <p className="mt-6 text-lg text-gray-600 lg:text-xl" style={{ fontFamily: "Inter, sans-serif" }}>
                Never miss another opportunity. Discover opportunities tailored to
                your profile and apply with confidence using AI.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  onClick={() => navigate("/signup")}
                  className="bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  Get Started Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate("/opportunities")}
                  className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                >
                  Explore Opportunities
                </Button>
              </div>
              <div className="mt-8 flex items-center gap-6 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>50 matches free</span>
                </div>
              </div>
            </div>

            {/* Right Column: Circular Match Score Widget */}
            <div className="relative hidden lg:block">
              <div className="relative mx-auto max-w-lg flex items-center justify-center min-h-[400px]">
                {/* Background blurs */}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-emerald-200/50 to-green-100/50 blur-2xl" />
                
                {/* Central Match Score Widget */}
                <div className="relative z-20 bg-white/90 backdrop-blur-md border border-emerald-100/40 rounded-full shadow-xl flex flex-col items-center justify-center w-56 h-56">
                  <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="2" className="text-emerald-100" />
                    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="282.7" strokeDashoffset="16.9" className="text-emerald-600 drop-shadow-[0_0_8px_rgba(5,150,105,0.4)]" />
                  </svg>
                  <div className="text-center">
                    <div className="text-5xl font-bold text-gray-900 leading-none" style={{ fontFamily: "Geist, sans-serif" }}>94%</div>
                    <div className="text-xs font-medium text-gray-500 uppercase tracking-widest mt-1">Match Score</div>
                  </div>
                </div>

                {/* Floating Chips */}
                <div className="absolute -top-2 right-4 z-30 animate-pulse" style={{ animationDuration: "3s" }}>
                  <div className="bg-white/90 backdrop-blur px-4 py-2 rounded-full flex items-center gap-2 shadow-md border border-emerald-200/50">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs font-medium text-gray-700">Profile Complete</span>
                  </div>
                </div>
                <div className="absolute top-1/2 -left-8 -translate-y-1/2 z-30 animate-pulse" style={{ animationDuration: "3.5s", animationDelay: "1s" }}>
                  <div className="bg-white/90 backdrop-blur px-4 py-2 rounded-full flex items-center gap-2 shadow-md border border-emerald-200/50">
                    <Brain className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs font-medium text-gray-700">AI Optimized</span>
                  </div>
                </div>
                <div className="absolute -bottom-4 right-8 z-30 animate-pulse" style={{ animationDuration: "4s", animationDelay: "0.5s" }}>
                  <div className="bg-white/90 backdrop-blur px-4 py-2 rounded-full flex items-center gap-2 shadow-md border border-emerald-200/50">
                    <Zap className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs font-medium text-gray-700">Real-time</span>
                  </div>
                </div>

                {/* Decorative Glow */}
                <div className="absolute inset-0 bg-emerald-500/5 blur-3xl rounded-full -z-10" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-gray-200 bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl" style={{ fontFamily: "Geist, sans-serif" }}>
              How Mixtily Works
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600" style={{ fontFamily: "Inter, sans-serif" }}>
              Three simple steps to unlock your next career opportunity.
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                step: "1",
                icon: Users,
                title: "Create Profile",
                description:
                  "Input your skills, background, and goals. Our system builds a comprehensive career graph to understand what you truly want.",
              },
              {
                step: "2",
                icon: Zap,
                title: "AI Matching",
                description:
                  "Our engine scans thousands of sources daily to find opportunities perfectly aligned with your profile, skills, and ambitions.",
              },
              {
                step: "3",
                icon: Target,
                title: "Apply with Confidence",
                description:
                  "Use our AI assistant to tailor your resume and cover letters for each specific opportunity, dramatically increasing your chances.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.step}
                  className="border-0 shadow-md transition-shadow hover:shadow-lg"
                >
                  <CardContent className="flex flex-col items-center pt-8 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      <Icon className="h-7 w-7" />
                    </div>
                    <div className="mt-6">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-gray-600">{item.description}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Opportunities */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl" style={{ fontFamily: "Geist, sans-serif" }}>
                Featured Opportunities
              </h2>
              <p className="mt-2 text-gray-600" style={{ fontFamily: "Inter, sans-serif" }}>
                Samples of what our engine discovers for you every day.
              </p>
            </div>
            <Button
              variant="ghost"
              className="hidden text-emerald-700 hover:text-emerald-800 sm:flex"
              onClick={() => navigate("/opportunities")}
            >
              View all opportunities <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {opportunities.length === 0 ? (
              <div className="col-span-3 text-center py-12 text-gray-500">
                {featuredQuery.isLoading ? "Loading opportunities..." : "No opportunities available yet."}
              </div>
            ) : (
              opportunities.map((opp) => {
                const cat = categoryConfig[opp.category] || { label: opp.category, bg: "bg-gray-100", text: "text-gray-800" };
                return (
                  <Card
                    key={opp.id}
                    className="flex flex-col border-0 shadow-md transition-all hover:shadow-lg"
                  >
                    <CardContent className="flex flex-1 flex-col p-6">
                      <div className="flex items-start justify-between">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cat.bg} ${cat.text}`}
                        >
                          {cat.label}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          <Sparkles className="h-3 w-3" />
                          AI Match
                        </span>
                      </div>
                      <div className="mt-4 flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {opp.title}
                        </h3>
                        <p className="mt-2 text-sm text-gray-600">{opp.description}</p>
                      </div>
                      <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4 text-sm text-gray-500">
                        <span>{opp.organization}</span>
                        <span>{opp.remote ? "Remote" : opp.location || "On-site"}</span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
          <div className="mt-8 text-center sm:hidden">
            <Button
              variant="outline"
              className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
              onClick={() => navigate("/opportunities")}
            >
              View all opportunities <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="border-y border-gray-200 bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl" style={{ fontFamily: "Geist, sans-serif" }}>
                Unfair Advantage in Your Career
              </h2>
              <div className="mt-10 space-y-8">
                {[
                  {
                    icon: Target,
                    title: "Precision Matching",
                    desc: "Stop scrolling through irrelevant listings. See only what fits your unique profile, skills, experience, and long-term goals.",
                  },
                  {
                    icon: Brain,
                    title: "AI Application Assistant",
                    desc: "Generate tailored resumes and cover letters in seconds, referencing specific requirements from each listing to maximize your chance of success.",
                  },
                  {
                    icon: BarChart3,
                    title: "Career Growth Insights",
                    desc: "Track applications, analyze your success rate, and discover skill gaps to continuously improve your candidacy.",
                  },
                  {
                    icon: Shield,
                    title: "Verified Opportunities",
                    desc: "Every listing is verified in near real-time. We scrape university boards, government databases, corporate pages, and foundations so you never see outdated postings.",
                  },
                ].map((feature, i) => {
                  const Icon = feature.icon;
                  return (
                    <div key={i} className="flex gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                        <Icon className="h-5 w-5 text-emerald-700" />
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">
                          {feature.title}
                        </h4>
                        <p className="mt-1 text-gray-600">{feature.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="relative hidden lg:block">
              <div className="mx-auto max-w-lg">
                <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-gray-50 to-white p-2 shadow-xl overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&q=80"
                    alt="Team collaborating on career growth"
                    className="w-full h-auto rounded-xl object-cover"
                    loading="lazy"
                  />
                  <div className="p-4">
                    <div className="flex items-center gap-2 text-sm text-emerald-700 font-medium">
                      <TrendingUp className="h-4 w-4" />
                      <span>85% of users land an opportunity within 6 weeks</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-extrabold text-gray-900 sm:text-4xl" style={{ fontFamily: "Geist, sans-serif" }}>
            Loved by Ambitious Professionals
          </h2>
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                quote:
                  "Mixtily found a niche grant for my research that I never would have discovered on my own. The application assistant saved me hours.",
                name: "Sarah J.",
                role: "Postdoc Researcher",
              },
              {
                quote:
                  "The match percentage is incredibly accurate. I stopped wasting time applying to roles that were not a fit and focused on the 90%+ matches. Landed a job in 3 weeks.",
                name: "Marcus T.",
                role: "Software Engineer",
              },
              {
                quote:
                  "As a university counselor, I recommend this to all my students. It aggregates scholarships better than any university database I have used.",
                name: "Elena R.",
                role: "Academic Advisor",
              },
            ].map((t, i) => (
              <Card
                key={i}
                className="border-0 shadow-md transition-shadow hover:shadow-lg"
              >
                <CardContent className="p-6">
                  <div className="flex gap-1 text-emerald-600">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg
                        key={star}
                        className="h-4 w-4 fill-current"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <p className="mt-4 text-gray-700">"{t.quote}"</p>
                  <div className="mt-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
                      {t.name[0]}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{t.name}</div>
                      <div className="text-sm text-gray-500">{t.role}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="border-y border-gray-200 bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl" style={{ fontFamily: "Geist, sans-serif" }}>
              Simple, Transparent Pricing
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600" style={{ fontFamily: "Inter, sans-serif" }}>
              Invest in your career growth with plans designed for every stage.
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                name: "Free",
                price: "$0",
                period: "/ month",
                desc: "Basic discovery for students and early career professionals.",
                features: [
                  "Up to 50 opportunity matches/mo",
                  "Basic profile graph",
                  "Weekly digest",
                ],
                cta: "Get Started Free",
                highlighted: false,
              },
              {
                name: "Pro",
                price: "$19",
                period: "/ month",
                desc: "Full AI power for serious job seekers and grant writers.",
                features: [
                  "Unlimited matches",
                  "Advanced AI Assistant (unlimited)",
                  "Real-time alerts",
                  "Application tracking board",
                ],
                cta: "Upgrade to Pro",
                highlighted: true,
              },
              {
                name: "Teams",
                price: "$49",
                period: "/ user / month",
                desc: "For career centers and research departments.",
                features: [
                  "Everything in Pro",
                  "Admin dashboard & reporting",
                  "Centralized billing",
                  "Custom opportunity ingestion API",
                ],
                cta: "Contact Sales",
                highlighted: false,
              },
            ].map((plan) => (
              <Card
                key={plan.name}
                className={`flex flex-col border-0 shadow-md transition-all hover:shadow-lg ${
                  plan.highlighted
                    ? "ring-2 ring-emerald-600 md:scale-105"
                    : ""
                }`}
              >
                <CardContent className="flex flex-1 flex-col p-6">
                  {plan.highlighted && (
                    <div className="self-start rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                      Most Popular
                    </div>
                  )}
                  <h3 className="mt-4 text-lg font-semibold text-gray-900">
                    {plan.name}
                  </h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-gray-900">
                      {plan.price}
                    </span>
                    <span className="text-gray-500">{plan.period}</span>
                  </div>
                  <p className="mt-2 text-sm text-gray-600">{plan.desc}</p>
                  <ul className="mt-6 space-y-3 flex-1 text-sm text-gray-700">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className={`mt-8 w-full ${
                      plan.highlighted
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "border border-gray-200 bg-white text-gray-900 hover:bg-gray-50"
                    }`}
                    variant={plan.highlighted ? "default" : "outline"}
                    onClick={() =>
                      plan.name === "Teams"
                        ? navigate("/contact")
                        : navigate("/signup")
                    }
                  >
                    {plan.cta}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-extrabold text-gray-900 sm:text-4xl" style={{ fontFamily: "Geist, sans-serif" }}>
            Frequently Asked Questions
          </h2>
          <div className="mt-10 space-y-4">
            {[
              {
                q: "Where do the opportunities come from?",
                a: "Our engine aggregates data from over 10,000 sources including university boards, government databases, corporate career pages, and foundation websites. It updates in near real-time.",
              },
              {
                q: "How accurate is the AI match percentage?",
                a: "The match percentage is based on a semantic comparison between your profile graph (skills, experience, goals) and the requirements of the listing. While highly accurate, we always recommend reviewing listings manually.",
              },
              {
                q: "Can I cancel my Pro subscription at any time?",
                a: "Yes, you can cancel your subscription at any time from your account settings. You will retain Pro features until the end of your current billing cycle.",
              },
              {
                q: "Is my data secure?",
                a: "Absolutely. We use industry-standard encryption and never share your personal information with third parties. You can delete your account and data at any time.",
              },
            ].map((faq, i) => (
              <details
                key={i}
                className="group rounded-xl border border-gray-200 bg-white open:shadow-md"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between p-5 text-lg font-semibold text-gray-900">
                  {faq.q}
                  <ChevronRight className="h-5 w-5 text-gray-400 transition-transform group-open:rotate-90" />
                </summary>
                <div className="px-5 pb-5 text-gray-600">{faq.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-gradient-to-r from-emerald-600 to-green-700 py-16 lg:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl" style={{ fontFamily: "Geist, sans-serif" }}>
            Ready to Find Your Perfect Opportunity?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-emerald-100" style={{ fontFamily: "Inter, sans-serif" }}>
            Join thousands of ambitious professionals leveraging Mixtily to
            discover scholarships, jobs, grants, and internships tailored to
            their unique profile.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              size="lg"
              onClick={() => navigate("/signup")}
              className="bg-white text-emerald-700 hover:bg-emerald-50"
            >
              Get Started Free
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/opportunities")}
              className="border-white/30 bg-transparent text-white hover:bg-white/10"
            >
              Browse Opportunities
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
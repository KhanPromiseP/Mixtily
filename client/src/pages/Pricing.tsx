import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import PublicLayout from "@/components/PublicLayout";

export default function Pricing() {
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const [yearly, setYearly] = useState(false);

  const plans = [
    {
      name: "Free",
      description: "Basic discovery for students and early career professionals.",
      monthly: "$0",
      yearly: "$0",
      period: "/ month",
      features: [
        "Up to 50 opportunity matches/mo",
        "Basic profile graph",
        "Weekly digest",
        "Browse all categories",
        "Save up to 10 opportunities",
      ],
      cta: "Get Started Free",
      highlighted: false,
    },
    {
      name: "Pro",
      description: "Full AI power for serious job seekers and grant writers.",
      monthly: "$19",
      yearly: "$13",
      period: "/ month",
      features: [
        "Unlimited matches",
        "Resume optimizer (AI-powered)",
        "Cover letter crafting",
        "AI applicant assistant",
        "Real-time alerts",
        "Application tracking board",
        "Advanced AI Assistant (unlimited)",
      ],
      cta: "Upgrade to Pro",
      highlighted: true,
    },
    {
      name: "Teams",
      description: "For career centers and research departments.",
      monthly: "$49",
      yearly: "$34",
      period: "/ user / month",
      features: [
        "Everything in Pro",
        "Daily digest & reminders",
        "Analytics dashboard",
        "AI guide / career coach",
        "Admin dashboard & reporting",
        "Centralized billing",
        "Custom opportunity ingestion API",
      ],
      cta: "Contact Sales",
      highlighted: false,
    },
  ];

  return (
    <PublicLayout>
      {/* Hero */}
      <div className="bg-gradient-to-br from-emerald-50 via-white to-green-50 py-16 lg:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1
            className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl"
            style={{ fontFamily: "Geist, sans-serif" }}
          >
            Simple, Transparent Pricing
          </h1>
          <p
            className="mx-auto mt-4 max-w-2xl text-lg text-gray-600"
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            Invest in your career growth with plans designed for every stage.
          </p>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Billing toggle */}
          <div className="mb-12 flex justify-center">
            <div className="inline-flex items-center gap-3 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1.5">
              <button
                onClick={() => setYearly(false)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  !yearly ? "bg-white text-emerald-700 shadow-sm" : "text-gray-600"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setYearly(true)}
                className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  yearly ? "bg-white text-emerald-700 shadow-sm" : "text-gray-600"
                }`}
              >
                Yearly
                <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-semibold text-white">
                  -30%
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={`flex flex-col border-0 shadow-md transition-all hover:shadow-lg ${
                  plan.highlighted
                    ? "ring-2 ring-emerald-600 md:scale-105"
                    : ""
                }`}
              >
                <CardContent className="flex flex-1 flex-col p-8">
                  {plan.highlighted && (
                    <div className="self-start rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                      Most Popular
                    </div>
                  )}
                  <h3
                    className="mt-4 text-2xl font-bold text-gray-900"
                    style={{ fontFamily: "Geist, sans-serif" }}
                  >
                    {plan.name}
                  </h3>
                  <p className="mt-2 text-sm text-gray-600">{plan.description}</p>
                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="text-5xl font-bold text-gray-900">
                      {yearly ? plan.yearly : plan.monthly}
                    </span>
                    <span className="text-gray-500">{plan.period}</span>
                  </div>
                  {yearly && plan.name !== "Free" && (
                    <p className="mt-1 text-sm font-medium text-emerald-600">
                      Billed annually — save 30%
                    </p>
                  )}

                  <Button
                    onClick={() =>
                      plan.name === "Teams"
                        ? navigate("/contact")
                        : navigate(isAuthenticated ? "/dashboard" : "/signup")
                    }
                    className={`mt-8 w-full ${
                      plan.highlighted
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "border border-gray-200 bg-white text-gray-900 hover:bg-gray-50"
                    }`}
                    variant={plan.highlighted ? "default" : "outline"}
                  >
                    {plan.cta}
                  </Button>

                  <ul className="mt-8 space-y-4 flex-1">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <Check className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-600" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="border-y border-gray-200 bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2
            className="text-center text-3xl font-extrabold text-gray-900 sm:text-4xl"
            style={{ fontFamily: "Geist, sans-serif" }}
          >
            Frequently Asked Questions
          </h2>
          <div className="mt-10 space-y-4">
            {[
              {
                q: "Can I cancel my Pro subscription at any time?",
                a: "Yes, you can cancel your subscription at any time from your account settings. You will retain Pro features until the end of your current billing cycle.",
              },
              {
                q: "Is there a free trial for paid plans?",
                a: "The Free plan gives you full access to core discovery. Paid plans can be explored with a 7-day money-back guarantee.",
              },
              {
                q: "What's included in the AI applicant assistant?",
                a: "The Pro plan includes resume optimization, cover letter crafting, and an AI assistant that tailors your applications to each specific opportunity.",
              },
              {
                q: "Do you offer discounts for teams or universities?",
                a: "Yes! The Teams plan is built for career centers and research departments. Contact our sales team for volume pricing.",
              },
            ].map((faq, i) => (
              <details
                key={i}
                className="group rounded-xl border border-gray-200 bg-white open:shadow-md"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between p-5 text-lg font-semibold text-gray-900">
                  {faq.q}
                  <span className="ml-4 text-emerald-600 transition-transform group-open:rotate-180">
                    ⌄
                  </span>
                </summary>
                <div className="px-5 pb-5 text-gray-600">{faq.a}</div>
              </details>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-gradient-to-r from-emerald-600 to-green-700 py-16 lg:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2
            className="text-3xl font-extrabold text-white sm:text-4xl"
            style={{ fontFamily: "Geist, sans-serif" }}
          >
            Ready to Find Your Perfect Opportunity?
          </h2>
          <p
            className="mx-auto mt-4 max-w-2xl text-lg text-emerald-100"
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            Join thousands of ambitious professionals leveraging Mixtily to
            discover scholarships, jobs, grants, and internships tailored to
            their unique profile.
          </p>
          <div className="mt-8">
            <Button
              size="lg"
              onClick={() => navigate(isAuthenticated ? "/dashboard" : "/signup")}
              className="bg-white text-emerald-700 hover:bg-emerald-50"
            >
              Get Started Free
            </Button>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
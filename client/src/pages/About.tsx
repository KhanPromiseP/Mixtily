import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { ArrowRight, Leaf, Target, Heart, Lightbulb, Users } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";

export default function About() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  return (
    <PublicLayout>
      <section className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">About Mixtily</h1>
        <p className="text-xl text-gray-600 leading-relaxed">
          Mixtily is on a mission to democratize access to meaningful careers. We use
          artificial intelligence to match talented individuals with opportunities that truly
          fit their skills, experience, and ambitions — from jobs and internships to scholarships
          and grants.
        </p>
      </section>

      <section className="bg-white border-t border-gray-200 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-gray-900 text-center mb-12">What Drives Us</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Target, title: "Precision Matching", description: "AI that understands your unique profile and finds opportunities that fit." },
              { icon: Heart, title: "Human First", description: "Technology in service of people — we help you, not replace you." },
              { icon: Lightbulb, title: "Always Learning", description: "Our models improve with every application to give sharper recommendations." },
              { icon: Users, title: "For Everyone", description: "Open access to scholarships, internships, and roles across the globe." },
            ].map((v) => {
              const Icon = v.icon;
              return (
                <Card key={v.title} className="border-0 shadow-md">
                  <CardContent className="pt-8 text-center">
                    <Icon className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{v.title}</h3>
                    <p className="text-gray-600">{v.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Join us on the journey</h2>
        <p className="text-lg text-gray-600 mb-8">Be part of a community finding work that matters.</p>
        <Button onClick={() => navigate("/signup")} className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 text-lg">
          Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
        </Button>
      </section>
    </PublicLayout>
  );
}

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Leaf, Eye, EyeOff, Sparkles, ArrowRight } from "lucide-react";

export default function Signup() {
  const { register, startGoogleLogin } = useAuth();
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!agreeTerms) {
      setError("You must agree to the Terms and Privacy Policy.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await register(email, password, name);
      navigate("/onboarding");
    } catch (err: any) {
      setError(err.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center gap-3 p-3 lg:gap-8 lg:p-8 xl:gap-12 xl:p-12">
      {/* Left Side - Branding Panel */}
      <div className="hidden w-full max-w-2xl flex-1 lg:flex lg:max-w-3xl xl:max-w-4xl overflow-hidden rounded-3xl">
        <div className="relative w-full aspect-[4/3] lg:aspect-auto lg:h-[600px] xl:h-[700px]">
          <div className="absolute inset-0 z-0"></div>
          <div className="absolute inset-0 flex items-center justify-center p-12 z-10">
            <div className="w-full h-full rounded-2xl shadow-2xl border border-emerald-100/50 overflow-hidden relative">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCvgGe-ATJA942TfOXDdS_Iy_2CyS0jcj6tGtkWSxeeCqjJsaPWqZpGcwA2vGXuTy2JO06MGs2kc9YmRQ-jMhsUkjWjXnDfAJFm6kzf7u4aHAEZlRu_scTPTQXWfYWPeZ0vgZrKmLr1uIfSrJ5t7OSqCq8vr4za3kpoVmQC5eHTafzdO4XkkVzWNMQtrw4pQ7FbsP_Tfadv_eFHjp6B8MKQmtMowFw2w_o9amiem3YyKxzGpQHUL-lEQg"
                alt="Abstract high-tech architectural representation of a career path with minimalist geometric stairs"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/40 via-transparent to-transparent" />
            </div>
          </div>
          <div className="absolute bottom-20 left-12 right-12 z-20 text-center">
            <h2 className="text-2xl font-bold text-green-900" style={{ fontFamily: "Geist, sans-serif" }}>
              Join the AI-powered career revolution
            </h2>
            <p className="mt-2 max-w-lg mx-auto text-center text-base text-gray-700" style={{ fontFamily: "Inter, sans-serif" }}>
              Unlock intelligent insights and chart your trajectory with
              clarity and confidence.
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Registration Form */}
      <div className="flex w-full max-w-md flex-col justify-center px-4 py-12 sm:px-8 lg:max-w-lg xl:max-w-xl lg:flex-none">
        <div className="mx-auto w-full">
          {/* Branding - Desktop & Mobile */}
          <div className="mb-8 text-center">
            <div
              className="flex cursor-pointer items-center gap-2 justify-center"
              onClick={() => navigate("/")}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Leaf className="h-6 w-6" />
              </div>
              <span className="text-2xl font-bold tracking-tight text-gray-900">
                Mixtily
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-600">
              Create your Mixtily account to get started
            </p>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Create your account
            </h2>
            <p className="mt-1 text-gray-600">
              Start navigating your professional future today.
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label
                htmlFor="fullName"
                className="block text-xs font-semibold uppercase tracking-wider text-gray-500"
              >
                Full Name
              </Label>
              <Input
                id="fullName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Jane Doe"
                className="mt-1.5 h-12 rounded-lg border-gray-200 bg-gray-50 focus:border-emerald-500 focus:ring-emerald-500"
              />
            </div>

            <div>
              <Label
                htmlFor="email"
                className="block text-xs font-semibold uppercase tracking-wider text-gray-500"
              >
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="jane@example.com"
                className="mt-1.5 h-12 rounded-lg border-gray-200 bg-gray-50 focus:border-emerald-500 focus:ring-emerald-500"
              />
            </div>

            <div>
              <Label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wider text-gray-500"
              >
                Password
              </Label>
              <div className="relative mt-1.5">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="At least 8 characters"
                  className="h-12 rounded-lg border-gray-200 bg-gray-50 pr-10 focus:border-emerald-500 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p className="mt-1.5 text-xs text-gray-500">
                Must be at least 8 characters.
              </p>
            </div>

            <div className="flex items-start gap-2">
              <Checkbox
                id="terms"
                checked={agreeTerms}
                onCheckedChange={(checked) =>
                  setAgreeTerms(checked as boolean)
                }
                className="mt-0.5"
              />
              <Label
                htmlFor="terms"
                className="text-sm leading-snug text-gray-600"
              >
                I agree to the{" "}
                <button
                  type="button"
                  onClick={() => navigate("/terms")}
                  className="text-emerald-600 hover:underline"
                >
                  Terms of Service
                </button>{" "}
                and{" "}
                <button
                  type="button"
                  onClick={() => navigate("/privacy")}
                  className="text-emerald-600 hover:underline"
                >
                  Privacy Policy
                </button>
                .
              </Label>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="h-12 w-full rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
            >
              {loading ? "Creating account..." : "Create Account"}
              {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </form>

          {/* Social Login */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-4 text-gray-500">
                  Or continue with
                </span>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              className="mt-4 h-12 w-full rounded-lg border-gray-200 hover:bg-gray-50"
              onClick={() => startGoogleLogin("/onboarding")}
            >
              <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Sign up with Google
            </Button>
          </div>

          {/* Sign in link */}
          <div className="mt-8 border-t border-gray-100 pt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <button
                onClick={() => navigate("/login")}
                className="font-semibold text-emerald-600 hover:text-emerald-700"
              >
                Sign in
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
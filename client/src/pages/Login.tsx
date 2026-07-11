import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Leaf, Eye, EyeOff } from "lucide-react";

export default function Login() {
  const { login, startGoogleLogin } = useAuth();
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Login failed");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center gap-3 p-3 lg:gap-8 lg:p-8 xl:gap-12 xl:p-12">
      {/* Left Side - Login Form */}
      <div className="flex w-full max-w-md flex-col justify-center px-4 py-12 sm:px-8 lg:max-w-lg xl:max-w-xl lg:flex-none">
        <div className="mx-auto w-full">
          {/* Branding */}
          <div className="mb-10 text-center lg:text-left">
            <div
              className="flex cursor-pointer items-center gap-2 justify-center lg:justify-start"
              onClick={() => navigate("/")}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Leaf className="h-6 w-6" />
              </div>
              <span className="text-2xl font-bold tracking-tight text-gray-900">
                Mixtily
              </span>
            </div>
            <p className="mt-3 text-center text-gray-600 lg:text-left">
              Precision opportunities Intelligence for Your Career.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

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
                placeholder="you@example.com"
                className="mt-1.5 h-12 rounded-lg border-gray-200 bg-gray-50 focus:border-emerald-500 focus:ring-emerald-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="password"
                  className="block text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Password
                </Label>
                <button
                  type="button"
                  className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
                  onClick={() => navigate("/forgot-password")}
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative mt-1.5">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Your password"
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
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="remember"
                checked={remember}
                onCheckedChange={(checked) =>
                  setRemember(checked as boolean)
                }
              />
              <Label
                htmlFor="remember"
                className="cursor-pointer text-sm text-gray-600"
              >
                Remember me
              </Label>
            </div>

            <Button
              type="submit"
              className="h-12 w-full rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
            >
              Sign In
            </Button>
          </form>

          {/* Social Login */}
          <div className="mt-8">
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
              onClick={() => startGoogleLogin("/dashboard")}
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
              Sign in with Google
            </Button>
          </div>

          {/* Sign up link */}
          <div className="mt-8 border-t border-gray-100 pt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{" "}
              <button
                onClick={() => navigate("/signup")}
                className="font-semibold text-emerald-600 hover:text-emerald-700"
              >
                Sign up
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Branding Panel */}
      <div className="hidden w-full max-w-2xl flex-1 lg:flex lg:max-w-3xl xl:max-w-4xl overflow-hidden rounded-3xl">
        <div className="relative w-full aspect-[4/3] lg:aspect-auto lg:h-[600px] xl:h-[700px]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(110,237,187,0.15),transparent_60%)] z-0" />
          <div className="absolute inset-0 flex items-center justify-center p-12 z-10">
            <div className="w-full h-full rounded-2xl shadow-2xl border border-emerald-100/50 overflow-hidden relative">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAZmEksflqW5E056JmDxDYKbdCsBmec_3SElltd7I7_V9LBdkm7pO8QYIR8tvnQFQ48Q_ILunlQyfhtGuRR9ozUXsvdMXoHm1b3RXaV1EuSr1SRAMUhc6mYv3R3wdeYNgizFEtSqpv_ncyDSRp1zExLMPi6AxH4mmoROGM_wXk-4xzKuMOXdtZnFT45p3w0lPE25XyB1jcDXlaXpvIcuVaNOhOH50OA8ZdX3pXyLFn6yksAoE1qsE19aQ"
                alt="Abstract 3D render of floating geometric glass elements representing interconnected career pathways"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/40 via-transparent to-transparent" />
            </div>
          </div>
          <div className="absolute bottom-30 left-12 right-12 z-20 text-center">
            <h2 className="text-2xl font-bold text-green-900" style={{ fontFamily: "Geist, sans-serif" }}>
              Navigate your professional future with clarity.
            </h2>
            <p className="mt-2 max-w-lg mx-auto text-center text-base text-gray-600" style={{ fontFamily: "Inter, sans-serif" }}>
              Join a network of ambitious professionals leveraging AI to uncover
              their next strategic career move.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
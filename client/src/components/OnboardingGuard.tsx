import { useAuth } from "@/_core/hooks/useAuth";
import { useEffect } from "react";
import { useLocation } from "wouter";

/**
 * OnboardingGuard ensures authenticated users with incomplete onboarding
 * are redirected to the onboarding flow before accessing protected routes.
 */
export function OnboardingGuard({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, loading } = useAuth();
  const [location, navigate] = useLocation();

  useEffect(() => {
    if (loading || !isAuthenticated) return;

    // If user hasn't completed onboarding and isn't already on onboarding page
    if (!user?.onboardingCompleted && location !== "/onboarding") {
      navigate("/onboarding");
    }
  }, [user?.onboardingCompleted, isAuthenticated, loading, location, navigate]);

  // Show loading state while checking
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  // If user needs onboarding, don't render children
  if (isAuthenticated && !user?.onboardingCompleted && location !== "/onboarding") {
    return null;
  }

  return <>{children}</>;
}

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Discover from "./pages/Discover";
import OpportunityDetail from "./pages/OpportunityDetail";
import SavedOpportunities from "./pages/SavedOpportunities";
import Profile from "./pages/Profile";
import AIAssistant from "./pages/AIAssistant";
import AdminDashboard from "./pages/AdminDashboard";
import Pricing from "./pages/Pricing";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Opportunities from "./pages/Opportunities";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import PublicLayout from "./components/PublicLayout";
import { useAuth } from "./_core/hooks/useAuth";
import { OnboardingGuard } from "./components/OnboardingGuard";
import { useEffect } from "react";
import { useLocation } from "wouter";

// Protected Route Wrapper
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/login");
    }
  }, [isAuthenticated, loading, navigate]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return isAuthenticated ? <Component /> : null;
}

// Admin Route Wrapper
function AdminRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/login");
    }
    if (!loading && isAuthenticated && user?.role !== "admin") {
      navigate("/dashboard");
    }
  }, [isAuthenticated, loading, user, navigate]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return isAuthenticated && user?.role === "admin" ? <Component /> : null;
}

// Redirect to dashboard if already authenticated
function AuthRedirect({ to }: { to: string }) {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate(to);
    }
  }, [isAuthenticated, loading, navigate]);

  return null;
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Home} />
      <Route path="/login">
        {() => (
          <>
            <AuthRedirect to="/dashboard" />
            <Login />
          </>
        )}
      </Route>
      <Route path="/signup">
        {() => (
          <>
            <AuthRedirect to="/onboarding" />
            <Signup />
          </>
        )}
      </Route>
      <Route path="/pricing" component={Pricing} />
      <Route path="/opportunities" component={Opportunities} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />
      <Route path="/terms" component={Terms} />
      <Route path="/privacy" component={Privacy} />
      {/* Public opportunity detail */}
      <Route path="/opportunity/:id" component={OpportunityDetail} />

      {/* Protected Routes */}
      <Route path="/onboarding">
        {() => <ProtectedRoute component={Onboarding} />}
      </Route>
      <Route path="/dashboard">
        {() => (
          <ProtectedRoute
            component={() => (
              <OnboardingGuard>
                <Dashboard />
              </OnboardingGuard>
            )}
          />
        )}
      </Route>
      <Route path="/discover">
        {() => (
          <ProtectedRoute
            component={() => (
              <OnboardingGuard>
                <Discover />
              </OnboardingGuard>
            )}
          />
        )}
      </Route>
      <Route path="/saved">
        {() => (
          <ProtectedRoute
            component={() => (
              <OnboardingGuard>
                <SavedOpportunities />
              </OnboardingGuard>
            )}
          />
        )}
      </Route>
      <Route path="/profile">
        {() => (
          <ProtectedRoute
            component={() => (
              <OnboardingGuard>
                <Profile />
              </OnboardingGuard>
            )}
          />
        )}
      </Route>
      <Route path="/ai-assistant">
        {() => (
          <ProtectedRoute
            component={() => (
              <OnboardingGuard>
                <AIAssistant />
              </OnboardingGuard>
            )}
          />
        )}
      </Route>

      {/* Admin Routes */}
      <Route path="/admin">
        {() => <AdminRoute component={AdminDashboard} />}
      </Route>

      {/* 404 */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AuthGuard } from "@/components/AuthGuard";
import { AppLayout } from "@/components/AppLayout";
import { useAuthStore } from "@/stores/authStore";
import { useGlobalStore } from "@/stores/globalStore";

// Lazy-loaded pages
const Onboarding = lazy(() => import("@/pages/Onboarding"));
const Auth = lazy(() => import("@/pages/Auth"));
const ProfileSetup = lazy(() => import("@/pages/ProfileSetup"));
const Home = lazy(() => import("@/pages/Home"));
const Predict = lazy(() => import("@/pages/Predict"));
const Progress = lazy(() => import("@/pages/Progress"));
const Quiz = lazy(() => import("@/pages/Quiz"));
const Community = lazy(() => import("@/pages/Community"));
const Resources = lazy(() => import("@/pages/Resources"));
const Leaderboard = lazy(() => import("@/pages/Leaderboard"));
const Profile = lazy(() => import("@/pages/Profile"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30 * 1000,
    },
  },
});

function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-muted-foreground text-sm animate-pulse">Loading GradeX...</p>
      </div>
    </div>
  );
}

function AppInit({ children }: { children: React.ReactNode }) {
  const initialize = useAuthStore((s) => s.initialize);
  const loadAllData = useGlobalStore((s) => s.loadAllData);
  const initialized = useAuthStore((s) => s.initialized);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (user) {
      loadAllData();
    }
  }, [user, loadAllData]);

  if (!initialized) return <LoadingSpinner />;
  return <>{children}</>;
}

export default function App() {
  // Read on each render so it picks up changes after onboarding completion
  const onboardingDone = typeof window !== "undefined" && localStorage.getItem("gradex_onboarding_done") === "true";

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppInit>
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                {/* Public routes */}
                <Route
                  path="/onboarding"
                  element={onboardingDone ? <Navigate to="/auth" replace /> : <Onboarding />}
                />
                <Route path="/auth" element={<Auth />} />
                <Route path="/setup" element={<ProfileSetup />} />

                {/* Protected routes */}
                <Route
                  element={
                    <AuthGuard>
                      <AppLayout />
                    </AuthGuard>
                  }
                >
                  <Route index element={<Home />} />
                  <Route path="predict" element={<Predict />} />
                  <Route path="progress" element={<Progress />} />
                  <Route path="quiz" element={<Quiz />} />
                  <Route path="community" element={<Community />} />
                  <Route path="resources" element={<Resources />} />
                  <Route path="leaderboard" element={<Leaderboard />} />
                  <Route path="profile" element={<Profile />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to={onboardingDone ? "/auth" : "/onboarding"} replace />} />
              </Routes>
            </Suspense>
          </AppInit>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

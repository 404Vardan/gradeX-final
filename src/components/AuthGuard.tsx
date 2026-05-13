import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, initialized } = useAuthStore();

  // Demo mode bypasses auth entirely
  const isDemoMode = localStorage.getItem("gradex_demo_mode") === "true";

  if (!isDemoMode && (!initialized || loading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm">Loading GradeX...</p>
        </div>
      </div>
    );
  }

  // Allow demo users through if profile exists
  if (isDemoMode && profile?.branch) {
    return <>{children}</>;
  }

  if (!isDemoMode && !user) {
    return <Navigate to="/auth" replace />;
  }

  if (!profile?.branch) {
    return <Navigate to="/setup" replace />;
  }

  return <>{children}</>;
}

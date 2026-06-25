import { useAuth } from "@/context/AuthContext";
import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.navigate({ to: "/login" });
    } else if (!isAdmin) {
      router.navigate({ to: "/" });
    }
  }, [isAuthenticated, isAdmin, router]);

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  return <>{children}</>;
}

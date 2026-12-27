import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const AdminRoute = ({ children }: { children: ReactNode }) => {
  const { user, isAdmin, loading } = useAuth();
  if (loading) {
    return <p className="flex min-h-screen items-center justify-center bg-background font-serif text-lg text-muted-foreground">Chargement…</p>;
  }
  if (!user) return <Navigate to="/auth/login" replace />;
  return isAdmin ? <>{children}</> : <Navigate to="/" replace />;
};

export default AdminRoute;

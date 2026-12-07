import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import type { AuthState } from "../hooks/useAuth";

export function AdminGuard({ auth, children }: { auth: AuthState; children: ReactNode }) {
  if (auth.loading) {
    return (
      <div className="admin-loading">
        <div className="admin-spinner" aria-hidden="true" />
        <p>Vérification de la session…</p>
      </div>
    );
  }

  if (!auth.configured || !auth.user || !auth.isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}

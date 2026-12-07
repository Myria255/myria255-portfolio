import { useState } from "react";
import {
  Award, Eye, FolderKanban, GraduationCap, LayoutDashboard, LogOut, Menu, ExternalLink, UserRound, X
} from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import type { AuthState } from "../../hooks/useAuth";

const navItems = [
  { to: "/admin", label: "Vue d’ensemble", icon: LayoutDashboard, end: true },
  { to: "/admin/profile", label: "Profil & Contact", icon: UserRound, end: false },
  { to: "/admin/projects", label: "Projets", icon: FolderKanban, end: false },
  { to: "/admin/journey", label: "Parcours", icon: GraduationCap, end: false },
  { to: "/admin/certificates", label: "Certificats", icon: Award, end: false },
  { to: "/admin/preview", label: "Aperçu publié", icon: Eye, end: false }
];

export function AdminLayout({ auth }: { auth: AuthState }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${sidebarOpen ? " is-open" : ""}`}>
        <div className="admin-sidebar-top">
          <Link to="/admin" className="brand" onClick={() => setSidebarOpen(false)}>
            myria<span>255</span><i>.</i>
          </Link>
          <span className="admin-role-pill">Admin</span>
          <button
            type="button"
            className="admin-mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Fermer le menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Navigation administration">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `admin-nav-link${isActive ? " is-active" : ""}`}
            >
              <item.icon size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          {auth.user?.email && <p className="admin-user-email">{auth.user.email}</p>}
          <Link to="/" className="admin-sidebar-action">
            <ExternalLink size={16} aria-hidden="true" />
            Voir le portfolio
          </Link>
          <button type="button" className="admin-sidebar-action is-danger" onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" />
            Déconnexion
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="admin-sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      )}

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-mobile-toggle"
            onClick={() => setSidebarOpen(true)}
            aria-label="Ouvrir le menu"
          >
            <Menu size={22} />
          </button>
          <p className="admin-topbar-title">Gestion du portfolio</p>
          <Link to="/" className="admin-btn admin-btn-ghost admin-btn-sm">
            <ExternalLink size={15} aria-hidden="true" />
            Site public
          </Link>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

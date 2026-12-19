import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ExternalLink,
  LayoutDashboard,
  Leaf,
  LogOut,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function AdminLayout({ title, actions = null, children }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="sidebar-brand">
          <span className="brand-mark" aria-hidden="true">
            <Leaf size={18} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <span className="brand-title">Vethathiri Yoga</span>
            <span className="brand-subtitle">Admin Console</span>
          </span>
        </Link>

        <nav className="sidebar-nav" aria-label="Admin navigation">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>

          <NavLink
            to="/admin/students"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <Users size={18} />
            Students
          </NavLink>

          <Link to="/" className="sidebar-link">
            <ExternalLink size={18} />
            View Public Site
          </Link>
        </nav>

        <div className="sidebar-footer">
          {admin && (
            <div className="admin-profile">
              <div className="admin-profile-name">{admin.name}</div>
              <div className="admin-profile-email">{admin.email}</div>
            </div>
          )}
          <button type="button" className="sidebar-logout" onClick={handleLogout}>
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <h1 className="admin-topbar-title">{title}</h1>
          {actions && <div style={{ display: "flex", gap: "10px" }}>{actions}</div>}
        </header>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}

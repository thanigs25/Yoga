import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Leaf, Menu, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">
            <Leaf size={20} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <span className="brand-title">Vethathiri Yoga Centre</span>
            <span className="brand-subtitle">Peace · Health · Wisdom</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            Home
          </NavLink>
          <NavLink
            to="/register"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            Student Registration
          </NavLink>
          <Link
            to={isAuthenticated ? "/admin" : "/admin/login"}
            className="btn btn-primary btn-sm"
            style={{ marginLeft: "6px" }}
          >
            {isAuthenticated ? "Admin Dashboard" : "Admin Login"}
          </Link>
        </nav>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <nav
        className={`mobile-nav ${menuOpen ? "open" : ""}`}
        aria-label="Mobile navigation"
      >
        <NavLink
          to="/"
          end
          onClick={closeMenu}
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          Home
        </NavLink>
        <NavLink
          to="/register"
          onClick={closeMenu}
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          Student Registration
        </NavLink>
        <Link
          to={isAuthenticated ? "/admin" : "/admin/login"}
          onClick={closeMenu}
          className="btn btn-primary btn-sm"
          style={{ marginTop: "6px", width: "100%" }}
        >
          {isAuthenticated ? "Admin Dashboard" : "Admin Login"}
        </Link>
      </nav>
    </header>
  );
}

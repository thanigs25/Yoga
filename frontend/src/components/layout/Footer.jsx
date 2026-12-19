import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <div className="footer-brand">Vethathiri Yoga Centre</div>
          <p className="footer-note">
            Guided by the teachings of Yogiraj Vethathiri Maharishi for inner
            peace, physical well-being, and self-realization.
          </p>
        </div>

        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/register">Register</Link>
          <Link to="/admin/login">Admin</Link>
        </div>
      </div>
    </footer>
  );
}

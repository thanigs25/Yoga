import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

export default function NotFoundPage() {
  return (
    <div className="page-shell">
      <Navbar />
      <main
        className="main-content"
        style={{
          display: "grid",
          placeItems: "center",
          textAlign: "center",
          padding: "64px 20px",
        }}
      >
        <div>
          <p className="pill-tag" style={{ marginBottom: "12px" }}>
            404 · Page Not Found
          </p>
          <h1
            className="font-serif"
            style={{ fontSize: "44px", color: "var(--color-forest-900)" }}
          >
            This path could not be found
          </h1>
          <p
            style={{
              marginTop: "10px",
              color: "var(--color-ink-500)",
              marginBottom: "24px",
            }}
          >
            Return to Vethathiri Yoga Centre home page to continue.
          </p>
          <Link to="/" className="btn btn-primary btn-lg">
            Back to Home
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

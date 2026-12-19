import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, LockKeyhole } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Card from "../components/common/Card";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import { useAuth } from "../context/AuthContext";
import { extractApiError } from "../utils/formatters";
import { validateLoginForm } from "../utils/validators";

export default function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || "/admin";

  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={redirectPath} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (serverError) setServerError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateLoginForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setServerError("");

    try {
      await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      navigate(redirectPath, { replace: true });
    } catch (error) {
      setServerError(
        extractApiError(
          error,
          "Sign-in failed. Please verify your administrator credentials."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-shell">
      <Navbar />

      <main className="auth-page">
        <Card className="auth-card">
          <div className="auth-header">
            <div className="auth-icon" aria-hidden="true">
              <LockKeyhole size={24} />
            </div>
            <h1
              className="font-serif"
              style={{ fontSize: "34px", color: "var(--color-forest-900)" }}
            >
              Admin Login
            </h1>
            <p
              style={{
                marginTop: "6px",
                color: "var(--color-ink-500)",
                fontSize: "14px",
              }}
            >
              Sign in to manage student registrations and view centre insights.
            </p>
          </div>

          {serverError && (
            <div
              className="alert alert-danger"
              role="alert"
              style={{ marginBottom: "18px" }}
            >
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
              <span>{serverError}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            noValidate
            style={{ display: "grid", gap: "18px" }}
          >
            <Input
              label="Administrator Email"
              name="email"
              type="email"
              autoComplete="username"
              value={values.email}
              onChange={handleChange}
              placeholder="admin@vethathiriyoga.org"
              required
              error={errors.email}
            />

            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={values.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              error={errors.password}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting}
              style={{ width: "100%", marginTop: "6px" }}
            >
              {isSubmitting ? "Signing In..." : "Sign In"}
            </Button>
          </form>
        </Card>
      </main>

      <Footer />
    </div>
  );
}

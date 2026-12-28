import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import StudentForm from "../components/students/StudentForm";
import { getCoursesRequest } from "../api/courseApi";
import { createStudentRequest } from "../api/studentApi";
import { DEFAULT_COURSES } from "../utils/constants";
import {
  extractApiError,
  extractFieldErrors,
  formatDate,
} from "../utils/formatters";

export default function RegisterStudentPage() {
  const [searchParams] = useSearchParams();
  const preselectedCourse = searchParams.get("course") || "";

  const [courses, setCourses] = useState(DEFAULT_COURSES);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [serverFieldErrors, setServerFieldErrors] = useState({});
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let isMounted = true;
    getCoursesRequest()
      .then((res) => {
        if (isMounted && Array.isArray(res?.data) && res.data.length > 0) {
          setCourses(res.data);
        }
      })
      .catch(() => {
        // Fallback already populated
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (payload) => {
    setIsSubmitting(true);
    setServerError("");
    setServerFieldErrors({});

    try {
      const response = await createStudentRequest(payload);
      setConfirmation({
        message: response.message,
        record: response.data,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setServerError(
        extractApiError(
          error,
          "Could not complete registration. Please check your details and try again."
        )
      );
      setServerFieldErrors(extractFieldErrors(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-shell">
      <Navbar />

      <main className="main-content">
        <section className="page-banner">
          <div className="container">
            <span className="pill-tag" style={{ marginBottom: "10px" }}>
              Student Registration
            </span>
            <h1 className="page-title">Join Vethathiri Yoga Centre</h1>
            <p className="page-subtitle">
              Fill in your personal details and preferred yoga course below. All
              registrations are securely stored in our centre database.
            </p>
          </div>
        </section>

        <section className="container register-layout">
          <Card>
            {confirmation ? (
              <div className="confirmation-card">
                <div className="confirmation-icon" aria-hidden="true">
                  <CheckCircle2 size={36} />
                </div>
                <h2
                  className="font-serif"
                  style={{
                    fontSize: "34px",
                    color: "var(--color-forest-900)",
                  }}
                >
                  Registration Confirmed
                </h2>
                <p
                  style={{
                    marginTop: "10px",
                    color: "var(--color-ink-500)",
                    maxWidth: "460px",
                    marginLeft: "auto",
                    marginRight: "auto",
                  }}
                >
                  {confirmation.message}
                </p>

                <div className="confirmation-summary">
                  <div className="summary-row">
                    <span>Student Name</span>
                    <span>{confirmation.record.fullName}</span>
                  </div>
                  <div className="summary-row">
                    <span>Selected Course</span>
                    <span>{confirmation.record.yogaCourse}</span>
                  </div>
                  <div className="summary-row">
                    <span>Registration Date</span>
                    <span>{formatDate(confirmation.record.registrationDate)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Reference ID</span>
                    <span style={{ fontSize: "12.5px" }}>
                      {confirmation.record._id}
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: "12px",
                    flexWrap: "wrap",
                  }}
                >
                  <Button
                    variant="outline"
                    onClick={() => setConfirmation(null)}
                  >
                    Register Another Student
                  </Button>
                  <Link to="/" className="btn btn-primary">
                    Return to Home
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Student Details</h2>
                    <p
                      style={{
                        fontSize: "13.5px",
                        color: "var(--color-ink-500)",
                      }}
                    >
                      Fields marked with * are required.
                    </p>
                  </div>
                </div>

                <StudentForm
                  courses={courses}
                  initialData={
                    preselectedCourse ? { yogaCourse: preselectedCourse } : null
                  }
                  submitLabel="Complete Registration"
                  isSubmitting={isSubmitting}
                  serverError={serverError}
                  serverFieldErrors={serverFieldErrors}
                  onSubmit={handleSubmit}
                />
              </>
            )}
            <section
              className="register-contact"
              aria-labelledby="register-contact-title"
            >
              <div className="container">
                <h2 id="register-contact-title">Contact Us</h2>
                <p>
                  <Phone size={17} aria-hidden="true" />
                  <span>T.Viswanathan</span>
                  <a href="tel:+919787449270">9787449270</a>
                </p>
                <p>
                  <Mail size={17} aria-hidden="true" />
                  <a href="mailto:maraimalainagarmvkmtrust@gmail.com">
                    maraimalainagarmvkmtrust@gmail.com
                  </a>
                </p>
              </div>
            </section>
          </Card>

          <aside style={{ display: "grid", gap: "18px" }}>
            <Card tone="cream">
              <h3
                className="font-serif"
                style={{
                  fontSize: "24px",
                  color: "var(--color-forest-900)",
                  marginBottom: "14px",
                }}
              >
                Centre Information
              </h3>

              <div style={{ display: "grid", gap: "14px", fontSize: "14px" }}>
                <div style={{ display: "flex", gap: "10px" }}>
                  <Clock
                    size={18}
                    style={{
                      color: "var(--color-forest-700)",
                      flexShrink: 0,
                      marginTop: "2px",
                    }}
                  />
                  <div>
                    <div style={{ fontWeight: 600 }}>Daily Class Timings</div>
                    <div style={{ color: "var(--color-ink-500)" }}>
                      Morning: 6:00 AM – 8:00 AM
                      <br />
                      Evening: 5:30 PM – 7:30 PM
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "10px" }}>
                  <MapPin
                    size={18}
                    style={{
                      color: "var(--color-forest-700)",
                      flexShrink: 0,
                      marginTop: "2px",
                    }}
                  />
                  <div>
                    <div style={{ fontWeight: 600 }}>Peaceful Practice Hall</div>
                    <div style={{ color: "var(--color-ink-500)" }}>
                      Guided sessions with individual attention for every
                      student.
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "10px" }}>
                  <Phone
                    size={18}
                    style={{
                      color: "var(--color-forest-700)",
                      flexShrink: 0,
                      marginTop: "2px",
                    }}
                  />
                  <div>
                    <div style={{ fontWeight: 600 }}>Assistance</div>
                    <div style={{ color: "var(--color-ink-500)" }}>
                      <a href="tel:+919787449270">+91 9787449270</a>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </aside>
        </section>
      </main>

      <Footer />
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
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
  const mapLocationUrl = "https://maps.app.goo.gl/piMsYEHnAaXnSnBn7";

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
                  showPhotoUpload={false}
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

              <div className="register-centre-info">
                <section aria-labelledby="class-schedule-title">
                  <h4 id="class-schedule-title" className="register-info-heading">
                    <Clock size={18} aria-hidden="true" />
                    Class Timings
                  </h4>
                  <div className="class-schedule-wrap">
                    <table className="class-schedule">
                      <thead>
                        <tr>
                          <th>Time</th>
                          <th>Class / Group</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>6:00–8:00 AM</td>
                          <td>Gents &amp; Ladies</td>
                        </tr>
                        <tr>
                          <td>10:30–11:30 AM</td>
                          <td>Ladies</td>
                        </tr>
                        <tr>
                          <td>6:00–7:00 PM</td>
                          <td>Ladies &amp; Gents</td>
                        </tr>
                        <tr>
                          <td>7:00–7:30 PM</td>
                          <td>Group Meditation</td>
                        </tr>
                        <tr>
                          <td>8:00–9:00 PM</td>
                          <td>Ladies &amp; Gents</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>

                <section aria-labelledby="centre-address-title">
                  <h4 id="centre-address-title" className="register-info-heading">
                    <MapPin size={18} aria-hidden="true" />
                    Yoga Centre Address
                  </h4>
                  <p className="register-centre-address">
                    No. 24, 13th Cross Street, Rail Nagar, Maraimalai Nagar
                  </p>
                  <div className="register-map">
                    <QRCodeSVG
                      value={mapLocationUrl}
                      size={160}
                      level="M"
                      title="Scan to open the yoga centre location in Google Maps"
                    />
                    <p>Scan to open the location in Google Maps</p>
                    <a
                      className="btn btn-outline btn-sm"
                      href={mapLocationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MapPin size={15} />
                      View on Google Maps
                    </a>
                  </div>
                </section>

                <div className="register-assistance">
                  <Phone size={18} aria-hidden="true" />
                  <div>
                    <div style={{ fontWeight: 600 }}>Assistance</div>
                    <a href="tel:+919787449270">+91 9787449270</a>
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

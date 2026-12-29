import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Clock,
  HeartHandshake,
  Leaf,
  Phone,
  ShieldCheck,
  Sparkles,
  SunMedium,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Card from "../components/common/Card";
import { getCoursesRequest } from "../api/courseApi";
import { DEFAULT_COURSES } from "../utils/constants";

const pillars = [
  {
    icon: SunMedium,
    title: "Simplified Physical Exercises",
    text: "Gentle, scientifically designed routines that nourish circulation, joints, and overall daily vitality for all age groups.",
  },
  {
    icon: Sparkles,
    title: "SKY Meditation & Awareness",
    text: "Calm guided meditation methods taught in the tradition of Vethathiri Maharishi to bring mental clarity and balance.",
  },
  {
    icon: HeartHandshake,
    title: "Introspection & Harmony",
    text: "Practical wisdom to cultivate patience, gratitude, and peaceful living within family and society.",
  },
];

export default function HomePage() {
  const [courses, setCourses] = useState(DEFAULT_COURSES);

  useEffect(() => {
    let isMounted = true;
    getCoursesRequest()
      .then((res) => {
        if (isMounted && Array.isArray(res?.data) && res.data.length > 0) {
          setCourses(res.data);
        }
      })
      .catch(() => {
        // Gracefully keep default course list if API is unavailable
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="page-shell">
      <Navbar />

      <main className="main-content">
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <div className="hero-eyebrow">
                <Leaf size={14} />
                Simplified Kundalini Yoga Tradition
              </div>

              <h1 className="hero-title">Vethathiri Yoga Centre</h1>

              <p className="hero-subtitle">
                A tranquil sanctuary dedicated to holistic well-being,
                mindful breathing, and inner peace. Join our guided yoga
                courses to nurture harmony of body, mind, and soul.
              </p>

              <blockquote className="hero-quote">
                “Peace in the individual leads to peace in the family, and
                peace in the family blossoms into peace in the world.”
              </blockquote>

              <div className="hero-actions">
                <Link to="/register" className="btn btn-primary btn-lg">
                  Get Started
                  <ArrowRight size={18} />
                </Link>
                <Link to="/admin/login" className="btn btn-outline btn-lg">
                  <ShieldCheck size={18} />
                  Admin Login
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="section-header centered">
              <span className="pill-tag">Our Practice</span>
              <h2 className="section-title">
                A balanced path for body, mind, and life force
              </h2>
              <p className="section-description">
                Simple, accessible practices designed for modern daily life
                without strain or complexity.
              </p>
            </div>

            <div className="pillars-grid">
              {pillars.map(({ icon: Icon, title, text }) => (
                <Card key={title}>
                  <div className="pillar-icon" aria-hidden="true">
                    <Icon size={22} />
                  </div>
                  <h3 className="pillar-title">{title}</h3>
                  <p className="pillar-text">{text}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="section-header">
              <span className="pill-tag">Available Courses</span>
              <h2 className="section-title">Courses offered at our centre</h2>
              <p className="section-description">
                Begin your journey by selecting the course that best suits your
                pace and wellness goals.
              </p>
            </div>

            <div className="courses-grid">
              {courses.map((course) => (
                <Card key={course.id || course.name} className="course-card">
                  <h3 className="course-title">
                    {course.displayName || course.name}
                  </h3>
                  {course.institution && (
                    <p className="course-institution">{course.institution}</p>
                  )}
                  <p className="course-duration">
                    <Clock size={16} aria-hidden="true" />
                    <span>{course.duration}</span>
                  </p>
                  <div style={{ marginTop: "6px" }}>
                    <Link
                      to={`/register?course=${encodeURIComponent(course.name)}`}
                      className="btn btn-outline btn-sm"
                    >
                      Enroll Now
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="cta-band">
              <div>
                <h2>Begin your peaceful yoga journey today</h2>
                <p>
                  Complete our simple student registration form in under two
                  minutes.
                </p>
                <p className="cta-assistance">
                  <Phone size={17} aria-hidden="true" />
                  <span>Assistance:</span>
                  <a href="tel:+919787449270">+91 9787449270</a>
                </p>
              </div>
              <Link
                to="/register"
                className="btn btn-secondary btn-lg"
                style={{
                  backgroundColor: "var(--color-cream-50)",
                  borderColor: "transparent",
                }}
              >
                Register as a Student
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

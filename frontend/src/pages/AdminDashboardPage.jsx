import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import AdminLayout from "../components/layout/AdminLayout";
import StatCard from "../components/dashboard/StatCard";
import Card from "../components/common/Card";
import StatusBadge from "../components/common/StatusBadge";
import LoadingSpinner from "../components/common/LoadingSpinner";
import Button from "../components/common/Button";
import { getDashboardStatsRequest } from "../api/studentApi";
import { extractApiError, formatDate } from "../utils/formatters";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await getDashboardStatsRequest();
      setStats(response.data);
    } catch (err) {
      setError(extractApiError(err, "Failed to load dashboard overview."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const totalForBars = Math.max(1, stats?.totalStudents || 1);

  return (
    <AdminLayout
      title="Dashboard"
      actions={
        <Link to="/admin/students" className="btn btn-primary btn-sm">
          Manage Students
          <ArrowRight size={15} />
        </Link>
      }
    >
      {isLoading ? (
        <Card>
          <LoadingSpinner label="Loading dashboard metrics..." />
        </Card>
      ) : error ? (
        <Card>
          <div className="alert alert-danger" role="alert">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
            <span>{error}</span>
          </div>
          <div style={{ marginTop: "16px" }}>
            <Button variant="outline" onClick={loadStats}>
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <section className="stats-grid" aria-label="Centre statistics">
            <StatCard
              label="Total Registered Students"
              value={stats.totalStudents}
              hint="All records stored in database"
              icon={Users}
            />
            <StatCard
              label="Total Active Students"
              value={stats.activeStudents}
              hint="Currently enrolled & active"
              icon={UserCheck}
            />
            <StatCard
              label="New Registrations"
              value={stats.newRegistrations}
              hint="Joined within last 30 days"
              icon={UserPlus}
            />
            <StatCard
              label="Available Yoga Courses"
              value={stats.availableCourses}
              hint="Active programs at centre"
              icon={BookOpen}
            />
          </section>

          <section className="dashboard-split">
            <Card className="table-card">
              <div
                className="card-header"
                style={{ padding: "22px 22px 0", marginBottom: "14px" }}
              >
                <h2 className="card-title">Recent Registrations</h2>
                <Link
                  to="/admin/students"
                  className="btn btn-ghost btn-sm"
                  style={{ color: "var(--color-forest-700)" }}
                >
                  View all
                  <ArrowRight size={14} />
                </Link>
              </div>

              {stats.recentStudents.length === 0 ? (
                <div className="empty-state">
                  <h3>No registrations yet</h3>
                  <p>New student registrations will appear here automatically.</p>
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="data-table" style={{ minWidth: "560px" }}>
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Course</th>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentStudents.map((student) => (
                        <tr key={student._id}>
                          <td>
                            <div className="student-name">
                              {student.fullName}
                            </div>
                            <div className="student-sub">
                              {student.mobileNumber}
                            </div>
                          </td>
                          <td>{student.yogaCourse}</td>
                          <td>{formatDate(student.registrationDate)}</td>
                          <td>
                            <StatusBadge status={student.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            <Card>
              <div className="card-header">
                <h2 className="card-title">Enrollment by Course</h2>
              </div>

              {stats.courseBreakdown.length === 0 ? (
                <p style={{ color: "var(--color-ink-500)", fontSize: "14px" }}>
                  Course distribution will display once students are registered.
                </p>
              ) : (
                <div className="breakdown-list">
                  {stats.courseBreakdown.map((item) => {
                    const percent = Math.round(
                      (item.count / totalForBars) * 100
                    );
                    return (
                      <div key={item.course} className="breakdown-item">
                        <div className="breakdown-label-row">
                          <span style={{ fontWeight: 500 }}>{item.course}</span>
                          <span
                            style={{
                              fontWeight: 700,
                              color: "var(--color-forest-700)",
                              flexShrink: 0,
                            }}
                          >
                            {item.count}
                          </span>
                        </div>
                        <div className="breakdown-bar-track">
                          <div
                            className="breakdown-bar-fill"
                            style={{ width: `${Math.max(4, percent)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </section>
        </>
      )}
    </AdminLayout>
  );
}

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Plus,
  Search,
} from "lucide-react";
import AdminLayout from "../components/layout/AdminLayout";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import ConfirmDialog from "../components/common/ConfirmDialog";
import LoadingSpinner from "../components/common/LoadingSpinner";
import StudentTable from "../components/students/StudentTable";
import StudentModal from "../components/students/StudentModal";
import StudentViewModal from "../components/students/StudentViewModal";
import { getCoursesRequest } from "../api/courseApi";
import {
  createStudentRequest,
  deleteStudentRequest,
  exportStudentsRequest,
  getStudentByIdRequest,
  getStudentsRequest,
  updateStudentRequest,
} from "../api/studentApi";
import { DEFAULT_COURSES } from "../utils/constants";
import { extractApiError, extractFieldErrors } from "../utils/formatters";

export default function StudentsManagementPage() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState(DEFAULT_COURSES);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 15,
    totalPages: 1,
  });

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [listError, setListError] = useState("");

  const [viewStudent, setViewStudent] = useState(null);
  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    student: null,
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formFieldErrors, setFormFieldErrors] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Debounce search query for smoother API usage
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let isMounted = true;
    getCoursesRequest()
      .then((res) => {
        if (isMounted && Array.isArray(res?.data) && res.data.length > 0) {
          setCourses(res.data);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const fetchStudents = useCallback(async () => {
    setIsLoading(true);
    setListError("");
    try {
      const params = {
        page,
        limit: 15,
      };
      if (debouncedSearch) params.search = debouncedSearch;
      const response = await getStudentsRequest(params);
      setStudents(response.data || []);
      setPagination(
        response.pagination || {
          total: 0,
          page: 1,
          limit: 15,
          totalPages: 1,
        }
      );
    } catch (error) {
      setListError(extractApiError(error, "Unable to load student records."));
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, page]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const showToast = (type, message) => {
    setFeedback({ type, message });
  };

  const openAddModal = () => {
    setFormError("");
    setFormFieldErrors({});
    setFormModalState({ isOpen: true, student: null });
  };

  const openEditModal = async (student) => {
    setFormError("");
    setFormFieldErrors({});
    try {
      const response = await getStudentByIdRequest(student._id);
      setFormModalState({ isOpen: true, student: response.data });
    } catch {
      setFormModalState({ isOpen: true, student });
    }
  };

  const openViewModal = async (student) => {
    try {
      const response = await getStudentByIdRequest(student._id);
      setViewStudent(response.data);
    } catch {
      setViewStudent(student);
    }
  };

  const closeFormModal = () => {
    setFormModalState({ isOpen: false, student: null });
    setFormError("");
    setFormFieldErrors({});
  };

  const handleSaveStudent = async (payload) => {
    setFormSubmitting(true);
    setFormError("");
    setFormFieldErrors({});

    try {
      if (formModalState.student) {
        const res = await updateStudentRequest(
          formModalState.student._id,
          payload
        );
        showToast("success", res.message || "Student updated successfully.");
      } else {
        await createStudentRequest(payload);
        showToast("success", "New student registered successfully.");
      }
      closeFormModal();
      await fetchStudents();
    } catch (error) {
      setFormError(
        extractApiError(error, "Unable to save student information.")
      );
      setFormFieldErrors(extractFieldErrors(error));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await deleteStudentRequest(deleteTarget._id);
      showToast(
        "success",
        res.message || `Deleted record for ${deleteTarget.fullName}.`
      );
      setDeleteTarget(null);
      await fetchStudents();
    } catch (error) {
      showToast(
        "danger",
        extractApiError(error, "Unable to delete student record.")
      );
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportStudents = async () => {
    setIsExporting(true);
    try {
      const file = await exportStudentsRequest();
      const downloadUrl = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `students-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
      showToast("success", "Student data exported successfully.");
    } catch (error) {
      showToast(
        "danger",
        extractApiError(error, "Unable to export student data.")
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <AdminLayout
      title="Student Management"
      actions={
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportStudents}
            disabled={isExporting}
          >
            <Download size={16} />
            {isExporting ? "Exporting..." : "Export CSV"}
          </Button>
          <Button variant="primary" size="sm" onClick={openAddModal}>
            <Plus size={16} />
            Add Student
          </Button>
        </>
      }
    >
      {feedback && (
        <div
          className={`alert ${
            feedback.type === "danger" ? "alert-danger" : "alert-success"
          }`}
          role="status"
          style={{ justifyContent: "space-between", alignItems: "center" }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {feedback.type === "danger" ? (
              <AlertCircle size={18} />
            ) : (
              <CheckCircle2 size={18} />
            )}
            {feedback.message}
          </span>
          <button
            type="button"
            className="btn-ghost btn-sm"
            onClick={() => setFeedback(null)}
            style={{ color: "inherit", padding: "4px 10px" }}
          >
            Dismiss
          </button>
        </div>
      )}

      <Card>
        <div className="toolbar">
          <div className="search-box">
            <Search size={17} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="field-control search-input"
              placeholder="Search by student name or mobile number..."
              aria-label="Search students by name or mobile number"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>

          {searchInput && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearchInput("");
                setPage(1);
              }}
            >
              Clear
            </Button>
          )}
        </div>
      </Card>

      <Card className="table-card">
        {isLoading ? (
          <LoadingSpinner label="Loading student records..." />
        ) : listError ? (
          <div style={{ padding: "24px" }}>
            <div className="alert alert-danger" role="alert">
              <AlertCircle size={18} />
              <span>{listError}</span>
            </div>
            <div style={{ marginTop: "14px" }}>
              <Button variant="outline" size="sm" onClick={fetchStudents}>
                Retry
              </Button>
            </div>
          </div>
        ) : (
          <>
            <StudentTable
              students={students}
              onView={openViewModal}
              onEdit={openEditModal}
              onDelete={setDeleteTarget}
              onFeesPaidChange={async (student, feesPaid) => {
                try {
                  await updateStudentRequest(student._id, {
                    fullName: student.fullName,
                    age: student.age,
                    gender: student.gender,
                    mobileNumber: student.mobileNumber,
                    email: student.email,
                    address: student.address,
                    yogaCourse: student.yogaCourse,
                    registrationDate: student.registrationDate,
                    status: student.status || "Active",
                    feesPaid,
                  });
                  setStudents((current) =>
                    current.map((item) =>
                      item._id === student._id ? { ...item, feesPaid } : item
                    )
                  );
                  showToast(
                    "success",
                    `${student.fullName} marked as ${feesPaid ? "paid" : "not paid"}.`
                  );
                } catch (error) {
                  showToast(
                    "danger",
                    extractApiError(error, "Unable to update fee payment.")
                  );
                }
              }}
            />

            <div className="table-footer">
              <span>
                Showing <strong>{students.length}</strong> of{" "}
                <strong>{pagination.total}</strong> student record(s)
              </span>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                >
                  Previous
                </Button>
                <span style={{ fontSize: "13px" }}>
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    setPage((prev) => Math.min(pagination.totalPages, prev + 1))
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <StudentViewModal
        student={viewStudent}
        onClose={() => setViewStudent(null)}
        onEdit={openEditModal}
      />

      <StudentModal
        isOpen={formModalState.isOpen}
        student={formModalState.student}
        courses={courses}
        isSubmitting={formSubmitting}
        serverError={formError}
        serverFieldErrors={formFieldErrors}
        onClose={closeFormModal}
        onSubmit={handleSaveStudent}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Student Record"
        message={
          deleteTarget
            ? `Are you sure you want to permanently remove ${deleteTarget.fullName}'s registration record? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Record"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
}

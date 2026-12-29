import { Eye, Pencil, Trash2 } from "lucide-react";
import { formatDate, getInitials } from "../../utils/formatters";

const groupStudentsByMonth = (students) => {
  const groups = new Map();

  students.forEach((student) => {
    const date = new Date(student.registrationDate);
    const hasValidDate = !Number.isNaN(date.getTime());
    const key = hasValidDate
      ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
      : "0000-00";
    const title = hasValidDate
      ? date.toLocaleDateString(undefined, {
          month: "long",
          year: "numeric",
        })
      : "Date Not Available";

    if (!groups.has(key)) {
      groups.set(key, { key, title, students: [] });
    }
    groups.get(key).students.push(student);
  });

  return [...groups.values()]
    .sort((first, second) => second.key.localeCompare(first.key))
    .map((group) => ({
      ...group,
      students: group.students.sort(
        (first, second) =>
          new Date(second.registrationDate) - new Date(first.registrationDate)
      ),
    }));
};

export default function StudentTable({
  students = [],
  onView,
  onEdit,
  onDelete,
  onFeesPaidChange,
}) {
  if (students.length === 0) {
    return (
      <div className="empty-state">
        <h3>No student records found</h3>
        <p>Try adjusting your search query or register a new student.</p>
      </div>
    );
  }

  const monthGroups = groupStudentsByMonth(students);

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Mobile</th>
            <th>Yoga Course</th>
            <th>Registered On</th>
            <th>Fees</th>
            <th style={{ textAlign: "right" }}>Actions</th>
          </tr>
        </thead>
        {monthGroups.map((group) => (
          <tbody key={group.key}>
            <tr className="student-month-heading">
              <th colSpan={6} scope="rowgroup">
                {group.title}
              </th>
            </tr>
            {group.students.map((student) => (
              <tr key={student._id}>
                <td>
                  <div className="student-cell">
                    <span className="avatar-circle" aria-hidden="true">
                      {getInitials(student.fullName)}
                    </span>
                    <div>
                      <div className="student-name">{student.fullName}</div>
                      <div className="student-sub">
                        {student.age} yrs · {student.gender}
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <div>{student.mobileNumber}</div>
                  <div className="student-sub">{student.email}</div>
                </td>
                <td>{student.yogaCourse}</td>
                <td>{formatDate(student.registrationDate)}</td>
                <td>
                  <div
                    className="fees-options"
                    role="group"
                    aria-label={`${student.fullName} fee status`}
                  >
                    <button
                      type="button"
                      className={`fees-option${student.feesPaid ? " selected" : ""}`}
                      aria-pressed={Boolean(student.feesPaid)}
                      onClick={() => onFeesPaidChange(student, true)}
                    >
                      Paid
                    </button>
                    <button
                      type="button"
                      className={`fees-option${student.feesPaid ? "" : " selected"}`}
                      aria-pressed={!student.feesPaid}
                      onClick={() => onFeesPaidChange(student, false)}
                    >
                      Not Paid
                    </button>
                  </div>
                </td>
                <td style={{ textAlign: "right" }}>
                  <div className="action-group">
                    <button
                      type="button"
                      className="btn-icon"
                      title="View details"
                      aria-label={`View ${student.fullName}`}
                      onClick={() => onView(student)}
                    >
                      <Eye size={17} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon"
                      title="Edit student"
                      aria-label={`Edit ${student.fullName}`}
                      onClick={() => onEdit(student)}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon danger"
                      title="Delete student"
                      aria-label={`Delete ${student.fullName}`}
                      onClick={() => onDelete(student)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

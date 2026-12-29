import Button from "../common/Button";
import Modal from "../common/Modal";
import { formatDate } from "../../utils/formatters";

export default function StudentViewModal({ student, onClose, onEdit }) {
  if (!student) return null;

  return (
    <Modal
      isOpen={Boolean(student)}
      title="Student Profile"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onClose();
              onEdit(student);
            }}
          >
            Edit Information
          </Button>
        </>
      }
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          paddingBottom: "18px",
          marginBottom: "18px",
          borderBottom: "1px solid var(--color-cream-200)",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "28px",
              fontWeight: 700,
              color: "var(--color-forest-900)",
            }}
          >
            {student.fullName}
          </div>
          <div style={{ color: "var(--color-ink-500)", fontSize: "14px" }}>
            {student.yogaCourse}
          </div>
        </div>
        <span
          className={`badge ${student.feesPaid ? "badge-active" : "badge-inactive"}`}
        >
          {student.feesPaid ? "Fees Paid" : "Fees Not Paid"}
        </span>
      </div>

      <div className="detail-grid">
        <div>
          <div className="detail-item-label">Age</div>
          <div className="detail-item-value">{student.age} years</div>
        </div>
        <div>
          <div className="detail-item-label">Gender</div>
          <div className="detail-item-value">{student.gender}</div>
        </div>
        <div>
          <div className="detail-item-label">Mobile Number</div>
          <div className="detail-item-value">{student.mobileNumber}</div>
        </div>
        <div>
          <div className="detail-item-label">Aadhaar Number</div>
          <div className="detail-item-value">
            {student.aadhaarNumber
              ? `XXXX XXXX ${student.aadhaarNumber.slice(-4)}`
              : "Not provided"}
          </div>
        </div>
        <div>
          <div className="detail-item-label">Email Address</div>
          <div className="detail-item-value">{student.email}</div>
        </div>
        <div>
          <div className="detail-item-label">Registration Date</div>
          <div className="detail-item-value">
            {formatDate(student.registrationDate)}
          </div>
        </div>
        <div>
          <div className="detail-item-label">Record ID</div>
          <div
            className="detail-item-value"
            style={{ fontSize: "13px", color: "var(--color-ink-500)" }}
          >
            {student._id}
          </div>
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <div className="detail-item-label">Residential Address</div>
          <div className="detail-item-value">{student.address}</div>
        </div>
      </div>
    </Modal>
  );
}

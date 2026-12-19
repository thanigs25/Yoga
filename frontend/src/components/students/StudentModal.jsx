import Modal from "../common/Modal";
import StudentForm from "./StudentForm";

export default function StudentModal({
  isOpen,
  student = null,
  courses = [],
  isSubmitting = false,
  serverError = "",
  serverFieldErrors = {},
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(student);

  return (
    <Modal
      isOpen={isOpen}
      title={isEditing ? "Edit Student Record" : "Add New Student"}
      onClose={onClose}
    >
      <StudentForm
        courses={courses}
        initialData={student}
        showStatusField={isEditing}
        submitLabel={isEditing ? "Save Changes" : "Add Student"}
        isSubmitting={isSubmitting}
        serverError={serverError}
        serverFieldErrors={serverFieldErrors}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

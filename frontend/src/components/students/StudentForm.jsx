import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import Button from "../common/Button";
import Input from "../common/Input";
import Select from "../common/Select";
import Textarea from "../common/Textarea";
import { GENDER_OPTIONS } from "../../utils/constants";
import { toDateInputValue } from "../../utils/formatters";
import { validateStudentForm } from "../../utils/validators";

const buildInitialValues = (initialData) => ({
  fullName: initialData?.fullName || "",
  age: initialData?.age ?? "",
  gender: initialData?.gender || "",
  mobileNumber: initialData?.mobileNumber || "",
  aadhaarNumber: initialData?.aadhaarNumber || "",
  email: initialData?.email || "",
  address: initialData?.address || "",
  yogaCourse: initialData?.yogaCourse || "",
  registrationDate: toDateInputValue(initialData?.registrationDate),
  status: initialData?.status || "Active",
  feesPaid: Boolean(initialData?.feesPaid),
});

export default function StudentForm({
  courses = [],
  initialData = null,
  showStatusField = false,
  submitLabel = "Submit Registration",
  isSubmitting = false,
  serverError = "",
  serverFieldErrors = {},
  onSubmit,
  onCancel = null,
}) {
  const [values, setValues] = useState(() => buildInitialValues(initialData));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(buildInitialValues(initialData));
    setErrors({});
  }, [initialData]);

  useEffect(() => {
    if (serverFieldErrors && Object.keys(serverFieldErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverFieldErrors }));
    }
  }, [serverFieldErrors]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const clientErrors = validateStudentForm(values);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    const payload = {
      ...values,
      fullName: values.fullName.trim(),
      age: Number(values.age),
      mobileNumber: values.mobileNumber.trim(),
      aadhaarNumber: values.aadhaarNumber.trim(),
      email: values.email.trim().toLowerCase(),
      address: values.address.trim(),
    };

    if (!showStatusField) {
      delete payload.status;
      delete payload.feesPaid;
    }

    onSubmit(payload);
  };

  const courseOptions = courses.map((course) => {
    if (typeof course === "string") return course;

    const courseTitle = course.displayName || course.name;
    const institution = course.institution ? ` (${course.institution})` : "";

    return {
      value: course.name,
      label: `${courseTitle}${institution}${
        course.duration ? ` - ${course.duration}` : ""
      }`,
    };
  });

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div
          className="alert alert-danger"
          role="alert"
          style={{ marginBottom: "20px" }}
        >
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
          <span>{serverError}</span>
        </div>
      )}

      <div className="form-grid">
        <Input
          label="Full Name"
          name="fullName"
          value={values.fullName}
          onChange={handleChange}
          placeholder="e.g., Aravind Subramanian"
          required
          error={errors.fullName}
          className="form-span-2"
        />

        <Input
          label="Age"
          name="age"
          type="number"
          min="5"
          max="120"
          value={values.age}
          onChange={handleChange}
          placeholder="e.g., 32"
          required
          error={errors.age}
        />

        <Select
          label="Gender"
          name="gender"
          value={values.gender}
          onChange={handleChange}
          options={GENDER_OPTIONS}
          placeholder="Select gender"
          required
          error={errors.gender}
        />

        <Input
          label="Mobile Number"
          name="mobileNumber"
          type="tel"
          value={values.mobileNumber}
          onChange={handleChange}
          placeholder="e.g., 9840123456"
          required
          error={errors.mobileNumber}
        />

        <Input
          label="Aadhaar Number"
          name="aadhaarNumber"
          type="text"
          inputMode="numeric"
          maxLength={12}
          autoComplete="off"
          value={values.aadhaarNumber}
          onChange={handleChange}
          placeholder="Enter 12-digit Aadhaar number"
          hint="Optional"
          error={errors.aadhaarNumber}
        />

        <Input
          label="Email Address"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          placeholder="e.g., student@example.com"
          required
          error={errors.email}
        />

        <Textarea
          label="Residential Address"
          name="address"
          value={values.address}
          onChange={handleChange}
          placeholder="Door number, street name, city, state"
          required
          error={errors.address}
          className="form-span-2"
        />

        <Select
          label="Yoga Course & Duration"
          name="yogaCourse"
          value={values.yogaCourse}
          onChange={handleChange}
          options={courseOptions}
          placeholder="Choose a yoga course"
          required
          error={errors.yogaCourse}
        />

        <Input
          label="Registration Date"
          name="registrationDate"
          type="date"
          value={values.registrationDate}
          onChange={handleChange}
          required
          error={errors.registrationDate}
        />

        {showStatusField && (
          <label className="fees-paid-edit-control">
            <input
              type="checkbox"
              name="feesPaid"
              checked={values.feesPaid}
              onChange={(event) =>
                setValues((prev) => ({
                  ...prev,
                  feesPaid: event.target.checked,
                }))
              }
            />
            <span>Fees Paid</span>
          </label>
        )}
      </div>

      <div
        style={{
          marginTop: "28px",
          display: "flex",
          justifyContent: "flex-end",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}

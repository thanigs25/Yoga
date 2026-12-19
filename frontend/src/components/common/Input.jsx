export default function Input({
  label,
  id,
  name,
  type = "text",
  required = false,
  error = "",
  hint = "",
  className = "",
  ...props
}) {
  const inputId = id || name;

  return (
    <div className={`field ${className}`.trim()}>
      {label && (
        <label htmlFor={inputId} className="field-label">
          {label}
          {required && <span className="field-required">*</span>}
        </label>
      )}
      <input
        id={inputId}
        name={name}
        type={type}
        className={`field-control ${error ? "has-error" : ""}`.trim()}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error ? (
        <span className="field-error">{error}</span>
      ) : (
        hint && <span className="field-hint">{hint}</span>
      )}
    </div>
  );
}

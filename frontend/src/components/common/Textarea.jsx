export default function Textarea({
  label,
  id,
  name,
  required = false,
  error = "",
  className = "",
  ...props
}) {
  const textareaId = id || name;

  return (
    <div className={`field ${className}`.trim()}>
      {label && (
        <label htmlFor={textareaId} className="field-label">
          {label}
          {required && <span className="field-required">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        name={name}
        className={`field-control ${error ? "has-error" : ""}`.trim()}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

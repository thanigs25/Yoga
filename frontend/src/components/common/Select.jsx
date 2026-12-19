export default function Select({
  label,
  id,
  name,
  options = [],
  placeholder = "Select an option",
  required = false,
  error = "",
  className = "",
  ...props
}) {
  const selectId = id || name;

  return (
    <div className={`field ${className}`.trim()}>
      {label && (
        <label htmlFor={selectId} className="field-label">
          {label}
          {required && <span className="field-required">*</span>}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        className={`field-control ${error ? "has-error" : ""}`.trim()}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => {
          const value = typeof opt === "string" ? opt : opt.value;
          const optionLabel = typeof opt === "string" ? opt : opt.label;
          return (
            <option key={value} value={value}>
              {optionLabel}
            </option>
          );
        })}
      </select>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

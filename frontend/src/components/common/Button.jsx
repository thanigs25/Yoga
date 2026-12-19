export default function Button({
  children,
  variant = "primary",
  size = "",
  type = "button",
  className = "",
  disabled = false,
  ...props
}) {
  const classes = ["btn", `btn-${variant}`, size ? `btn-${size}` : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} disabled={disabled} {...props}>
      {children}
    </button>
  );
}

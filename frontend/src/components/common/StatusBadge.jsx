export default function StatusBadge({ status = "Active" }) {
  const isActive = status === "Active";
  return (
    <span className={`badge ${isActive ? "badge-active" : "badge-inactive"}`}>
      {status}
    </span>
  );
}

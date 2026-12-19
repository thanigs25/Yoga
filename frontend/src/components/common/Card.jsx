export default function Card({ children, className = "", tone = "default" }) {
  const classes = ["card", tone === "cream" ? "card-cream" : "", className]
    .filter(Boolean)
    .join(" ");

  return <div className={classes}>{children}</div>;
}

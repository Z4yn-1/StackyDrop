import "./SkeletonCard.css";

export default function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-img"></div>
      <div className="skeleton-line"></div>
      <div className="skeleton-line" style={{ width: "60%" }}></div>
    </div>
  );
}

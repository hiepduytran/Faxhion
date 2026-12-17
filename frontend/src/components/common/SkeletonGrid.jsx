const SkeletonGrid = ({ count = 8 }) => {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
        gap: "20px",
        padding: "20px 0",
      }}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="fx-skeleton-card">
          <div className="fx-skeleton-img" />
          <div className="fx-skeleton-line" style={{ width: "80%" }} />
          <div className="fx-skeleton-line" style={{ width: "45%" }} />
        </div>
      ))}
    </div>
  );
};

export default SkeletonGrid;

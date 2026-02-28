/** Pulsing placeholder card while album grid is loading */
export function SkeletonAlbumCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton skeleton-cover" />
      <div className="skeleton-body">
        <div className="skeleton skeleton-line" style={{ height: 13, width: "68%" }} />
        <div className="skeleton skeleton-line" style={{ height: 11, width: "42%" }} />
      </div>
    </div>
  );
}

/** Generic skeleton block with custom width/height */
export function SkeletonBlock({ width = "100%", height = 16, style }) {
  return (
    <div
      className="skeleton"
      style={{ width, height, ...style }}
    />
  );
}

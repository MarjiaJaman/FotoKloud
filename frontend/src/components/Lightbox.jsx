import { useEffect, useCallback, useRef } from "react";

export default function Lightbox({ images, index, onClose, onChange }) {
  const total   = images.length;
  const current = images[index];
  const thumbsRef = useRef(null);

  const prev = useCallback(() => index > 0          && onChange(index - 1), [index, onChange]);
  const next = useCallback(() => index < total - 1  && onChange(index + 1), [index, total, onChange]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape")     onClose();
      if (e.key === "ArrowLeft")  prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, prev, next]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  // Keep active thumbnail in view
  useEffect(() => {
    thumbsRef.current
      ?.querySelector(".lightbox-thumb.active")
      ?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index]);

  return (
    <div className="lightbox" role="dialog" aria-modal="true">
      {/* Main image */}
      <div className="lightbox-main" onClick={onClose}>
        <div className="lightbox-img-wrap" onClick={(e) => e.stopPropagation()}>
          <img
            src={current.url}
            alt={current.filename || `Photo ${index + 1}`}
            className="lightbox-img"
            draggable={false}
          />
        </div>
      </div>

      {/* Thumbnail strip */}
      {total > 1 && (
        <div className="lightbox-thumbs" ref={thumbsRef}>
          {images.map((img, i) => (
            <div
              key={img.id}
              className={`lightbox-thumb${i === index ? " active" : ""}`}
              onClick={() => onChange(i)}
            >
              <img src={img.url} alt={`Thumbnail ${i + 1}`} draggable={false} loading="lazy" />
            </div>
          ))}
        </div>
      )}

      {/* Counter + filename */}
      <div className="lightbox-info">
        <span className="lightbox-counter">{index + 1} / {total}</span>
        {current.filename && (
          <span className="lightbox-filename">{current.filename}</span>
        )}
      </div>

      {/* Controls */}
      <button className="lightbox-btn lightbox-close" onClick={onClose} aria-label="Close (Esc)">✕</button>
      <button className="lightbox-btn lightbox-prev" onClick={(e) => { e.stopPropagation(); prev(); }} disabled={index === 0} aria-label="Previous (←)">‹</button>
      <button className="lightbox-btn lightbox-next" onClick={(e) => { e.stopPropagation(); next(); }} disabled={index === total - 1} aria-label="Next (→)">›</button>
    </div>
  );
}

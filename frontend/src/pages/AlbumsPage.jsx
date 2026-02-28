import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { SkeletonAlbumCard } from "../components/Skeleton";
import { useToast } from "../hooks/useToast";
import { api } from "../api/client";

const LIMIT = 12;

export default function AlbumsPage() {
  const navigate     = useNavigate();
  const { addToast } = useToast();

  const [albums,     setAlbums]     = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total_pages: 1, total: 0 });
  const [loading,    setLoading]    = useState(true);
  const [showForm,   setShowForm]   = useState(false);
  const [title,      setTitle]      = useState("");
  const [files,      setFiles]      = useState([]);
  const [previews,   setPreviews]   = useState([]);
  const [creating,   setCreating]   = useState(false);
  const [formError,  setFormError]  = useState("");
  const [dragOver,   setDragOver]   = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);

  const fetchAlbums = useCallback((page = 1) => {
    setLoading(true);
    api.get(`/albums?page=${page}&limit=${LIMIT}`)
      .then(({ albums, pagination }) => {
        setAlbums(albums);
        setPagination(pagination);
      })
      .catch((err) => {
        if (err.status === 401) { localStorage.removeItem("token"); navigate("/login"); }
        else addToast("Failed to load albums", "error");
      })
      .finally(() => setLoading(false));
  }, [navigate, addToast]);

  useEffect(() => { fetchAlbums(1); }, [fetchAlbums]);

  const goToPage = (page) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    fetchAlbums(page);
  };

  const addFiles = (newFiles) => {
    const imgs = newFiles.filter((f) => f.type.startsWith("image/"));
    setFiles((p) => [...p, ...imgs]);
    setPreviews((p) => [...p, ...imgs.map(URL.createObjectURL)]);
  };

  const removeFile = (i) => {
    URL.revokeObjectURL(previews[i]);
    setFiles((p)    => p.filter((_, idx) => idx !== i));
    setPreviews((p) => p.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!title.trim()) { setFormError("Please enter an album title."); return; }

    const formData = new FormData();
    formData.append("title", title.trim());
    files.forEach((f) => formData.append("images", f));

    setCreating(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/albums", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Upload failed");

      setShowForm(false);
      setTitle("");
      setFiles([]);
      setPreviews([]);
      addToast(`Album "${data.album.title}" created!`, "success");
      fetchAlbums(1);
    } catch (err) {
      setFormError(err.message || "Failed to create album.");
    } finally {
      setCreating(false);
    }
  };

  const renderPagination = () => {
    const { page, total_pages } = pagination;
    if (total_pages <= 1) return null;

    const items = [];
    for (let p = 1; p <= total_pages; p++) {
      if (p === 1 || p === total_pages || (p >= page - 2 && p <= page + 2)) {
        items.push(p);
      } else if (p === page - 3 || p === page + 3) {
        items.push("…");
      }
    }
    const deduped = items.filter((v, i, a) => !(v === "…" && a[i - 1] === "…"));

    return (
      <>
        <div className="pagination">
          <button className="pagination-btn" onClick={() => goToPage(page - 1)} disabled={page <= 1} aria-label="Previous">‹</button>
          {deduped.map((p, i) =>
            p === "…" ? (
              <span key={`e-${i}`} style={{ padding: "0 .25rem", color: "var(--clr-muted)" }}>…</span>
            ) : (
              <button key={p} className={`pagination-btn${p === page ? " active" : ""}`} onClick={() => p !== page && goToPage(p)} disabled={p === page}>{p}</button>
            )
          )}
          <button className="pagination-btn" onClick={() => goToPage(page + 1)} disabled={page >= total_pages} aria-label="Next">›</button>
        </div>

      </>
    );
  };

  return (
    <div className="page-layout">
      <Navbar />
      <main className="page-content">
        {/* Header */}
        <div className="albums-header">
          <div className="albums-title-group">
            <h1 className="albums-page-title">My Albums</h1>
            {!loading && (
              <p className="albums-subtitle">
                {pagination.total > 0 ? `${pagination.total} album${pagination.total !== 1 ? "s" : ""}` : "No albums yet"}
              </p>
            )}
          </div>
          <button
            className="btn btn-primary"
            style={{ width: "auto" }}
            onClick={() => { setShowForm((v) => !v); setFormError(""); }}
          >
            {showForm ? "✕ Cancel" : "+ New Album"}
          </button>
        </div>

        {/* Create form */}
        {showForm && (
          <div className="create-panel">
            <p className="create-panel-title">Create New Album</p>
            {formError && <div className="alert alert-error">{formError}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="album-title">Album title</label>
                <input
                  id="album-title" className="form-input" value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Summer Vacation 2025" autoFocus
                />
              </div>

              <div
                className={`upload-zone${dragOver ? " drag-over" : ""}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(Array.from(e.dataTransfer.files)); }}
              >
                <span className="upload-zone-icon">📸</span>
                <strong>Drop photos here</strong> or click to browse
                <br />
                <small style={{ opacity: .75 }}>JPEG · PNG · GIF · WebP — up to 20 MB each</small>
              </div>

              <input ref={fileInputRef} type="file" accept="image/*" multiple style={{ display: "none" }}
                onChange={(e) => addFiles(Array.from(e.target.files))} />

              {previews.length > 0 && (
                <div className="preview-grid">
                  {previews.map((src, i) => (
                    <div key={i} className="preview-thumb">
                      <img src={src} alt="" />
                      <button type="button" className="preview-remove"
                        onClick={(e) => { e.stopPropagation(); removeFile(i); }}>✕</button>
                    </div>
                  ))}
                </div>
              )}

              <div className="form-row" style={{ marginTop: "1.25rem" }}>
                <button type="submit" className="btn btn-primary" style={{ maxWidth: 220 }} disabled={creating}>
                  {creating
                    ? <><span className="spinner" /> Uploading…</>
                    : `Create Album${files.length ? ` (${files.length} photo${files.length > 1 ? "s" : ""})` : ""}`
                  }
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Album grid */}
        {loading ? (
          <div className="album-grid">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonAlbumCard key={i} />)}
          </div>
        ) : albums.length === 0 ? (
          <div className="section-card">
            <div className="empty-state">
              <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
              </svg>
              <p className="empty-title">No albums yet</p>
              <p className="empty-desc">Click <strong>+ New Album</strong> to upload your first photos</p>
            </div>
          </div>
        ) : (
          <>
            <div className="album-grid">
              {albums.map((album) => (
                <div key={album.id} className="album-card" onClick={() => navigate(`/albums/${album.id}`)}>
                  <div className="album-card-img-wrap">
                    {album.cover_url
                      ? <img className="album-card-cover" src={album.cover_url} alt={album.title} loading="lazy" />
                      : <div className="album-card-cover-placeholder">🖼️</div>
                    }
                  </div>
                  <div className="album-card-body">
                    <div className="album-card-header-row">
                      <p className="album-card-title" title={album.title}>{album.title}</p>
                      <span className="album-card-date">
                        {new Date(album.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                    </div>
                    <p className="album-card-meta">{album.image_count} photo{album.image_count !== 1 ? "s" : ""}</p>
                  </div>
                </div>
              ))}
            </div>
            {renderPagination()}
          </>
        )}
      </main>
    </div>
  );
}

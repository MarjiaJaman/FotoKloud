import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Lightbox from "../components/Lightbox";
import ConfirmModal from "../components/ConfirmModal";
import { useToast } from "../hooks/useToast";
import { api } from "../api/client";

export default function AlbumDetailPage() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { addToast } = useToast();

  const [album,       setAlbum]       = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [lbIndex,     setLbIndex]     = useState(null);
  const [uploading,   setUploading]   = useState(false);
  const [confirm,     setConfirm]     = useState({ open: false, type: null, imageId: null });

  const fileInputRef = useRef(null);

  useEffect(() => {
    api.get(`/albums/${id}`)
      .then(({ album }) => setAlbum(album))
      .catch((err) => {
        if (err.status === 401) { localStorage.removeItem("token"); navigate("/login"); }
        else navigate("/albums");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleAddImages = async (e) => {
    const selected = Array.from(e.target.files);
    if (!selected.length) return;

    setUploading(true);
    const formData = new FormData();
    selected.forEach((f) => formData.append("images", f));

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/albums/${id}/images`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Upload failed");
      setAlbum(data.album);
      addToast(`${selected.length} photo${selected.length > 1 ? "s" : ""} added!`, "success");
    } catch (err) {
      addToast(err.message || "Upload failed", "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDeleteImage = async () => {
    const { imageId } = confirm;
    setConfirm({ open: false, type: null, imageId: null });
    try {
      await api.delete(`/albums/${id}/images/${imageId}`);
      setAlbum((prev) => ({
        ...prev,
        images:      prev.images.filter((img) => img.id !== imageId),
        image_count: prev.image_count - 1,
      }));
      if (lbIndex !== null) setLbIndex(null);
      addToast("Photo deleted", "success");
    } catch {
      addToast("Failed to delete photo", "error");
    }
  };

  const handleDeleteAlbum = async () => {
    setConfirm({ open: false, type: null, imageId: null });
    try {
      await api.delete(`/albums/${id}`);
      addToast(`Album "${album.title}" deleted`, "success");
      navigate("/albums");
    } catch {
      addToast("Failed to delete album", "error");
    }
  };

  const openDeleteImage = (e, imageId) => {
    e.stopPropagation();
    setConfirm({ open: true, type: "image", imageId });
  };

  const openDeleteAlbum = () => setConfirm({ open: true, type: "album", imageId: null });

  if (loading) {
    return (
      <div className="page-layout">
        <Navbar />
        <div className="loading-screen" style={{ minHeight: "60vh" }}>
          <span className="spinner spinner-primary" style={{ width: 28, height: 28, borderWidth: 3 }} />
        </div>
      </div>
    );
  }

  const images = album?.images ?? [];

  return (
    <div className="page-layout">
      <Navbar />
      <main className="page-content">
        {/* Header card */}
        <div className="album-detail-header">
          <div className="album-detail-header-left">
            <Link to="/albums" className="album-back-link">
              ← All Albums
            </Link>
            <h1 className="album-detail-title">{album.title}</h1>
            <p className="album-detail-meta">
              {images.length} photo{images.length !== 1 ? "s" : ""}
              {album.created_at && ` · Created ${new Date(album.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`}
            </p>
          </div>
          <div className="album-detail-actions">
            <button
              className="btn btn-outline btn-sm"
              style={{ width: "auto" }}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? <><span className="spinner spinner-primary" /> Uploading…</> : "+ Add Photos"}
            </button>
            <button
              className="btn btn-ghost btn-sm"
              style={{ width: "auto", color: "var(--clr-error)" }}
              onClick={openDeleteAlbum}
            >
              Delete Album
            </button>
          </div>
        </div>

        <input ref={fileInputRef} type="file" accept="image/*" multiple style={{ display: "none" }} onChange={handleAddImages} />

        {/* Image grid */}
        {images.length === 0 ? (
          <div className="section-card">
            <div className="empty-state">
              <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
              </svg>
              <p className="empty-title">No photos yet</p>
              <p className="empty-desc">Click <strong>+ Add Photos</strong> to upload some</p>
              <button className="btn btn-primary" style={{ width: "auto" }} onClick={() => fileInputRef.current?.click()}>
                + Add Photos
              </button>
            </div>
          </div>
        ) : (
          <div className="image-grid">
            {images.map((img, i) => (
              <div key={img.id} className="image-tile" onClick={() => setLbIndex(i)}>
                <img src={img.url} alt={img.filename || `Photo ${i + 1}`} loading="lazy" />
                <div className="image-tile-overlay">
                  <button
                    className="image-tile-delete"
                    onClick={(e) => openDeleteImage(e, img.id)}
                    title="Delete photo"
                  >✕</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Lightbox */}
      {lbIndex !== null && images.length > 0 && (
        <Lightbox images={images} index={lbIndex} onClose={() => setLbIndex(null)} onChange={setLbIndex} />
      )}

      {/* Confirm: delete image */}
      <ConfirmModal
        open={confirm.open && confirm.type === "image"}
        title="Delete Photo?"
        message="This photo will be permanently deleted from the album."
        confirmLabel="Delete Photo"
        onConfirm={handleDeleteImage}
        onCancel={() => setConfirm({ open: false, type: null, imageId: null })}
      />

      {/* Confirm: delete album */}
      <ConfirmModal
        open={confirm.open && confirm.type === "album"}
        title="Delete Album?"
        message={`"${album?.title}" and all its photos will be permanently deleted.`}
        confirmLabel="Delete Album"
        onConfirm={handleDeleteAlbum}
        onCancel={() => setConfirm({ open: false, type: null, imageId: null })}
      />
    </div>
  );
}

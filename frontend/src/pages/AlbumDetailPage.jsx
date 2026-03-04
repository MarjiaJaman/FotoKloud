import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Lightbox from "../components/Lightbox";
import ConfirmModal from "../components/ConfirmModal";
import ShareModal from "../components/ShareModal";
import { useToast } from "../hooks/useToast";
import { api } from "../api/client";
import "./AlbumDetailPage.css";

export default function AlbumDetailPage() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { addToast } = useToast();

  const [album,       setAlbum]       = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [lbIndex,     setLbIndex]     = useState(null);
  const [uploading,   setUploading]   = useState(false);
  const [confirm,     setConfirm]     = useState({ open: false, type: null, imageId: null });
  const [shareOpen,   setShareOpen]   = useState(false);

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

  // permission: "owner" | "edit" | "view"
  const permission = album?.permission ?? "owner";
  const isOwner    = permission === "owner";
  const canEdit    = permission === "owner" || permission === "edit";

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
        <div className="loading-screen detail-loading">
          <span className="spinner spinner-primary detail-loading-spin" />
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
            <div className="detail-shared-title">
              <h1 className="album-detail-title">{album.title}</h1>
              {album.shared && (
                <span className="album-shared-badge detail-shared-inline">
                  Shared with me
                </span>
              )}
            </div>
            <p className="album-detail-meta">
              {images.length} photo{images.length !== 1 ? "s" : ""}
              {album.created_at && ` · Created ${new Date(album.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`}
            </p>
          </div>
          <div className="album-detail-actions">
            {/* Share button — owner only */}
            {isOwner && (
              <button className="btn btn-outline btn-sm detail-action-btn" onClick={() => setShareOpen(true)}>
                🔗 Share
              </button>
            )}
            {/* Add photos — owner or edit permission */}
            {canEdit && (
              <button className="btn btn-outline btn-sm detail-action-btn" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                {uploading ? <><span className="spinner spinner-primary" /> Uploading…</> : "+ Add Photos"}
              </button>
            )}
            {/* Delete album — owner OR edit-permission shared user */}
            {canEdit && (
              <button className="btn btn-ghost btn-sm detail-delete-btn" onClick={openDeleteAlbum}>
                Delete Album
              </button>
            )}
          </div>
        </div>

        {canEdit && (
          <input ref={fileInputRef} type="file" accept="image/*" multiple className="detail-file-input" onChange={handleAddImages} />
        )}

        {/* Image grid */}
        {images.length === 0 ? (
          <div className="section-card">
            <div className="empty-state">
              <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
              </svg>
              <p className="empty-title">No photos yet</p>
              {canEdit ? (
                <>
                  <p className="empty-desc">Click <strong>+ Add Photos</strong> to upload some</p>
                  <button className="btn btn-primary detail-add-empty-btn" onClick={() => fileInputRef.current?.click()}>
                    + Add Photos
                  </button>
                </>
              ) : (
                <p className="empty-desc">This album has no photos yet.</p>
              )}
            </div>
          </div>
        ) : (
          <div className="image-grid">
            {images.map((img, i) => (
              <div key={img.id} className="image-tile" onClick={() => setLbIndex(i)}>
                <img src={img.url} alt={img.filename || `Photo ${i + 1}`} loading="lazy" />
                {canEdit && (
                  <div className="image-tile-overlay">
                    <button
                      className="image-tile-delete"
                      onClick={(e) => openDeleteImage(e, img.id)}
                      title="Delete photo"
                    >✕</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Lightbox */}
      {lbIndex !== null && images.length > 0 && (
        <Lightbox images={images} index={lbIndex} onClose={() => setLbIndex(null)} onChange={setLbIndex} />
      )}

      {/* Share modal — owner only */}
      <ShareModal open={shareOpen} albumId={id} onClose={() => setShareOpen(false)} />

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

import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { SkeletonAlbumCard } from "../components/Skeleton";
import { useToast } from "../hooks/useToast";
import { api } from "../api/client";
import "./SharedAlbumsPage.css";

const LIMIT = 12;

export default function SharedAlbumsPage() {
  const navigate     = useNavigate();
  const { addToast } = useToast();

  const [albums,     setAlbums]     = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total_pages: 1, total: 0 });
  const [loading,    setLoading]    = useState(true);

  const fetchAlbums = useCallback((page = 1) => {
    setLoading(true);
    api.get(`/albums/shared?page=${page}&limit=${LIMIT}`)
      .then(({ albums, pagination }) => {
        setAlbums(albums);
        setPagination(pagination);
      })
      .catch((err) => {
        if (err.status === 401) { localStorage.removeItem("token"); navigate("/login"); }
        else addToast("Failed to load shared albums", "error");
      })
      .finally(() => setLoading(false));
  }, [navigate, addToast]);

  useEffect(() => { fetchAlbums(1); }, [fetchAlbums]);

  const goToPage = (page) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    fetchAlbums(page);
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
      <div className="pagination">
        <button className="pagination-btn" onClick={() => goToPage(page - 1)} disabled={page <= 1} aria-label="Previous">‹</button>
        {deduped.map((p, i) =>
          p === "…" ? (
            <span key={`e-${i}`} className="albums-ellipsis">…</span>
          ) : (
            <button key={p} className={`pagination-btn${p === page ? " active" : ""}`} onClick={() => p !== page && goToPage(p)} disabled={p === page}>{p}</button>
          )
        )}
        <button className="pagination-btn" onClick={() => goToPage(page + 1)} disabled={page >= total_pages} aria-label="Next">›</button>
      </div>
    );
  };

  return (
    <div className="page-layout">
      <Navbar />
      <main className="page-content">
        {/* Header */}
        <div className="albums-header">
          <div className="albums-title-group">
            <div className="shared-page-title-row">
              <h1 className="albums-page-title">Shared with me</h1>
              <span className="shared-page-badge">
                <svg viewBox="0 0 16 16" fill="currentColor" width="13" height="13">
                  <path d="M13.5 1a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM11 2.5a2.5 2.5 0 1 1 .603 1.628l-6.718 3.12a2.499 2.499 0 0 1 0 1.504l6.718 3.12a2.5 2.5 0 1 1-.488.876l-6.718-3.12a2.5 2.5 0 1 1 0-3.256l6.718-3.12A2.5 2.5 0 0 1 11 2.5z"/>
                </svg>
                Shared
              </span>
            </div>
            {!loading && (
              <p className="albums-subtitle">
                {pagination.total > 0
                  ? `${pagination.total} album${pagination.total !== 1 ? "s" : ""} shared with you`
                  : "No albums have been shared with you yet"}
              </p>
            )}
          </div>
        </div>

        {/* Album grid */}
        {loading ? (
          <div className="album-grid">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonAlbumCard key={i} />)}
          </div>
        ) : albums.length === 0 ? (
          <div className="section-card">
            <div className="empty-state">
              <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
                <polyline points="16 6 12 2 8 6"/>
                <line x1="12" y1="2" x2="12" y2="15"/>
              </svg>
              <p className="empty-title">Nothing shared yet</p>
              <p className="empty-desc">When someone shares an album with you, it will appear here.</p>
            </div>
          </div>
        ) : (
          <>
            <div className="album-grid">
              {albums.map((album) => (
                <div key={album.id} className="album-card" onClick={() => navigate(`/albums/${album.id}`)}>
                  {/* Cover image area */}
                  <div className="album-card-img-wrap">
                    {album.cover_url
                      ? <img className="album-card-cover" src={album.cover_url} alt={album.title} loading="lazy" />
                      : (
                        <div className="album-card-cover-placeholder">
                          <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="4" y="4" width="40" height="40" rx="6"/>
                            <circle cx="16" cy="18" r="4"/>
                            <path d="M4 36l10-10 8 8 6-6 16 12"/>
                          </svg>
                        </div>
                      )
                    }
                    <div className="album-card-overlay" />
                    {/* Photo count pill */}
                    <span className="album-card-count-pill">
                      <svg viewBox="0 0 16 16" fill="currentColor" width="11" height="11"><path d="M6 2a1 1 0 0 0-1 1H3a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2a1 1 0 0 0-1-1H6zm2 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/></svg>
                      {album.image_count}
                    </span>
                    {/* Sharer info + permission badge */}
                    <div className="album-shared-info">
                      <div
                        className="album-shared-avatar"
                        title={album.shared_by?.name}
                        onClick={(e) => { e.stopPropagation(); if (album.shared_by?.id) navigate(`/user/${album.shared_by.id}`); }}
                        style={{ cursor: "pointer" }}
                      >
                        {album.shared_by?.avatar_url
                          ? <img src={album.shared_by.avatar_url} alt={album.shared_by.name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%", display: "block" }} />
                          : (album.shared_by?.name
                              ? album.shared_by.name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()
                              : "?")}
                        {/* Mini profile popover */}
                        {album.shared_by && (
                          <div className="sharer-popover">
                            <div className="sharer-popover-avatar">
                              {album.shared_by.name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                            </div>
                          </div>
                        )}
                      </div>
                      <span className={`shared-perm-badge shared-perm-badge--${album.permission}`}>
                        {album.permission === "edit" ? "✏ Can edit" : "👁 View only"}
                      </span>
                    </div>
                  </div>

                  {/* Card body */}
                  <div className="album-card-body">
                    <p className="album-card-title" title={album.title}>{album.title}</p>
                    <div className="album-card-footer-row">
                      <span className="album-card-meta">
                        {album.image_count} photo{album.image_count !== 1 ? "s" : ""}
                      </span>
                      <span className="album-card-date">
                        {new Date(album.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {renderPagination()}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

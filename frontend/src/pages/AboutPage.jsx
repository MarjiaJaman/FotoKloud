import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./StaticPage.css";

export default function AboutPage() {
  return (
    <div className="page-layout">
      <Navbar />
      <main className="page-content page-content-narrow">

        <div className="static-page-hero">
          <div className="static-page-hero-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="26" height="26">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <h1 className="static-page-hero-title">About Us</h1>
          <p className="static-page-hero-sub">
            We built FotoKloud to give everyone a beautiful, secure place to preserve and share their most precious memories.
          </p>
        </div>

        <div className="static-info-grid">
          <div className="static-info-card">
            <div className="static-info-card-value">2024</div>
            <div className="static-info-card-label">Founded</div>
          </div>
          <div className="static-info-card">
            <div className="static-info-card-value">10K+</div>
            <div className="static-info-card-label">Happy Users</div>
          </div>
          <div className="static-info-card">
            <div className="static-info-card-value">1M+</div>
            <div className="static-info-card-label">Photos Stored</div>
          </div>
          <div className="static-info-card">
            <div className="static-info-card-value">99.9%</div>
            <div className="static-info-card-label">Uptime</div>
          </div>
        </div>

        <div className="static-section" style={{ marginTop: "1.25rem" }}>
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            Our Story
          </h2>
          <p>
            FotoKloud was born from a simple idea: your photos deserve better than a cluttered camera roll. We wanted to build a platform where memories are organised, beautifully presented, and easy to share with the people who matter most.
          </p>
          <p>
            Our team of passionate developers and designers came together to craft an experience that feels effortless — from uploading your first album to sharing a collection with friends and family across the globe.
          </p>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            Our Mission
          </h2>
          <p>
            We believe every photograph tells a story worth preserving. Our mission is to provide a fast, secure, and beautifully designed platform that makes organising and sharing photo albums a joy — not a chore.
          </p>
          <p>
            Privacy and security are at the heart of everything we do. Your memories stay yours — we never sell your data or use your photos for advertising.
          </p>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            Our Values
          </h2>
          <ul>
            <li><strong>Privacy first —</strong> Your photos and personal data are never shared or sold.</li>
            <li><strong>Simplicity —</strong> We obsess over making every interaction feel easy and natural.</li>
            <li><strong>Reliability —</strong> We maintain high uptime so your memories are always accessible.</li>
            <li><strong>Community —</strong> Sharing should be joyful — we make it seamless to share with loved ones.</li>
          </ul>
        </div>

      </main>
      <Footer />
    </div>
  );
}

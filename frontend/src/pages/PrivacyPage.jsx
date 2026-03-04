import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./StaticPage.css";

export default function PrivacyPage() {
  return (
    <div className="page-layout">
      <Navbar />
      <main className="page-content page-content-narrow">

        <div className="static-page-hero">
          <div className="static-page-hero-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="26" height="26">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <h1 className="static-page-hero-title">Privacy Policy</h1>
          <p className="static-page-hero-sub">
            Your privacy matters deeply to us. This policy explains how we collect, use, and protect your personal information.
          </p>
        </div>

        <p className="static-updated">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Last updated: March 2025
        </p>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            Information We Collect
          </h2>
          <p>We collect the following information when you use FotoKloud:</p>
          <ul>
            <li><strong>Account information</strong> — your name and email address when you register.</li>
            <li><strong>Photos and albums</strong> — the images and albums you upload to the platform.</li>
            <li><strong>Usage data</strong> — how you interact with the app to help us improve the experience.</li>
            <li><strong>Device information</strong> — browser type and version for compatibility purposes.</li>
          </ul>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            How We Use Your Information
          </h2>
          <p>We use your information solely to provide and improve the FotoKloud service:</p>
          <ul>
            <li>To authenticate you and keep your account secure.</li>
            <li>To store and serve your photos and albums.</li>
            <li>To enable album sharing with other users you choose.</li>
            <li>To send important service notifications (security alerts, updates).</li>
            <li>To diagnose technical issues and improve platform performance.</li>
          </ul>
          <p>We <strong>never</strong> sell your personal data or use your photos for advertising.</p>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            Data Security
          </h2>
          <p>
            We take data security seriously. All photos are stored using industry-standard object storage with access controls. Your password is hashed using bcrypt and never stored in plain text. All data is transmitted over HTTPS.
          </p>
          <p>
            While we implement strong security measures, no system is entirely risk-free. We encourage you to use a strong, unique password and to keep your login credentials private.
          </p>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Sharing Your Data
          </h2>
          <p>
            We do not share your personal information with third parties except in the following limited circumstances:
          </p>
          <ul>
            <li>When required by law or a valid legal process.</li>
            <li>To protect the rights and safety of FotoKloud users.</li>
            <li>With service providers who help us operate the platform (under strict confidentiality agreements).</li>
          </ul>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
            Your Rights
          </h2>
          <p>You have full control over your data. You may at any time:</p>
          <ul>
            <li>Access and update your account information from the Profile page.</li>
            <li>Delete individual photos or entire albums.</li>
            <li>Request complete deletion of your account and all associated data by contacting us.</li>
          </ul>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            Contact
          </h2>
          <p>If you have any questions about this Privacy Policy, please contact us at <strong>privacy@fotokloud.app</strong>.</p>
        </div>

      </main>
      <Footer />
    </div>
  );
}

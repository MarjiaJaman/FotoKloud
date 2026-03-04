import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./StaticPage.css";

export default function CookiePolicyPage() {
  return (
    <div className="page-layout">
      <Navbar />
      <main className="page-content page-content-narrow">

        <div className="static-page-hero">
          <div className="static-page-hero-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="26" height="26">
              <circle cx="12" cy="12" r="10"/>
              <circle cx="8"  cy="9"  r="1" fill="currentColor"/>
              <circle cx="15" cy="8"  r="1" fill="currentColor"/>
              <circle cx="14" cy="15" r="1" fill="currentColor"/>
              <circle cx="9"  cy="14" r="1" fill="currentColor"/>
            </svg>
          </div>
          <h1 className="static-page-hero-title">Cookie Policy</h1>
          <p className="static-page-hero-sub">
            This policy explains how FotoKloud uses cookies and similar technologies when you visit our platform.
          </p>
        </div>

        <p className="static-updated">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Last updated: March 2025
        </p>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            What Are Cookies?
          </h2>
          <p>
            Cookies are small text files placed on your device when you visit a website. They help websites remember your preferences, keep you logged in, and understand how you use the service.
          </p>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            Cookies We Use
          </h2>
          <p>FotoKloud uses a minimal set of cookies to operate the service:</p>
          <ul>
            <li>
              <strong>Authentication token (localStorage)</strong> — We store a JSON Web Token in your browser's localStorage to keep you securely logged in across sessions. This is essential for the service to function.
            </li>
            <li>
              <strong>User preferences (localStorage)</strong> — We store your display name and avatar URL locally so the interface loads instantly without an additional network request.
            </li>
          </ul>
          <p>
            We do <strong>not</strong> use third-party tracking cookies, advertising cookies, or analytics cookies that monitor your behaviour across other websites.
          </p>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/></svg>
            Essential vs. Optional Cookies
          </h2>
          <ul>
            <li>
              <strong>Essential</strong> — The authentication token is strictly necessary for the service. Without it, you cannot remain logged in.
            </li>
            <li>
              <strong>Optional</strong> — Preference data (name, avatar) improves performance but is not required. You can clear it via your browser's developer tools at any time without losing functionality.
            </li>
          </ul>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            Managing Cookies
          </h2>
          <p>
            You can manage or delete stored data at any time through your browser settings or developer tools (Application → Local Storage). Clearing the authentication token will log you out of FotoKloud.
          </p>
          <p>
            Most browsers also let you block cookies entirely, though this may prevent you from signing in to the service.
          </p>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            Questions?
          </h2>
          <p>If you have any questions about our cookie usage, contact us at <strong>privacy@fotokloud.app</strong>.</p>
        </div>

      </main>
      <Footer />
    </div>
  );
}

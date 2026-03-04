import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./StaticPage.css";

export default function TermsPage() {
  return (
    <div className="page-layout">
      <Navbar />
      <main className="page-content page-content-narrow">

        <div className="static-page-hero">
          <div className="static-page-hero-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="26" height="26">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
          </div>
          <h1 className="static-page-hero-title">Terms of Service</h1>
          <p className="static-page-hero-sub">
            Please read these terms carefully before using FotoKloud. By using our service, you agree to be bound by these terms.
          </p>
        </div>

        <p className="static-updated">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Last updated: March 2025
        </p>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            Acceptance of Terms
          </h2>
          <p>
            By creating an account or using FotoKloud, you agree to these Terms of Service and our Privacy Policy. If you do not agree to these terms, please do not use the service.
          </p>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            Your Account
          </h2>
          <p>You are responsible for maintaining the confidentiality of your account credentials. You must:</p>
          <ul>
            <li>Provide accurate and complete information when registering.</li>
            <li>Keep your password secure and not share it with others.</li>
            <li>Notify us immediately of any unauthorised use of your account.</li>
            <li>Be at least 13 years of age to use FotoKloud.</li>
          </ul>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            Acceptable Use
          </h2>
          <p>You may use FotoKloud to store and share personal photographs. You agree not to:</p>
          <ul>
            <li>Upload content that is illegal, harmful, or infringes on the rights of others.</li>
            <li>Use the platform to distribute spam or malware.</li>
            <li>Attempt to gain unauthorised access to other users' accounts or data.</li>
            <li>Use automated tools to scrape or download content at scale.</li>
            <li>Upload content that violates the privacy or dignity of others.</li>
          </ul>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            Your Content
          </h2>
          <p>
            You retain full ownership of the photos and albums you upload to FotoKloud. By uploading content, you grant us a limited licence to store and serve it solely for the purpose of providing the service to you.
          </p>
          <p>
            We do not claim ownership of your content and will never use it for commercial purposes without your explicit consent.
          </p>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
            Termination
          </h2>
          <p>
            We reserve the right to suspend or terminate accounts that violate these terms. You may delete your account at any time by contacting us. Upon termination, your data will be permanently removed within 30 days.
          </p>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            Limitation of Liability
          </h2>
          <p>
            FotoKloud is provided "as is". We make no warranties, express or implied, and shall not be liable for any indirect, incidental, or consequential damages arising from your use of the service.
          </p>
        </div>

        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            Contact
          </h2>
          <p>Questions about these Terms? Contact us at <strong>legal@fotokloud.app</strong>.</p>
        </div>

      </main>
      <Footer />
    </div>
  );
}

import { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./StaticPage.css";

const TOPICS = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
    ),
    title: "Uploading Photos",
    desc: "Learn how to upload and organise your photos into albums.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
    ),
    title: "Sharing Albums",
    desc: "Share albums with friends and control view or edit permissions.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
    ),
    title: "Managing Your Account",
    desc: "Update your profile, change your name, or update your avatar.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
    ),
    title: "Security & Password",
    desc: "Reset your password and keep your account safe.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
    ),
    title: "Deleting Content",
    desc: "Remove individual photos, albums, or your entire account.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
    ),
    title: "Troubleshooting",
    desc: "Fix common issues like upload errors or login problems.",
  },
];

const FAQS = [
  {
    q: "How do I create my first album?",
    a: "Go to the Albums page and click the \"New Album\" button. Give your album a title, optionally upload some photos, and click Create. You can always add more photos later.",
  },
  {
    q: "How do I share an album with someone?",
    a: "Open the album you want to share, then click the share icon or the Share button. Enter the email address of the person you want to share with, choose their permission (View only or Can edit), and confirm.",
  },
  {
    q: "Can I change who can edit a shared album?",
    a: "Yes. Open the album, go to the sharing settings, and you can update the permission level or remove access for any shared user at any time.",
  },
  {
    q: "What image formats are supported?",
    a: "FotoKloud supports JPEG, PNG, WebP, and GIF image formats. Each file must be under 10 MB.",
  },
  {
    q: "How do I reset my password?",
    a: "On the login page, click \"Forgot password\". Enter your email address and we'll send you a link to reset your password. The link expires after 1 hour.",
  },
  {
    q: "How do I delete my account?",
    a: "To permanently delete your account and all your photos, please contact us at support@fotokloud.app. Your data will be removed within 30 days.",
  },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="faq-item">
      <button className="faq-question" onClick={() => setOpen((o) => !o)}>
        {q}
        <svg className={`faq-chevron${open ? " open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>
      {open && <div className="faq-answer">{a}</div>}
    </div>
  );
}

export default function HelpCenterPage() {
  const [query, setQuery] = useState("");

  const filteredFaqs = FAQS.filter(
    (f) => f.q.toLowerCase().includes(query.toLowerCase()) || f.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="page-layout">
      <Navbar />
      <main className="page-content page-content-narrow">

        <div className="static-page-hero">
          <div className="static-page-hero-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="26" height="26">
              <circle cx="12" cy="12" r="10"/>
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
          </div>
          <h1 className="static-page-hero-title">Help Center</h1>
          <p className="static-page-hero-sub">
            Find answers to common questions or browse guides to get the most out of FotoKloud.
          </p>
        </div>

        {/* Search */}
        <div className="help-search-wrap">
          <svg className="help-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className="help-search-input"
            type="text"
            placeholder="Search for answers…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {/* Topics */}
        {!query && (
          <div className="static-section">
            <h2 className="static-section-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M4 6h16M4 12h16M4 18h7"/></svg>
              Browse Topics
            </h2>
            <div className="help-topics">
              {TOPICS.map((t) => (
                <div key={t.title} className="help-topic-card">
                  <div className="help-topic-icon">{t.icon}</div>
                  <p className="help-topic-title">{t.title}</p>
                  <p className="help-topic-desc">{t.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FAQs */}
        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            {query ? `Results for "${query}"` : "Frequently Asked Questions"}
          </h2>
          {filteredFaqs.length > 0 ? (
            <div className="faq-list">
              {filteredFaqs.map((f) => <FaqItem key={f.q} q={f.q} a={f.a} />)}
            </div>
          ) : (
            <p style={{ color: "var(--clr-muted)", fontSize: ".9375rem" }}>
              No results found. Try a different search term or <a href="/contact" className="link">contact us</a>.
            </p>
          )}
        </div>

        {/* Still need help */}
        <div className="static-section">
          <h2 className="static-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            Still Need Help?
          </h2>
          <p>
            Can't find what you're looking for? Our support team is here to help. Reach out at <strong>support@fotokloud.app</strong> and we'll get back to you within 24 hours.
          </p>
        </div>

      </main>
      <Footer />
    </div>
  );
}

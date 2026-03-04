import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastProvider } from "./components/Toast";

import LoginPage           from "./pages/LoginPage";
import RegisterPage        from "./pages/RegisterPage";
import ForgotPasswordPage  from "./pages/ForgotPasswordPage";
import ResetPasswordPage   from "./pages/ResetPasswordPage";
import ProfilePage         from "./pages/ProfilePage";
import AlbumsPage          from "./pages/AlbumsPage";
import AlbumDetailPage     from "./pages/AlbumDetailPage";
import SharedAlbumsPage    from "./pages/SharedAlbumsPage";
import UserProfilePage     from "./pages/UserProfilePage";
import AboutPage           from "./pages/AboutPage";
import ContactPage         from "./pages/ContactPage";
import PrivacyPage         from "./pages/PrivacyPage";
import TermsPage           from "./pages/TermsPage";
import CookiePolicyPage    from "./pages/CookiePolicyPage";
import HelpCenterPage      from "./pages/HelpCenterPage";
import ProtectedRoute      from "./components/ProtectedRoute";

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"           element={<LoginPage />} />
          <Route path="/register"        element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password"  element={<ResetPasswordPage />} />
          <Route path="/about"           element={<AboutPage />} />
          <Route path="/contact"         element={<ContactPage />} />
          <Route path="/privacy"         element={<PrivacyPage />} />
          <Route path="/terms"           element={<TermsPage />} />
          <Route path="/cookies"         element={<CookiePolicyPage />} />
          <Route path="/help"            element={<HelpCenterPage />} />
          <Route path="/profile"         element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/albums"          element={<ProtectedRoute><AlbumsPage /></ProtectedRoute>} />
          <Route path="/shared"          element={<ProtectedRoute><SharedAlbumsPage /></ProtectedRoute>} />
          <Route path="/albums/:id"      element={<ProtectedRoute><AlbumDetailPage /></ProtectedRoute>} />
          <Route path="/user/:userId"    element={<ProtectedRoute><UserProfilePage /></ProtectedRoute>} />
          <Route path="*"                element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}


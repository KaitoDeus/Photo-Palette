import React from "react";
import {
  BrowserRouter as Router,
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import DisclaimerModal from "./components/common/DisclaimerModal";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import GalleryPage from "./pages/GalleryPage";
import FrameLibraryPage from "./pages/FrameLibraryPage";
import CampaignsPage from "./pages/CampaignsPage";
import ContactPage from "./pages/ContactPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import SharePage from "./pages/SharePage";

// Admin CMS
import { AuthProvider } from "./features/admin/context/AuthContext";
import { AdminProvider } from "./features/admin/context/AdminContext";
import { AdminLayout } from "./features/admin/components/AdminLayout";
import { AdminRouteGuard } from "./features/admin/components/AdminRouteGuard";
import { AdminLoginPage } from "./features/admin/pages/AdminLoginPage";
import { AdminDashboardPage } from "./features/admin/pages/AdminDashboardPage";
import { AdminFramesPage } from "./features/admin/pages/AdminFramesPage";
import { AdminBranchesPage } from "./features/admin/pages/AdminBranchesPage";
import { AdminConceptsPage } from "./features/admin/pages/AdminConceptsPage";
import { AdminCampaignsPage } from "./features/admin/pages/AdminCampaignsPage";
import { AdminBookingsPage } from "./features/admin/pages/AdminBookingsPage";
import { AdminSettingsPage } from "./features/admin/pages/AdminSettingsPage";

const UserLayout: React.FC = () => {
  return (
    <div className="min-h-screen overflow-x-clip font-sans flex flex-col bg-paper text-ink pt-0 md:pt-16 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <Navbar />
      <DisclaimerModal />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AdminProvider>
        <Router>
          <Routes>
            {/* Public User Pages */}
            <Route element={<UserLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/frames" element={<FrameLibraryPage />} />
              <Route path="/campaigns" element={<CampaignsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route
                path="/photobooth"
                element={<Navigate to="/#photobooth" replace />}
              />
            </Route>

            {/* Standalone Share Page (Mobile QR Scan — outside DisclaimerModal) */}
            <Route path="/share/:id" element={<SharePage />} />

            {/* Admin Auth Route */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Admin Protected CMS Routes */}
            <Route
              path="/admin"
              element={
                <AdminRouteGuard>
                  <AdminLayout />
                </AdminRouteGuard>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="frames" element={<AdminFramesPage />} />
              <Route path="branches" element={<AdminBranchesPage />} />
              <Route path="concepts" element={<AdminConceptsPage />} />
              <Route path="campaigns" element={<AdminCampaignsPage />} />
              <Route path="bookings" element={<AdminBookingsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AdminProvider>
    </AuthProvider>
  );
};

export default App;

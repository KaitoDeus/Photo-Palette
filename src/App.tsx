import React, { Suspense } from "react";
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
import { I18nProvider } from "./i18n/I18nContext";
import { AuthProvider } from "./features/admin/context/AuthContext";
import { AdminProvider } from "./features/admin/context/AdminContext";
import { AdminRouteGuard } from "./features/admin/components/AdminRouteGuard";

// Lazy-loaded public & standalone routes for smaller initial LCP bundle
const AboutPage = React.lazy(() => import("./pages/AboutPage"));
const GalleryPage = React.lazy(() => import("./pages/GalleryPage"));
const FrameLibraryPage = React.lazy(() => import("./pages/FrameLibraryPage"));
const CampaignsPage = React.lazy(() => import("./pages/CampaignsPage"));
const ContactPage = React.lazy(() => import("./pages/ContactPage"));
const PrivacyPolicyPage = React.lazy(() => import("./pages/PrivacyPolicyPage"));
const SharePage = React.lazy(() => import("./pages/SharePage"));

// Lazy-loaded Admin CMS bundle
const AdminLayout = React.lazy(() =>
  import("./features/admin/components/AdminLayout").then((m) => ({
    default: m.AdminLayout,
  })),
);
const AdminLoginPage = React.lazy(() =>
  import("./features/admin/pages/AdminLoginPage").then((m) => ({
    default: m.AdminLoginPage,
  })),
);
const AdminDashboardPage = React.lazy(() =>
  import("./features/admin/pages/AdminDashboardPage").then((m) => ({
    default: m.AdminDashboardPage,
  })),
);
const AdminFramesPage = React.lazy(() =>
  import("./features/admin/pages/AdminFramesPage").then((m) => ({
    default: m.AdminFramesPage,
  })),
);
const AdminBranchesPage = React.lazy(() =>
  import("./features/admin/pages/AdminBranchesPage").then((m) => ({
    default: m.AdminBranchesPage,
  })),
);
const AdminConceptsPage = React.lazy(() =>
  import("./features/admin/pages/AdminConceptsPage").then((m) => ({
    default: m.AdminConceptsPage,
  })),
);
const AdminCampaignsPage = React.lazy(() =>
  import("./features/admin/pages/AdminCampaignsPage").then((m) => ({
    default: m.AdminCampaignsPage,
  })),
);
const AdminBookingsPage = React.lazy(() =>
  import("./features/admin/pages/AdminBookingsPage").then((m) => ({
    default: m.AdminBookingsPage,
  })),
);
const AdminSettingsPage = React.lazy(() =>
  import("./features/admin/pages/AdminSettingsPage").then((m) => ({
    default: m.AdminSettingsPage,
  })),
);

const RouteFallback: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-paper">
    <div className="w-6 h-6 rounded-full border-2 border-rule border-t-accent animate-spin" />
  </div>
);

const UserLayout: React.FC = () => {
  return (
    <div className="min-h-screen overflow-x-clip font-sans flex flex-col bg-paper text-ink pt-0 md:pt-16 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <Navbar />
      <DisclaimerModal />
      <main className="flex-grow">
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <I18nProvider>
      <AuthProvider>
        <AdminProvider>
          <Router>
            <Suspense fallback={<RouteFallback />}>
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
                  <Route
                    index
                    element={<Navigate to="/admin/dashboard" replace />}
                  />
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
            </Suspense>
          </Router>
        </AdminProvider>
      </AuthProvider>
    </I18nProvider>
  );
};

export default App;

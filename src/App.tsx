import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { AdminGuard } from "./components/AdminGuard";
import { useAuth } from "./hooks/useAuth";
import { PortfolioPage } from "./pages/PortfolioPage";
import { AdminCertificates } from "./pages/admin/AdminCertificates";
import { AdminJourney } from "./pages/admin/AdminJourney";
import { AdminLayout } from "./pages/admin/AdminLayout";
import { AdminLoginPage } from "./pages/admin/AdminLoginPage";
import { AdminOverview } from "./pages/admin/AdminOverview";
import { AdminProfile } from "./pages/admin/AdminProfile";
import { AdminProjects } from "./pages/admin/AdminProjects";
import { AdminPreview } from "./pages/admin/AdminPreview";

export default function App() {
  const auth = useAuth();

  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <Routes>
          <Route path="/" element={<PortfolioPage />} />
          <Route path="/admin/login" element={<AdminLoginPage auth={auth} />} />
          <Route
            path="/admin"
            element={
              <AdminGuard auth={auth}>
                <AdminLayout auth={auth} />
              </AdminGuard>
            }
          >
            <Route index element={<AdminOverview />} />
            <Route path="profile" element={<AdminProfile />} />
            <Route path="projects" element={<AdminProjects />} />
            <Route path="journey" element={<AdminJourney />} />
            <Route path="certificates" element={<AdminCertificates />} />
            <Route path="preview" element={<AdminPreview />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </MotionConfig>
  );
}

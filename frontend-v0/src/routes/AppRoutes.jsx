import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import MainLayout from '../layouts/MainLayout';
import LoginPage from '../pages/Login/LoginPage';
import ResourcesPage from '../pages/Resources/ResourcesPage';
import BookingPage from '../pages/Booking/BookingPage';
import ReservationsPage from '../pages/Reservations/ReservationsPage';
import LandingPage from '../pages/public/LandingPage';
import StudentDashboard from '../pages/student/StudentDashboard';
import StudentNotifications from '../pages/student/StudentNotifications';
import AdminApp from '../pages/admin/AdminApp';
import { isAdminRole } from '../utils/roles';

function RequireUser() {
  const { user } = useApp();
  const location = useLocation();
  return user ? <Outlet /> : <Navigate to="/connexion" replace state={{ from: location }} />;
}
function RequireAdmin() {
  const { user } = useApp();
  const location = useLocation();
  return isAdminRole(user?.role) ? <Outlet /> : user ? <Navigate to="/dashboard" replace /> : <Navigate to="/connexion" replace state={{ from: location }} />;
}
function LandingOrApp() {
  const { user } = useApp();
  return user ? <Navigate to={isAdminRole(user.role) ? '/admin/dashboard' : '/dashboard'} replace /> : <LandingPage />;
}
function ResourceAlias() {
  const location = useLocation();
  const resourceId = location.pathname.split('/').pop();
  return <Navigate to={`/ressources/${resourceId}${location.search}`} replace />;
}
function ResourceCatalogAlias() {
  const location = useLocation();
  return <Navigate to={`/ressources${location.search}`} replace />;
}

export default function AppRoutes() {
  return <Routes>
    <Route path="/" element={<LandingOrApp />} />
    <Route path="/connexion" element={<LoginPage />} />
    <Route path="/login" element={<Navigate to="/connexion" replace />} />
    <Route path="/inscription" element={<LoginPage register />} />
    <Route path="/register" element={<Navigate to="/inscription" replace />} />
    <Route element={<RequireUser />}><Route element={<MainLayout />}>
      <Route path="/dashboard" element={<StudentDashboard />} />
      <Route path="/ressources" element={<ResourcesPage />} />
      <Route path="/ressources/:id" element={<BookingPage />} />
      <Route path="/reservations" element={<ReservationsPage />} />
      <Route path="/notifications" element={<StudentNotifications />} />
      <Route path="/resources" element={<ResourceCatalogAlias />} />
      <Route path="/resources/:id" element={<ResourceAlias />} />
    </Route></Route>
    <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
    <Route element={<RequireAdmin />}><Route path="/admin/*" element={<AdminApp />} /></Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}

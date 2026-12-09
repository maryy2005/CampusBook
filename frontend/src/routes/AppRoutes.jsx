import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import MainLayout from '../layouts/MainLayout';
import LoginPage from '../pages/Login/LoginPage';
import ResourcesPage from '../pages/Resources/ResourcesPage';
import BookingPage from '../pages/Booking/BookingPage';
import ReservationsPage from '../pages/Reservations/ReservationsPage';

/** Demo guard only. Real access control must be enforced by the backend. */
function RequireUser() {
  const { user } = useApp();
  const location = useLocation();
  return user ? <Outlet /> : <Navigate to="/connexion" replace state={{ from: location }} />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/connexion" element={<LoginPage />} />
      <Route path="/inscription" element={<LoginPage register />} />
      <Route element={<RequireUser />}>
        <Route element={<MainLayout />}>
          <Route path="/ressources" element={<ResourcesPage />} />
          <Route path="/ressources/:id" element={<BookingPage />} />
          <Route path="/reservations" element={<ReservationsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/ressources" replace />} />
    </Routes>
  );
}

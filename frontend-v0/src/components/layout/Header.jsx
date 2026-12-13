import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from '../common/Logo';
import ServiceStatus from './ServiceStatus';
import UserMenu from './UserMenu';

export default function Header() {
  const { pathname } = useLocation();
  const onResources = pathname.startsWith('/ressources');
  const onNotifications = pathname.startsWith('/notifications');
  return (
    <header className="header">
      <Link to="/ressources" aria-label="CampusBook, accueil"><Logo /></Link>
      <nav className="nav" aria-label="Navigation principale">
        <NavLink to="/dashboard">Accueil</NavLink>
        <NavLink to="/ressources" className={onResources ? 'active' : ''}>Ressources</NavLink>
        <NavLink to="/reservations">Mes réservations</NavLink>
        <NavLink to="/notifications" className={onNotifications ? 'active' : ''}>Notifications</NavLink>
      </nav>
      <div className="header__right">
        <ServiceStatus />
        <UserMenu />
      </div>
    </header>
  );
}

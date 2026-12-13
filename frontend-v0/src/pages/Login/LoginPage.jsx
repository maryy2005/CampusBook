import { Navigate, useLocation } from 'react-router-dom';
import Logo from '../../components/common/Logo';
import AuthForm from './AuthForm';
import { useApp } from '../../context/AppContext';
import { isAdminRole } from '../../utils/roles';
import './login.css';

export default function LoginPage({ register = false }) {
  const { user } = useApp();
  const from = useLocation().state?.from;
  if (user) return <Navigate to={register ? '/dashboard' : from ? `${from.pathname}${from.search}` : isAdminRole(user.role) ? '/admin/dashboard' : '/dashboard'} replace state={register ? { accountCreated: true } : undefined} />;

  return (
    <main className="auth">
      <section className="auth__hero">
        <Logo inverted />
        <div className="auth__pitch">
          <h1>Salles, équipements<br />et kits de labo.<br />Réservés en un clic.</h1>
          <p>Parcourez les ressources de votre campus, réservez un créneau et suivez vos demandes depuis votre espace.</p>
        </div>
        <p className="auth__footer">Projet Systèmes Répartis et Distribués · 2026</p>
      </section>
      <section className="auth__panel">
        <AuthForm key={String(register)} register={register} />
      </section>
    </main>
  );
}

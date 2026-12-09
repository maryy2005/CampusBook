import { Navigate, useLocation } from 'react-router-dom';
import Logo from '../../components/common/Logo';
import AuthForm from './AuthForm';
import { useApp } from '../../context/AppContext';
import './login.css';

export default function LoginPage({ register = false }) {
  const { user } = useApp();
  const from = useLocation().state?.from;
  if (user) return <Navigate to={from ? `${from.pathname}${from.search}` : '/ressources'} replace />;

  return (
    <main className="auth">
      <section className="auth__hero">
        <Logo inverted />
        <div className="auth__pitch">
          <h1>Salles, équipements<br />et kits de labo.<br />Réservés en un clic.</h1>
          <p>Vérifiez la disponibilité en direct, réservez votre créneau et recevez la confirmation automatiquement.</p>
        </div>
        <p className="auth__footer">Projet Systèmes Répartis et Distribués · 2026</p>
      </section>
      <section className="auth__panel">
        <AuthForm key={String(register)} register={register} />
      </section>
    </main>
  );
}

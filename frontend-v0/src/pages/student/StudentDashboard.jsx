import { ArrowRight, Bell, CalendarDays, Check, Clock3, Plus, Sparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAsync } from '../../hooks/useAsync';
import { reservationService } from '../../services/reservationService';
import { minutesToTime } from '../../utils/adminTime';
import { today } from '../../utils/time';
import StateMessage from '../../components/common/StateMessage';
import { useState } from 'react';

export default function StudentDashboard() {
  const { user } = useApp();
  const accountCreated = useLocation().state?.accountCreated;
  const { data, loading } = useAsync(() => reservationService.list(), []);
  const [activeTab, setActiveTab] = useState('À venir');
  const reservations = data || [];
  const upcoming = reservations.filter((item) => item.status !== 'CANCELLED' && item.date >= today());
  const filtered = activeTab === 'Historique' ? reservations.filter((item) => item.status === 'CANCELLED' || item.date < today()) : upcoming;
  const firstName = user?.firstName || 'Amine';
  const approved = reservations.filter((item) => item.status !== 'CANCELLED' && item.notification !== 'QUEUED').length;
  return <main className="student-dashboard"><section className="student-welcome"><div><span className="overline">VOTRE ESPACE CAMPUSBOOK</span><h1>Bonjour, {firstName}.</h1><p>Prêt à faire avancer votre prochain projet ?</p></div><Link className="action action--blue" to="/ressources"><Plus size={18} /> Nouvelle réservation</Link></section>
    {accountCreated && <p className="student-success" role="status">Votre compte a été créé. Bienvenue sur CampusBook.</p>}
    <div className="student-stats"><article><span><CalendarDays size={18} /></span><small>Réservations à venir</small><strong>{upcoming.length}</strong><em>ce semestre</em></article><article><span><Clock3 size={18} /></span><small>En attente</small><strong>{reservations.filter((item) => item.notification === 'QUEUED').length}</strong><em>confirmation en cours</em></article><article><span><Check size={18} /></span><small>Approuvées</small><strong>{approved}</strong><em>créneaux confirmés</em></article><article><span><Bell size={18} /></span><small>Notifications récentes</small><strong>3</strong><em>exemples de démo</em></article></div>
    <section className="student-reservations"><div className="student-section-head"><div><span className="overline">VOTRE AGENDA</span><h2>Vos réservations</h2></div><div className="student-tabs" role="tablist" aria-label="Filtrer les réservations"><button type="button" role="tab" aria-selected={activeTab === 'À venir'} onClick={() => setActiveTab('À venir')}>À venir</button><button type="button" role="tab" aria-selected={activeTab === 'Historique'} onClick={() => setActiveTab('Historique')}>Historique</button></div></div>
      {loading ? <StateMessage busy title="Chargement de vos réservations…" /> : filtered.length ? <div className="student-reservation-list">{filtered.slice(0, 4).map((item) => <article className="student-reservation" key={item.id}><div className="student-reservation__date"><strong>{new Date(`${item.date}T12:00:00`).toLocaleDateString('fr-FR', { day: '2-digit' })}</strong><small>{new Date(`${item.date}T12:00:00`).toLocaleDateString('fr-FR', { month: 'short' })}</small></div><div className="student-reservation__detail"><strong>{item.resourceName}</strong><small>{item.location}</small></div><div className="student-reservation__time"><Clock3 size={15} /> {minutesToTime(item.start)} – {minutesToTime(item.end)}</div><span className={`status-pill ${item.status === 'CANCELLED' ? 'status-pill--muted' : item.notification === 'QUEUED' ? 'status-pill--pending' : ''}`}>{item.status === 'CANCELLED' ? 'Annulée' : item.notification === 'QUEUED' ? 'En attente' : 'Confirmée'}</span><Link to="/reservations" aria-label={`Voir la réservation de ${item.resourceName}`}><ArrowRight size={18} /></Link></article>)}</div> : <div className="student-empty"><span><CalendarDays size={22} /></span><strong>Aucune réservation pour le moment</strong><p>Parcourez les espaces du campus et trouvez le lieu idéal.</p><Link to="/ressources" className="inline-link">Explorer les ressources <ArrowRight size={16} /></Link></div>}
    </section><aside className="student-tip"><Sparkles size={19} /><div><strong>Un espace pour vos idées</strong><p>Des salles de travail aux kits de laboratoire, découvrez les ressources disponibles sur le campus.</p></div><Link to="/ressources">Explorer le catalogue <ArrowRight size={16} /></Link></aside>
  </main>;
}

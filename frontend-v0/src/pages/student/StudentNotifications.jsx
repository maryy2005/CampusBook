import { useState } from 'react';
import { Bell, CalendarDays, Check, CheckCheck, Clock3 } from 'lucide-react';

const initial = [
  { id: 's-1', title: 'Votre réservation est confirmée', text: 'Salle B12 · 14 décembre, 09:00 – 11:00', date: 'Il y a 20 min', read: false },
  { id: 's-2', title: 'Votre demande a été envoyée', text: 'Kit Arduino Uno · En attente de validation', date: 'Hier', read: false },
  { id: 's-3', title: 'Bienvenue sur CampusBook', text: 'Explorez les ressources à votre disposition sur le campus.', date: 'Il y a 2 jours', read: true },
];
export default function StudentNotifications() {
  const [items, setItems] = useState(initial);
  const unread = items.filter((item) => !item.read).length;
  return <main className="student-dashboard student-notifications"><div className="student-welcome"><div><span className="overline">VOTRE ESPACE CAMPUSBOOK</span><h1>Notifications</h1><p>Les nouvelles de vos réservations et de votre campus.</p></div><button className="action action--outline" type="button" onClick={() => setItems((rows) => rows.map((row) => ({ ...row, read: true })))}><CheckCheck size={17} /> Tout marquer comme lu</button></div><section className="student-reservations"><div className="student-section-head"><div><span className="overline">CENTRE DE NOTIFICATIONS</span><h2>{unread ? `${unread} non lues` : 'Vous êtes à jour'}</h2></div></div><div className="student-notification-list">{items.map((item, index) => <article className={!item.read ? 'is-unread' : ''} key={item.id}><span className="student-notification-icon">{index === 0 ? <Check size={18} /> : index === 1 ? <Clock3 size={18} /> : <CalendarDays size={18} />}</span><div><strong>{item.title}</strong><p>{item.text}</p><small>{item.date}</small></div>{!item.read && <button type="button" onClick={() => setItems((rows) => rows.map((row) => row.id === item.id ? { ...row, read: true } : row))} aria-label="Marquer comme lue"><Bell size={17} /></button>}</article>)}</div><p className="preview-disclaimer">Aperçu d’interface · Les notifications réelles seront chargées depuis le service Notification (8084).</p></section></main>;
}

import { resources } from './resources';

export const previewUsers = [
  { id: 'U-2048', firstName: 'Amine', lastName: 'K.', email: 'amine.k@edu.uiz.ac.ma', role: 'Étudiant', status: 'Actif', joined: '2026-09-08' },
  { id: 'U-2047', firstName: 'Salma', lastName: 'El Fassi', email: 'salma.elfassi@edu.uiz.ac.ma', role: 'Étudiant', status: 'Actif', joined: '2026-09-07' },
  { id: 'U-2046', firstName: 'Youssef', lastName: 'Bennani', email: 'y.bennani@edu.uiz.ac.ma', role: 'Professeur', status: 'Actif', joined: '2026-09-06' },
  { id: 'U-2045', firstName: 'Nour', lastName: 'Alaoui', email: 'n.alaoui@edu.uiz.ac.ma', role: 'Étudiant', status: 'En attente', joined: '2026-09-05' },
  { id: 'U-2044', firstName: 'Mehdi', lastName: 'Idrissi', email: 'm.idrissi@edu.uiz.ac.ma', role: 'Gestionnaire', status: 'Actif', joined: '2026-09-04' },
  { id: 'U-2043', firstName: 'Aya', lastName: 'Amrani', email: 'aya.a@edu.uiz.ac.ma', role: 'Étudiant', status: 'Inactif', joined: '2026-09-03' },
];
export const previewReservations = [
  { id: 'CB-4812', student: 'Salma El Fassi', email: 'salma.elfassi@edu.uiz.ac.ma', resource: 'Salle B12', date: '2026-12-14', start: 540, end: 660, status: 'En attente' },
  { id: 'CB-4811', student: 'Youssef Bennani', email: 'y.bennani@edu.uiz.ac.ma', resource: 'Kit Arduino Uno', date: '2026-12-14', start: 600, end: 720, status: 'Approuvée' },
  { id: 'CB-4810', student: 'Amine K.', email: 'amine.k@edu.uiz.ac.ma', resource: 'Box de travail L4', date: '2026-12-13', start: 840, end: 960, status: 'Approuvée' },
  { id: 'CB-4809', student: 'Aya Amrani', email: 'aya.a@edu.uiz.ac.ma', resource: 'Caméra Sony ZV-E10', date: '2026-12-13', start: 480, end: 600, status: 'Refusée' },
  { id: 'CB-4808', student: 'Nour Alaoui', email: 'n.alaoui@edu.uiz.ac.ma', resource: 'Salle TP Info 3', date: '2026-12-12', start: 660, end: 780, status: 'En attente' },
  { id: 'CB-4807', student: 'Mehdi Idrissi', email: 'm.idrissi@edu.uiz.ac.ma', resource: 'Amphi 2', date: '2026-12-12', start: 780, end: 900, status: 'Annulée' },
];
export const previewResources = resources.map((resource, index) => ({ ...resource, status: 'Disponible', reservations: [38, 29, 42, 22, 16, 31, 27, 19][index] }));
export const previewNotifications = [
  { id: 'N-01', title: 'Nouvelle demande de réservation', body: 'Salma El Fassi · Salle B12 · 14 déc.', time: 'Il y a 12 min', kind: 'reservation', read: false },
  { id: 'N-02', title: 'Une réservation a été approuvée', body: 'Kit Arduino Uno · Youssef Bennani', time: 'Il y a 48 min', kind: 'status', read: false },
  { id: 'N-03', title: 'Nouvelle inscription', body: 'Nour Alaoui a rejoint CampusBook', time: 'Il y a 2 h', kind: 'user', read: true },
  { id: 'N-04', title: 'Rapport hebdomadaire prêt', body: 'Le résumé d’activité de votre campus est disponible.', time: 'Hier', kind: 'system', read: true },
];
export const reservationTrend = [
  { day: 'Lun', value: 28 }, { day: 'Mar', value: 42 }, { day: 'Mer', value: 34 }, { day: 'Jeu', value: 56 }, { day: 'Ven', value: 49 }, { day: 'Sam', value: 21 }, { day: 'Dim', value: 16 },
];

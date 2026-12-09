const entry = (id, resourceId, resourceName, location, date, start, end, extra) => ({
  id, resourceId, resourceName, location, date, start, end,
  quantity: 1, status: 'CONFIRMED', notification: 'SENT', ...extra,
});

// Salle B12 (1 Dec, 10:00) is not seeded: book it from the booking screen, as in the prototype.
export const seedReservations = [
  entry('demo-2', 'videoprojecteur-3', 'Vidéoprojecteur #3', 'Service audiovisuel', '2026-12-03', 840, 960, { notification: 'QUEUED' }),
  entry('demo-3', 'kit-arduino', 'Kit Arduino Uno', 'Labo électronique', '2026-12-07', 540, 720, { quantity: 2 }),
  entry('demo-p1', 'box-l4', 'Box de travail L4', 'Bibliothèque, niveau 1', '2026-11-24', 600, 720),
  entry('demo-p2', 'amphi-2', 'Amphi 2', 'Bloc central', '2026-11-17', 840, 900),
];

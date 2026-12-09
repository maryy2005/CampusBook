const OPEN = { opening: 480, closing: 1080, maxHours: 3, access: 'Étudiants et professeurs' };

const resource = (id, category, name, location, summary, specs) => ({
  id, category, name, location, summary, specs, ...OPEN,
});

export const categories = [
  { id: 'ALL', label: 'Toutes' },
  { id: 'ROOM', label: 'Salles', tag: 'Salle' },
  { id: 'EQUIPMENT', label: 'Équipements', tag: 'Équipement' },
  { id: 'LAB_KIT', label: 'Kits labo', tag: 'Kit labo' },
];

// Only Salle B12's detail sheet is in the prototype; other `specs` are placeholders.
export const resources = [
  resource('salle-b12', 'ROOM', 'Salle B12', 'Bâtiment B · 1er étage', '40 places · vidéoprojecteur',
    [['Capacité', '40 places'], ['Équipement', 'Vidéoprojecteur, tableau blanc']]),
  resource('salle-tp-info-3', 'ROOM', 'Salle TP Info 3', 'Bâtiment Informatique', '24 postes',
    [['Capacité', '24 postes'], ['Équipement', 'Postes informatiques']]),
  resource('amphi-2', 'ROOM', 'Amphi 2', 'Bloc central', '180 places · sonorisation',
    [['Capacité', '180 places'], ['Équipement', 'Sonorisation']]),
  resource('box-l4', 'ROOM', 'Box de travail L4', 'Bibliothèque · niveau 1', '6 places · écran partagé',
    [['Capacité', '6 places'], ['Équipement', 'Écran partagé']]),
  resource('videoprojecteur-3', 'EQUIPMENT', 'Vidéoprojecteur #3', 'Service audiovisuel', 'HDMI + VGA · télécommande',
    [['Connectique', 'HDMI + VGA'], ['Accessoires', 'Télécommande']]),
  resource('camera-zv-e10', 'EQUIPMENT', 'Caméra Sony ZV-E10', 'Service audiovisuel', 'Trépied et micro inclus',
    [['Accessoires', 'Trépied et micro']]),
  resource('kit-arduino', 'LAB_KIT', 'Kit Arduino Uno', 'Labo électronique', '12 kits disponibles',
    [['Quantité', '12 kits']]),
  { ...resource('kit-raspberry', 'LAB_KIT', 'Kit Raspberry Pi 5', 'Labo électronique', '8 kits · alimentation incluse',
    [['Quantité', '8 kits'], ['Accessoires', 'Alimentation incluse']]), masculine: true },
];

/** Periods already taken, in minutes since midnight. */
export const bookedSlots = {
  '2026-12-01': {
    'salle-b12': [{ start: 540, end: 600 }, { start: 780, end: 900 }],
    'salle-tp-info-3': [{ start: 480, end: 840 }],
    'camera-zv-e10': [{ start: 480, end: 1080, untilTomorrow: true }],
    'kit-raspberry': [{ start: 480, end: 990 }],
  },
};

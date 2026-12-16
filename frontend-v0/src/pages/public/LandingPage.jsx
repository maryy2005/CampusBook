import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, Clock3, Compass, GraduationCap, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../../components/common/Logo';
import { categories as resourceCategories, resources } from '../../data/resources';

const categoryPresentation = {
  ROOM: { label: 'Salles de cours', unit: 'espaces', icon: BookOpen },
  EQUIPMENT: { label: 'Équipements', unit: 'appareils', icon: Sparkles },
  LAB_KIT: { label: 'Kits de laboratoire', unit: 'kits', icon: Compass },
};
const categories = resourceCategories.filter(({ id }) => id !== 'ALL').map(({ id }) => {
  const presentation = categoryPresentation[id];
  const count = resources.filter((resource) => resource.category === id).length;
  return { ...presentation, count: `${count} ${presentation.unit}` };
});

export default function LandingPage() {
  return (
    <main className="landing">
      <header className="landing__nav"><Link to="/" aria-label="CampusBook, accueil"><Logo /></Link><nav aria-label="Navigation"><a href="#explorer">Explorer</a><a href="#fonctionnement">Comment ça marche</a></nav><div className="landing__actions"><Link to="/connexion" className="text-link">Se connecter</Link><Link to="/inscription" className="action action--blue">Créer un compte <ArrowRight size={16} /></Link></div></header>
      <section className="landing-hero">
        <div className="landing-hero__copy"><span className="overline"><span className="live-dot" /> LE CAMPUS, À PORTÉE DE CLIC</span><h1>Un espace pour<br /><em>chaque idée.</em></h1><p>Réservez simplement les salles et équipements de votre campus. Moins de démarches, plus de temps pour ce qui compte.</p><form className="hero-search" action="/ressources"><Search size={19} /><input name="q" aria-label="Rechercher une ressource" placeholder="Une salle, un équipement…" /><button type="submit">Explorer <ArrowRight size={16} /></button></form><div className="hero-note"><ShieldCheck size={17} /> Un service pensé pour la communauté universitaire</div></div>
        <div className="landing-hero__visual" role="img" aria-label="Étudiants travaillant dans un espace lumineux de la bibliothèque universitaire"><div className="hero-image" /><div className="hero-note-card"><span className="hero-note-card__icon"><CheckCircle2 size={18} /></span><span><strong>Votre campus, disponible</strong><small>Réservation en quelques instants</small></span><ArrowRight size={16} /></div><div className="hero-caption">BIBLIOTHÈQUE · CAMPUS UIZ</div></div>
        <div className="hero-side-label">ÉTUDIER · CRÉER · PARTAGER</div>
      </section>
      <section className="landing-categories" id="explorer"><div className="section-heading"><div><span className="overline">FAITES DE LA PLACE À VOS PROJETS</span><h2>Tout ce qu’il vous faut,<br className="desktop-break" /> au même endroit.</h2></div><Link to="/ressources" className="inline-link">Voir toutes les ressources <ArrowRight size={16} /></Link></div><div className="category-grid">{categories.map(({ label, count, icon: Icon }, index) => <Link to={`/ressources?categorie=${['ROOM', 'EQUIPMENT', 'LAB_KIT'][index]}`} className="category-tile" key={label}><span className="category-tile__icon"><Icon size={20} /></span><span><strong>{label}</strong><small>{count}</small></span><ArrowRight size={17} /></Link>)}</div><div className="featured-heading"><span className="overline">SÉLECTION DU CAMPUS</span><Link to="/ressources">Découvrir le catalogue <ArrowRight size={15} /></Link></div><div className="featured-grid">{resources.slice(0, 3).map((resource, index) => <Link to={`/ressources/${resource.id}`} className={`featured-card featured-card--${index + 1}`} key={resource.id}><span className="featured-card__index">0{index + 1} / 03</span><span className="featured-card__tag">{resource.category === 'ROOM' ? 'ESPACE' : resource.category === 'LAB_KIT' ? 'KIT DE LABO' : 'ÉQUIPEMENT'}</span><strong>{resource.name}</strong><small>{resource.location}</small><span className="featured-card__arrow"><ArrowRight size={18} /></span></Link>)}</div></section>
      <section className="steps" id="fonctionnement"><div className="steps__intro"><span className="overline">SIMPLE COMME BONJOUR</span><h2>Votre prochain créneau<br />commence ici.</h2><p>Quelques étapes, et vous pouvez vous concentrer sur votre projet.</p><Link to="/inscription" className="action action--blue">Rejoindre CampusBook <ArrowRight size={16} /></Link></div><div className="steps__list"><article><span><Search size={19} /></span><div><strong>Trouvez votre espace</strong><p>Filtrez le catalogue par type, emplacement et disponibilité.</p></div><small>01</small></article><article><span><CalendarDays size={19} /></span><div><strong>Choisissez un créneau</strong><p>Consultez les horaires et réservez le moment qui vous convient.</p></div><small>02</small></article><article><span><Clock3 size={19} /></span><div><strong>Recevez la confirmation</strong><p>Suivez le statut de vos réservations depuis votre espace.</p></div><small>03</small></article></div></section>
      <footer className="landing-footer"><Link to="/" aria-label="CampusBook, accueil"><Logo /></Link><span>Les ressources du campus, mieux partagées.</span><div><Link to="/connexion">Connexion</Link><Link to="/inscription">Inscription</Link><Link to="/ressources">Catalogue</Link></div><small>© 2026 CampusBook · Université Ibn Zohr</small></footer>
    </main>
  );
}

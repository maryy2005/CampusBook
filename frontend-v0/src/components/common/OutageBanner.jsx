import { TriangleAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function OutageBanner() {
  const { retry } = useApp();
  return (
    <div className="banner" role="alert">
      <TriangleAlert size={22} aria-hidden="true" />
      <div className="banner__text">
        <p className="banner__title">Catalogue momentanément indisponible</p>
        <p>
          Le service Ressources ne répond pas. Vos réservations restent visibles et annulables ; les
          nouvelles réservations reprendront dès son retour.
        </p>
      </div>
      <button type="button" className="banner__action" onClick={retry}>Réessayer</button>
    </div>
  );
}

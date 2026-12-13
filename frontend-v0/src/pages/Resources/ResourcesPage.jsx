import { useSearchParams } from 'react-router-dom';
import ChipGroup from '../../components/ui/ChipGroup';
import TextField from '../../components/ui/TextField';
import OutageBanner from '../../components/common/OutageBanner';
import StateMessage from '../../components/common/StateMessage';
import ResourceCard from './ResourceCard';
import { useApp } from '../../context/AppContext';
import { useAsync } from '../../hooks/useAsync';
import { categories } from '../../data/resources';
import { resourceService } from '../../services/resourceService';
import { isValidISODate, today } from '../../utils/time';
import './resources.css';

const normalize = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export default function ResourcesPage() {
  const { revision, retry } = useApp();
  const [params, setParams] = useSearchParams();
  const category = params.get('categorie') || 'ALL';
  const query = params.get('q') || '';
  const date = isValidISODate(params.get('date')) ? params.get('date') : today();

  // Filters live in the URL so that they survive navigation and can be shared.
  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const { data, error, loading } = useAsync(() => resourceService.getResources(date), [date, revision]);
  const visible = (data || []).filter(
    (r) =>
      (category === 'ALL' || r.category === category) &&
      normalize(`${r.name} ${r.location} ${r.summary}`).includes(normalize(query.trim())),
  );

  let content;
  if (error) {
    content = <OutageBanner />;
  } else if (loading && !data) {
    content = <StateMessage busy title="Chargement des ressources…" />;
  } else if (!visible.length) {
    content = (
      <StateMessage
        title="Aucune ressource trouvée"
        text="Essayez un autre mot-clé ou une autre catégorie."
        action="Réinitialiser les filtres"
        onAction={() => setParams({}, { replace: true })}
      />
    );
  } else {
    content = (
      <div className="resource-grid">
        {visible.map((r) => <ResourceCard key={r.id} resource={r} date={date} />)}
      </div>
    );
  }

  return (
    <div className="resources">
      <h1>Ressources disponibles</h1>
      <p className="resources__subtitle">
        Salles, équipements et kits de labo de l'université — choisissez, réservez, c'est confirmé.
      </p>
      <div className="toolbar">
        <ChipGroup
          label="Catégorie"
          options={categories}
          value={category}
          onChange={(id) => setParam('categorie', id === 'ALL' ? '' : id)}
        />
        <div className="toolbar__fields">
          <TextField label="Date" type="date" className="field--date" value={date} min={today()}
            onChange={(e) => setParam('date', e.target.value)} />
          <TextField label="Rechercher" type="search" className="field--search" value={query}
            placeholder="Salle B12, Arduino…" onChange={(e) => setParam('q', e.target.value)} />
        </div>
      </div>
      {content}
    </div>
  );
}

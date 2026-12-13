import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { categories } from '../../data/resources';
import { availabilityOf } from '../../utils/availability';

export default function ResourceCard({ resource, date }) {
  const { free, label } = availabilityOf(resource, date);
  const link = `/ressources/${resource.id}?date=${date}`;
  return (
    <article className="card resource">
      <div className="resource__top">
        <span className="eyebrow">{categories.find((c) => c.id === resource.category)?.tag}</span>
        <Badge tone={free ? 'success' : 'warning'}>{label}</Badge>
      </div>
      <h2>{resource.name}</h2>
      <p>{resource.location}</p>
      <p>{resource.summary}</p>
      <div className="resource__action">
        <Button to={link} variant={free ? 'primary' : 'outline'} className="btn--block">
          {free ? 'Réserver' : 'Voir les créneaux'}
        </Button>
      </div>
    </article>
  );
}

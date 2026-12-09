import { categories } from '../../data/resources';
import { formatRange } from '../../utils/time';

export default function ResourceInfo({ resource }) {
  const rows = [
    ...resource.specs,
    ['Durée max.', `${resource.maxHours} heures`],
    ['Ouvert à', resource.access],
    ['Horaires', formatRange({ start: resource.opening, end: resource.closing })],
  ];
  return (
    <aside className="card info">
      <span className="eyebrow">{categories.find((c) => c.id === resource.category)?.tag}</span>
      <h1>{resource.name}</h1>
      <p className="info__location">{resource.location}</p>
      <dl>
        {rows.map(([term, value]) => (
          <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </aside>
  );
}

import { Calendar } from 'lucide-react';

export default function Logo({ inverted = false }) {
  return (
    <span className={`logo ${inverted ? 'logo--inverted' : ''}`}>
      <span className="logo__mark"><Calendar size={18} aria-hidden="true" /></span>
      CampusBook
    </span>
  );
}

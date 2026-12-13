/** Round single-choice buttons (categories, duration). */
export default function ChipGroup({ label, options, value, onChange, className = '' }) {
  return (
    <div className={`chips ${className}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className="chip"
          aria-pressed={o.id === value}
          disabled={o.disabled}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

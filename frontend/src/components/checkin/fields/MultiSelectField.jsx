import './MultiSelectField.css';

export default function MultiSelectField({ name, label, options, value, onChange, error }) {
  const selected = value || [];

  const toggle = (opt) => {
    if (opt === 'No practices') {
      onChange(name, selected.includes(opt) ? [] : [opt]);
      return;
    }
    const withoutNoPractice = selected.filter((s) => s !== 'No practices');
    const next = withoutNoPractice.includes(opt)
      ? withoutNoPractice.filter((s) => s !== opt)
      : [...withoutNoPractice, opt];
    onChange(name, next);
  };

  return (
    <div className="field-group">
      <label className="field-label">{label}</label>
      <div className="multiselect-grid">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            className={`multiselect-chip ${selected.includes(opt) ? 'selected' : ''}`}
            onClick={() => toggle(opt)}
          >
            {opt}
          </button>
        ))}
      </div>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

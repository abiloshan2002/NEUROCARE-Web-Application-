import './SelectField.css';
import './ScaleField.css';

export default function ScaleField({ name, label, min, max, labels, value, onChange, error }) {
  const steps = [];
  for (let i = min; i <= max; i++) steps.push(i);

  return (
    <div className="field-group">
      <label className="field-label">{label}</label>
      <div className="scale-container">
        {labels && labels[min] && (
          <span className="scale-endpoint">{labels[min]}</span>
        )}
        <div className="scale-options">
          {steps.map((n) => (
            <button
              key={n}
              type="button"
              className={`scale-btn ${value === n ? 'active' : ''}`}
              onClick={() => onChange(name, n)}
            >
              {n}
            </button>
          ))}
        </div>
        {labels && labels[max] && (
          <span className="scale-endpoint">{labels[max]}</span>
        )}
      </div>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

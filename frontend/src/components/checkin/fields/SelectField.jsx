import './SelectField.css';

export default function SelectField({ name, label, options, value, onChange, error }) {
  return (
    <div className="field-group">
      <label className="field-label" htmlFor={name}>
        {label}
      </label>
      <select
        id={name}
        className={`field-select ${error ? 'has-error' : ''}`}
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
      >
        <option value="">-- Select an option --</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

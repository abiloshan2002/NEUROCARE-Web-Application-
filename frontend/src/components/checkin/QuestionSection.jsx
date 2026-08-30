import { useEffect, useState } from 'react';
import SelectField from './fields/SelectField';
import ScaleField from './fields/ScaleField';
import MultiSelectField from './fields/MultiSelectField';
import './QuestionSection.css';

export default function QuestionSection({ section, formData, errors, updateField }) {
  const [fieldCount, setFieldCount] = useState(0);
  const [showMotivator, setShowMotivator] = useState(false);

  useEffect(() => {
    const filled = section.fields.filter((f) => {
      const val = formData[f.name];
      if (f.type === 'multiselect') return val && val.length > 0;
      if (f.type === 'scale') return val !== undefined && val !== null;
      return val !== '' && val !== null && val !== undefined;
    }).length;
    setFieldCount(filled);
    setShowMotivator(filled > 0);
  }, [formData, section.fields]);

  const motivatorText = section.fieldMotivators
    ? section.fieldMotivators[Math.min(fieldCount, section.fieldMotivators.length) - 1] || ''
    : '';

  return (
    <div className="survey-section" key={section.id}>
      <div className="section-header">
        <div className="section-icon-row">
          <span className="section-icon">{section.icon}</span>
          <div>
            <h2 className="section-title">{section.title}</h2>
            <p className="section-desc">{section.description}</p>
          </div>
        </div>
        <p className="section-motivator">{section.motivator}</p>
        <div className="section-progress-row">
          <span className="section-progress-text">
            {fieldCount} of {section.fields.length} answered
          </span>
          <div className="section-mini-bar">
            <div
              className="section-mini-fill"
              style={{ width: `${(fieldCount / section.fields.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="section-fields">
        {section.fields.map((field, idx) => {
          const common = {
            key: field.name,
            name: field.name,
            label: field.label,
            value: formData[field.name],
            onChange: updateField,
            error: errors[field.name],
          };
          return (
            <div className="field-wrapper" key={field.name}>
              {field.type === 'select' && <SelectField {...common} options={field.options} />}
              {field.type === 'scale' && (
                <ScaleField {...common} min={field.min} max={field.max} labels={field.labels} />
              )}
              {field.type === 'multiselect' && <MultiSelectField {...common} options={field.options} />}
            </div>
          );
        })}
      </div>

      {showMotivator && motivatorText && (
        <div className="field-motivator">
          <span className="field-motivator-icon">&#10003;</span> {motivatorText}
        </div>
      )}
    </div>
  );
}

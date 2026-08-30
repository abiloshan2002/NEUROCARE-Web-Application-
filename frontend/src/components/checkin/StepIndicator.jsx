import './StepIndicator.css';

export default function StepIndicator({ currentSection, totalSections, sections, goToSection }) {
  return (
    <div className="progress-stepper">
      {sections.map((sec, idx) => (
        <button
          key={sec.id}
          className={`step ${idx === currentSection ? 'active' : ''} ${idx < currentSection ? 'completed' : ''}`}
          onClick={() => goToSection(idx)}
          title={sec.title}
        >
          <span className="step-number">{idx < currentSection ? '\u2713' : idx + 1}</span>
          <span className="step-label">{sec.title}</span>
        </button>
      ))}
      <div className="progress-bar-track">
        <div
          className="progress-bar-fill"
          style={{ width: `${((currentSection + 1) / totalSections) * 100}%` }}
        />
      </div>
    </div>
  );
}

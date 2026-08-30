import './SectionDone.css';

export default function SectionDone({ section, onContinue }) {
  return (
    <div className="section-complete">
      <div className="celebration-dots">
        <span className="dot dot-1" />
        <span className="dot dot-2" />
        <span className="dot dot-3" />
        <span className="dot dot-4" />
        <span className="dot dot-5" />
        <span className="dot dot-6" />
      </div>
      <div className="celebration-card">
        <span className="celebration-icon">{section.icon}</span>
        <h3 className="celebration-title">{section.title} Complete!</h3>
        <p className="celebration-message">Great job! You've finished the {section.title.toLowerCase()} section.</p>
        <button className="btn btn-primary celebration-btn" onClick={onContinue}>
          Continue to next section &rarr;
        </button>
      </div>
    </div>
  );
}

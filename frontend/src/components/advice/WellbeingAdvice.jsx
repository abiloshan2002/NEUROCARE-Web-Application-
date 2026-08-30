import SupportNotice from './SupportNotice';
import './WellbeingAdvice.css';

export default function WellbeingAdvice({ recommendations }) {
  if (!recommendations) return null;

  const sourceLabel =
    recommendations.source === 'llm'
      ? 'Personalised by AI'
      : 'Personalised by our guidance engine';

  return (
    <div className="recommendation-panel">
      <span className="rec-source">{sourceLabel}</span>
      {recommendations.support_notice && recommendations.support_notice.show && (
        <SupportNotice notice={recommendations.support_notice} />
      )}

      <div className="rec-card">
        <h3 className="rec-section-title">What This Means</h3>
        <p className="rec-interpretation">{recommendations.interpretation}</p>
      </div>

      {recommendations.coping_strategies && recommendations.coping_strategies.length > 0 && (
        <div className="rec-card">
          <h3 className="rec-section-title">Coping Strategies</h3>
          <ul className="rec-strategy-list">
            {recommendations.coping_strategies.map((s, idx) => (
              <li key={idx} className="rec-strategy-item">
                <span className="strategy-category">{s.category}</span>
                <span className="strategy-text">{s.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {recommendations.action_plan && recommendations.action_plan.length > 0 && (
        <div className="rec-card">
          <h3 className="rec-section-title">Your Action Plan</h3>
          <div className="rec-action-plan">
            {recommendations.action_plan.map((item, idx) => (
              <div key={idx} className="action-plan-item">
                <div className="action-week">{item.week}</div>
                <div className="action-focus">{item.focus}</div>
                <div className="action-text">{item.action}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

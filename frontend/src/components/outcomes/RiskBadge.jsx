import './RiskBadge.css';

export default function RiskBadge({ healthRisk, probabilities }) {
  const isHealthy = healthRisk === 'Healthy';
  return (
    <div className={`health-badge ${isHealthy ? 'healthy' : 'at-risk'}`}>
      <div className="badge-icon">{isHealthy ? '\u2714' : '\u26A0'}</div>
      <div className="badge-label">Health Risk</div>
      <div className="badge-value">{healthRisk}</div>
      {probabilities && Object.keys(probabilities).length > 0 && (
        <div className="badge-probs">
          {Object.entries(probabilities).map(([cls, prob]) => (
            <span key={cls} className="badge-prob">
              {cls}: {(prob * 100).toFixed(1)}%
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

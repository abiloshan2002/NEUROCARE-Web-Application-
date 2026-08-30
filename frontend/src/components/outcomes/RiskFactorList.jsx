import './RiskFactorList.css';

export default function RiskFactorList({ riskFactors }) {
  if (!riskFactors || riskFactors.length === 0) return null;

  const severityColor = {
    high: 'var(--danger)',
    medium: 'var(--warning)',
  };

  return (
    <div className="risk-factors">
      <h3 className="risk-factors-title">Key Contributing Factors</h3>
      <div className="risk-factors-list">
        {riskFactors.map((factor, idx) => (
          <div key={idx} className="risk-factor-item">
            <div className="factor-bar-track">
              <div
                className="factor-bar-fill"
                style={{
                  width: `${Math.min((factor.score / 4) * 100, 100)}%`,
                  background: severityColor[factor.severity] || 'var(--warning)',
                }}
              />
            </div>
            <div className="factor-info">
              <span className="factor-name">{factor.factor}</span>
              <span className={`factor-severity severity-${factor.severity}`}>
                {factor.severity}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import StressGauge from './StressGauge';
import RiskBadge from './RiskBadge';
import RiskFactorList from './RiskFactorList';
import './Summary.css';

export default function Summary({ result }) {
  return (
    <div className="results-summary">
      <h2 className="results-title anim-fade-up">Your Assessment Results</h2>
      <p className="results-subtitle anim-fade-up anim-delay-1">
        Here is a summary of your mental wellness check-in. Remember, this is not a diagnosis.
      </p>

      <div className="results-visuals">
        <div className="anim-fade-left anim-delay-2">
          <StressGauge
            level={result.stress_level}
            probabilities={result.stress_probabilities}
          />
        </div>
        <div className="anim-fade-right anim-delay-3">
          <RiskBadge
            healthRisk={result.health_risk}
            probabilities={result.health_probabilities}
          />
        </div>
      </div>

      <div className="anim-fade-up anim-delay-4">
        <RiskFactorList riskFactors={result.risk_factors} />
      </div>
    </div>
  );
}

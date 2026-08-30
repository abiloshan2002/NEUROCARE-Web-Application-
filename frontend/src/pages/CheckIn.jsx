import { useState } from 'react';
import { Link } from 'react-router-dom';
import CheckInForm from '../components/checkin/CheckInForm';
import Summary from '../components/outcomes/Summary';
import WellbeingAdvice from '../components/advice/WellbeingAdvice';
import useCheckIn from '../hooks/useCheckIn';
import { generateActionPlanPDF } from '../utils/pdf';
import { useToast } from '../context/toast';
import './CheckIn.css';

export default function CheckIn() {
  const [phase, setPhase] = useState('survey');
  const [result, setResult] = useState(null);
  const surveyState = useCheckIn();
  const { success, error } = useToast();

  const handleComplete = (data) => {
    setResult(data);
    setPhase('results');
  };

  const handleRetake = () => {
    setPhase('survey');
    setResult(null);
  };

  const handleDownloadPDF = () => {
    try {
      generateActionPlanPDF(result);
      success('Action plan PDF downloaded.');
    } catch (err) {
      error('Could not generate PDF: ' + err.message);
    }
  };

  return (
    <div className="checkin-page">
      {phase === 'survey' && (
        <>
          <h1 className="checkin-title">Mental Wellness Check-In</h1>
          <p className="checkin-subtitle">
            Answer honestly for the most useful results. Your data is processed locally
            and not stored permanently.
          </p>
          <CheckInForm surveyState={surveyState} onComplete={handleComplete} />
        </>
      )}

      {phase === 'results' && result && (
        <div className="results-phase">
          <Summary result={result} />
          <WellbeingAdvice recommendations={result.recommendations} />
          <div className="results-actions">
            <button className="btn btn-primary" onClick={handleDownloadPDF}>
              &#128196; Download Action Plan PDF
            </button>
            <button className="btn btn-secondary" onClick={handleRetake}>
              Retake Check-In
            </button>
            <Link to="/dashboard" className="btn btn-primary">
              View Dashboard
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

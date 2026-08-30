import { generateActionPlanPDF } from '../../utils/pdf';
import { useToast } from '../../context/toast';
import './HistoryTable.css';

export default function HistoryTable({ history }) {
  const { success, error } = useToast();

  if (!history || history.length === 0) return null;

  const sorted = [...history];

  const handleDownload = (record) => {
    try {
      generateActionPlanPDF(record);
      success('Action plan PDF downloaded.');
    } catch (err) {
      error('Could not generate PDF: ' + err.message);
    }
  };

  return (
    <div className="history-table-wrapper">
      <h3 className="history-title">Check-In History</h3>
      <div className="history-table-scroll">
        <table className="history-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Date</th>
              <th>Time</th>
              <th>Stress Level</th>
              <th>Health Risk</th>
              <th>Top Factor</th>
              <th>Action Plan</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((record) => {
              const d = new Date(record.timestamp);
              const topFactor =
                record.risk_factors && record.risk_factors.length > 0
                  ? record.risk_factors[0].factor
                  : '-';
              return (
                <tr key={record.id}>
                  <td className="history-id-cell">{record.id}</td>
                  <td>{d.toLocaleDateString('en-GB')}</td>
                  <td>{d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td>
                    <span className={`stress-pill stress-${record.stress_level.toLowerCase()}`}>
                      {record.stress_level}
                    </span>
                  </td>
                  <td>
                    <span className={`risk-pill ${record.health_risk === 'Healthy' ? 'healthy' : 'at-risk'}`}>
                      {record.health_risk}
                    </span>
                  </td>
                  <td className="top-factor-cell">{topFactor}</td>
                  <td>
                    <button
                      className="history-download-btn"
                      onClick={() => handleDownload(record)}
                      title="Download action plan as PDF"
                    >
                      &#128196; PDF
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

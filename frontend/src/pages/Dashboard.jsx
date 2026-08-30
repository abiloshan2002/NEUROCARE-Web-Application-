import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import TrendChart from '../components/dashboard/TrendChart';
import HistoryTable from '../components/dashboard/HistoryTable';
import HistoryFilter from '../components/dashboard/HistoryFilter';
import { fetchHistory, clearHistory } from '../api/neurocare';
import './Dashboard.css';

export default function Dashboard() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState('');
  const [filterDate, setFilterDate] = useState('');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await fetchHistory();
      setHistory(data);
    } catch {
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    if (window.confirm('Clear all check-in history? This cannot be undone.')) {
      await clearHistory();
      setHistory([]);
      setSearchId('');
      setFilterDate('');
    }
  };

  const filteredHistory = useMemo(() => {
    let filtered = history;
    if (searchId.trim()) {
      const term = searchId.trim().toLowerCase();
      filtered = filtered.filter((h) => (h.id || '').toLowerCase().includes(term));
    }
    if (filterDate) {
      const target = new Date(filterDate + 'T00:00:00');
      filtered = filtered.filter((h) => {
        const d = new Date(h.timestamp);
        return (
          d.getFullYear() === target.getFullYear() &&
          d.getMonth() === target.getMonth() &&
          d.getDate() === target.getDate()
        );
      });
    }
    return filtered;
  }, [history, searchId, filterDate]);

  return (
    <div className="dashboard-page">
      <div className="dashboard-header anim-fade-up">
        <div>
          <h1 className="dashboard-title">Your Dashboard</h1>
          <p className="dashboard-subtitle">
            Track your mental wellness journey over time
          </p>
        </div>
        <div className="dashboard-actions">
          <Link to="/checkin" className="btn btn-primary">
            New Check-In
          </Link>
          {history.length > 0 && (
            <button className="btn btn-danger" onClick={handleClear}>
              Clear History
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="dashboard-loading">
          <div className="loading-spinner-lg" />
          <p>Loading history...</p>
        </div>
      ) : (
        <>
          {history.length > 0 && (
            <div className="dashboard-stats">
              <div className="stat-card anim-fade-up anim-delay-1">
                <span className="stat-icon">&#128202;</span>
                <div className="stat-value">{history.length}</div>
                <div className="stat-label">Total Check-Ins</div>
              </div>
              <div className="stat-card anim-fade-up anim-delay-2">
                <span className="stat-icon">&#128170;</span>
                <div className="stat-value">
                  {history[0].stress_level}
                </div>
                <div className="stat-label">Latest Stress</div>
              </div>
              <div className="stat-card anim-fade-up anim-delay-3">
                <span className="stat-icon">&#128154;</span>
                <div className="stat-value">
                  {history[0].health_risk}
                </div>
                <div className="stat-label">Health Risk</div>
              </div>
              <div className="stat-card anim-fade-up anim-delay-4">
                <span className="stat-icon">&#127775;</span>
                <div className="stat-value">
                  {history.filter((h) => h.stress_level === 'Low').length}
                </div>
                <div className="stat-label">Low Stress Days</div>
              </div>
            </div>
          )}

          {history.length > 0 && (
            <div className="anim-fade-up anim-delay-2">
              <HistoryFilter
                searchId={searchId}
                setSearchId={setSearchId}
                filterDate={filterDate}
                setFilterDate={setFilterDate}
                resultCount={filteredHistory.length}
              />
            </div>
          )}

          <div className="anim-fade-up anim-delay-3">
            <TrendChart history={filteredHistory} />
          </div>
          <div className="anim-fade-up anim-delay-4">
            <HistoryTable history={filteredHistory} />
          </div>

          {history.length > 0 && filteredHistory.length === 0 && (
            <div className="dashboard-empty anim-scale">
              <span className="dashboard-empty-icon">&#128269;</span>
              <p>No check-ins match your search.</p>
              <button
                className="btn btn-secondary"
                onClick={() => { setSearchId(''); setFilterDate(''); }}
              >
                Clear Filters
              </button>
            </div>
          )}

          {history.length === 0 && (
            <div className="dashboard-empty anim-scale">
              <span className="dashboard-empty-icon">&#128203;</span>
              <p>No check-ins yet. Start your first one!</p>
              <Link to="/checkin" className="btn btn-primary">
                Start Check-In
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}

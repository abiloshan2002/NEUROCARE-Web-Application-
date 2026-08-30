import './HistoryFilter.css';

export default function HistoryFilter({
  searchId,
  setSearchId,
  filterDate,
  setFilterDate,
  resultCount,
}) {
  const hasFilters = searchId.trim() || filterDate;

  const clearAll = () => {
    setSearchId('');
    setFilterDate('');
  };

  return (
    <div className="history-filter">
      <h3 className="history-filter-title">Search &amp; Filter History</h3>
      <div className="history-filter-controls">
        <div className="history-filter-field">
          <label htmlFor="history-id-search">Search by Check-In ID</label>
          <input
            id="history-id-search"
            type="text"
            placeholder="e.g. abc12345"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
          />
        </div>
        <div className="history-filter-field">
          <label htmlFor="history-date-filter">Filter by Date</label>
          <input
            id="history-date-filter"
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />
        </div>
        {hasFilters && (
          <button className="history-filter-clear" onClick={clearAll}>
            Clear
          </button>
        )}
      </div>
      <p className="history-filter-result">
        {resultCount} check-in{resultCount === 1 ? '' : 's'} found
      </p>
    </div>
  );
}

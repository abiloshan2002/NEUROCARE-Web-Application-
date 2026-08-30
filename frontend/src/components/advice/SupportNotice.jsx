import './SupportNotice.css';

export default function SupportNotice({ notice }) {
  if (!notice || !notice.show) return null;

  return (
    <div className={`support-notice ${notice.urgent ? 'urgent' : ''}`}>
      <div className="support-icon">&#9432;</div>
      <div className="support-content">
        <h4 className="support-title">{notice.title}</h4>
        <p className="support-message">{notice.message}</p>
      </div>
    </div>
  );
}

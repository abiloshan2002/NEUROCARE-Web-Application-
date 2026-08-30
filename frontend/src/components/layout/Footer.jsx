import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <p className="footer-disclaimer">
          NeuroCare is a wellness check-in tool and does not provide medical diagnoses.
          If you are in crisis, please contact a healthcare professional or emergency services.
        </p>
        <p className="footer-copy">
          NeuroCare &mdash; AI-Powered Mental Wellness Platform &copy; {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}

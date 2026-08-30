import { Link } from 'react-router-dom';
import { useAuth } from '../context/auth';
import './Home.css';

const FEATURES = [
  { icon: '\uD83E\uDDE0', title: 'AI-Powered Analysis', desc: 'ML models analyse your wellness across multiple dimensions in seconds.' },
  { icon: '\uD83D\uDCCA', title: 'Track Your Progress', desc: 'Visualise trends over time and spot patterns in your mental health.' },
  { icon: '\uD83D\uDCDD', title: 'Personalised Insights', desc: 'Get tailored recommendations based on your unique wellness profile.' },
  { icon: '\uD83D\uDEE1\uFE0F', title: 'Privacy First', desc: 'Your data stays on your device. Nothing is shared externally.' },
];

const STEPS = [
  { num: 1, title: 'Sign Up', desc: 'Create a free account in seconds.' },
  { num: 2, title: 'Complete Check-In', desc: 'Answer 24 simple questions across 6 areas.' },
  { num: 3, title: 'Get Your Report', desc: 'Receive instant AI-driven wellness insights.' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="home-page">
      <section className="hero anim-fade-up">
        <span className="hero-badge anim-fade-down anim-delay-1">AI-Powered Wellness</span>
        <h1 className="hero-title anim-fade-up anim-delay-2">
          Understand Your Mental Wellness
        </h1>
        <p className="hero-desc anim-fade-up anim-delay-3">
          NeuroCare uses machine learning to assess your stress levels and health risks,
          then provides personalised recommendations to help you thrive.
        </p>
        <div className="hero-actions anim-fade-up anim-delay-4">
          {user ? (
            <Link to="/checkin" className="btn btn-primary btn-lg">
              Start Check-In
            </Link>
          ) : (
            <>
              <Link to="/signup" className="btn btn-primary btn-lg">
                Get Started Free
              </Link>
              <Link to="/login" className="btn btn-secondary btn-lg">
                Sign In
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="features">
        {FEATURES.map((f, i) => (
          <div key={f.title} className={`feature-card anim-fade-up anim-delay-${i + 1}`}>
            <span className="feature-icon">{f.icon}</span>
            <h3 className="feature-title">{f.title}</h3>
            <p className="feature-desc">{f.desc}</p>
          </div>
        ))}
      </section>

      <section className="how-it-works">
        <h2 className="section-heading anim-fade-up">How It Works</h2>
        <div className="steps">
          {STEPS.map((s, i) => (
            <div key={s.num} className={`step-item anim-fade-up anim-delay-${i + 1}`}>
              <div className="step-num">{s.num}</div>
              <h4>{s.title}</h4>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="disclaimer-section anim-fade-up">
        <div className="disclaimer-card">
          <strong>Important:</strong> NeuroCare is a wellness screening tool, not a medical diagnostic.
          If you are experiencing a mental health crisis, please contact a qualified professional or
          your local emergency services.
        </div>
      </section>
    </div>
  );
}

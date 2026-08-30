import { useState, useEffect, useRef } from 'react';
import './BreathingExercise.css';

const PHASES = [
  { label: 'Breathe In', duration: 4, color: 'inhale' },
  { label: 'Hold', duration: 4, color: 'hold' },
  { label: 'Breathe Out', duration: 6, color: 'exhale' },
  { label: 'Hold', duration: 2, color: 'hold' },
];

const TOTAL_CYCLES = 5;

export default function BreathingExercise({ onClose }) {
  const [phase, setPhase] = useState(-1);
  const [cycle, setCycle] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const intervalRef = useRef(null);

  const start = () => {
    setIsActive(true);
    setPhase(0);
    setCycle(1);
    setSecondsLeft(PHASES[0].duration);
  };

  useEffect(() => {
    if (!isActive || phase < 0) return;

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          const nextPhase = (phase + 1) % PHASES.length;
          const nextCycle = nextPhase === 0 ? cycle + 1 : cycle;

          if (nextPhase === 0 && nextCycle > TOTAL_CYCLES) {
            clearInterval(intervalRef.current);
            setIsActive(false);
            setIsFinished(true);
            return 0;
          }

          setPhase(nextPhase);
          setCycle(nextCycle);
          return PHASES[nextPhase].duration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [phase, cycle, isActive]);

  const reset = () => {
    clearInterval(intervalRef.current);
    setIsActive(false);
    setPhase(-1);
    setCycle(0);
    setSecondsLeft(0);
    setIsFinished(false);
  };

  const currentPhase = phase >= 0 ? PHASES[phase] : null;

  return (
    <div className="breathing-game">
      <div className="breathing-header">
        <div className="breathing-top-row">
          <button className="btn-back" onClick={onClose}>&larr; Back</button>
          <h3>4-4-6-2 Breathing</h3>
        </div>
        <p className="breathing-subtitle">A calming breath exercise to reduce stress</p>
      </div>

      <div className="breathing-display">
        <div
          className={`breathing-circle ${isActive ? currentPhase.color : ''} ${isFinished ? 'finished' : ''}`}
        >
          <div className="breathing-inner">
            {isFinished ? (
              <>
                <span className="breathing-check">&#10003;</span>
                <span className="breathing-label">Well Done!</span>
              </>
            ) : isActive && currentPhase ? (
              <>
                <span className="breathing-label">{currentPhase.label}</span>
                <span className="breathing-timer">{secondsLeft}</span>
              </>
            ) : (
              <span className="breathing-label">Ready?</span>
            )}
          </div>
        </div>
      </div>

      {isActive && (
        <p className="breathing-cycle">
          Cycle {cycle} of {TOTAL_CYCLES}
        </p>
      )}

      <div className="breathing-actions">
        {!isActive && !isFinished && (
          <button className="btn btn-primary" onClick={start}>
            Start Breathing
          </button>
        )}
        {(isActive || isFinished) && (
          <button className="btn btn-secondary" onClick={reset}>
            Reset
          </button>
        )}
        {isFinished && (
          <button className="btn btn-primary" onClick={onClose}>
            Done
          </button>
        )}
      </div>

      <div className="breathing-pattern">
        <h4>Pattern Guide</h4>
        <div className="pattern-steps">
          {PHASES.map((p, i) => (
            <div key={i} className="pattern-step">
              <span className={`pattern-dot ${p.color}`}>{p.duration}s</span>
              <span className="pattern-label">{p.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

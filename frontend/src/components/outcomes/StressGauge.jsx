import { useEffect, useRef } from 'react';
import './StressGauge.css';

export default function StressGauge({ level, probabilities }) {
  const canvasRef = useRef(null);

  const colors = {
    Low: '#7da07d',
    Moderate: '#c4a86b',
    High: '#c47d7d',
  };

  const numericValue = { Low: 1, Moderate: 2, High: 3 }[level] || 2;
  const angle = (numericValue / 3) * 180;
  const color = colors[level] || '#c4a86b';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const displayW = canvas.clientWidth;
    const displayH = canvas.clientHeight;
    canvas.width = displayW * dpr;
    canvas.height = displayH * dpr;
    ctx.scale(dpr, dpr);

    const cx = displayW / 2;
    const cy = displayH * 0.62;
    const radius = Math.min(displayW, displayH) * 0.4;

    ctx.clearRect(0, 0, displayW, displayH);

    // Background arc
    ctx.beginPath();
    ctx.arc(cx, cy, radius, Math.PI, 2 * Math.PI);
    ctx.strokeStyle = '#e4ded6';
    ctx.lineWidth = Math.max(10, radius * 0.2);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Colored arc
    const endAngle = Math.PI + (angle / 180) * Math.PI;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, Math.PI, endAngle);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(10, radius * 0.2);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Center text
    ctx.fillStyle = color;
    ctx.font = `bold ${Math.max(18, radius * 0.35)}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(level, cx, cy - radius * 0.15);

    ctx.fillStyle = '#8c8680';
    ctx.font = `${Math.max(10, radius * 0.18)}px Inter, sans-serif`;
    ctx.fillText('Stress Level', cx, cy + radius * 0.15);
  }, [level, angle, color]);

  return (
    <div className="stress-gauge">
      <canvas ref={canvasRef} className="gauge-canvas" />
      {probabilities && Object.keys(probabilities).length > 0 && (
        <div className="gauge-probs">
          {Object.entries(probabilities).map(([cls, prob]) => (
            <span key={cls} className="gauge-prob" style={{ color: colors[cls] }}>
              {cls}: {(prob * 100).toFixed(0)}%
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

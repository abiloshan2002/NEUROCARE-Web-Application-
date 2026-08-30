import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import './TrendChart.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function TrendChart({ history }) {
  if (!history || history.length === 0) {
    return (
      <div className="trend-empty">
        <p>Complete your first check-in to see trends here.</p>
      </div>
    );
  }

  const reversedHistory = [...history].reverse();

  const labels = reversedHistory.map((h) => {
    const d = new Date(h.timestamp);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  });

  const data = {
    labels,
    datasets: [
      {
        label: 'Stress Level',
        data: reversedHistory.map((h) => h.stress_numeric),
        borderColor: '#9b8ec4',
        backgroundColor: 'rgba(155, 142, 196, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
      {
        label: 'Health Risk',
        data: reversedHistory.map((h) => h.health_numeric),
        borderColor: '#c4a86b',
        backgroundColor: 'rgba(196, 168, 107, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: { family: 'Inter', size: 13 },
        },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            if (ctx.dataset.label === 'Stress Level') {
              const val = ctx.raw;
              const labels = { 1: 'Low', 2: 'Moderate', 3: 'High' };
              return `Stress: ${labels[val] || val}`;
            }
            return `Health Risk: ${ctx.raw === 0 ? 'Healthy' : 'At Risk'}`;
          },
        },
      },
    },
    scales: {
      y: {
        min: 0,
        max: 3.5,
        ticks: {
          stepSize: 1,
          callback: (val) => {
            if (val === 0) return '';
            if (val === 1) return 'Low';
            if (val === 2) return 'Moderate';
            if (val === 3) return 'High';
            return '';
          },
          font: { family: 'Inter', size: 12 },
        },
        grid: { color: 'rgba(60, 50, 40, 0.06)' },
      },
      x: {
        ticks: { font: { family: 'Inter', size: 12 } },
        grid: { display: false },
      },
    },
  };

  return (
    <div className="trend-chart-wrapper">
      <h3 className="trend-title">Your Wellness Trends</h3>
      <div className="trend-chart">
        <Line data={data} options={options} />
      </div>
    </div>
  );
}

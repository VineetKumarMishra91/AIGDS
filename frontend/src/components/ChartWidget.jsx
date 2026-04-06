import { Line } from 'react-chartjs-2';

export default function ChartWidget({ data, type }) {
  const isVoltage = type === 'voltage';
  
  // Data is already chronologically ascending from the API
  const sortedData = data;

  const chartData = {
    labels: sortedData.map(d => new Date(d.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })),
    datasets: [
      {
        label: isVoltage ? 'Voltage (V)' : 'Load (%)',
        data: sortedData.map(d => isVoltage ? d.voltage : d.load),
        borderColor: isVoltage ? '#f59e0b' : '#3b82f6', // warning or primary
        backgroundColor: isVoltage ? 'rgba(245, 158, 11, 0.1)' : 'rgba(59, 130, 246, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 3,
        pointBackgroundColor: isVoltage ? '#f59e0b' : '#3b82f6',
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: !isVoltage,
        min: isVoltage ? 150 : 0,
        max: isVoltage ? 300 : 100,
        grid: {
          color: '#334155', // slate-700
        },
        ticks: { color: '#94a3b8' } // slate-400
      },
      x: {
        grid: {
          display: false
        },
        ticks: { color: '#94a3b8' }
      }
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: '#1e293b',
        titleColor: '#f8fafc',
        bodyColor: '#f8fafc',
        borderColor: '#334155',
        borderWidth: 1
      }
    },
    animation: {
      duration: 400
    }
  };

  return (
    <div className="glass-panel p-5 h-72 flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-lg">{isVoltage ? 'Voltage Trends' : 'Load Distribution'}</h3>
      </div>
      <div className="flex-1 w-full relative">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}

import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import DataSimulator from '../components/DataSimulator';
import ChartWidget from '../components/ChartWidget';
import { Zap, Activity, AlertTriangle, Cpu, X } from 'lucide-react';

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState([]);
  const [logs, setLogs] = useState([]);
  const [dismissedAlertId, setDismissedAlertId] = useState(null);

  const fetchData = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const [dataRes, logsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/data?limit=20', config),
        axios.get('http://localhost:5000/api/data/logs', config)
      ]);
      
      setData(dataRes.data);
      setLogs(logsRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  useEffect(() => {
    fetchData();
    // Start polling to get the latest data visually if modified by someone else,
    // though the simulator will push data every 4s anyway. Let's poll every 5s.
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handlePushData = async (voltage, load) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post('http://localhost:5000/api/data', { voltage, load }, config);
      // Immediately fetch after push to update UI
      fetchData();
    } catch (err) {
      console.error('Error pushing data:', err);
    }
  };

  const currentReading = data.length > 0 ? data[data.length - 1] : { voltage: 0, load: 0, status: 'Normal', prediction: 'None' };
  const prevReading = data.length > 1 ? data[data.length - 2] : null;

  let voltageTrend = 'stable';
  let loadTrend = 'stable';

  if (prevReading) {
    if (currentReading.voltage > prevReading.voltage) voltageTrend = 'up';
    else if (currentReading.voltage < prevReading.voltage) voltageTrend = 'down';

    if (currentReading.load > prevReading.load) loadTrend = 'up';
    else if (currentReading.load < prevReading.load) loadTrend = 'down';
  }

  // Status computation for cards
  const getVoltageStatus = (v) => {
    if (v < 200 || v > 240) return 'Warning';
    return 'Normal';
  };
  const getLoadStatus = (l) => {
    if (l > 85) return 'Critical';
    if (l > 75) return 'Warning';
    return 'Normal';
  };

  const isPredictingBlackout = currentReading.prediction === 'Micro-Blackout Warning';

  let riskWindowText = '10-30 mins';
  if (isPredictingBlackout) {
    const lastFive = data.slice(-5);
    let critCount = 0;
    lastFive.forEach(reading => {
      // Using same threshold logic from backend calculation
      if (reading.load > 85 || reading.voltage < 200 || reading.voltage > 240) critCount++;
    });

    if (critCount === 2) riskWindowText = '1-2 hrs';
    else if (critCount === 3) riskWindowText = '45-60 mins';
    else if (critCount === 4) riskWindowText = '20-40 mins';
    else if (critCount >= 5) riskWindowText = 'Under 10 mins!';
  }

  return (
    <div className="space-y-6">
      
      {/* ALERTS SECTION */}
      {isPredictingBlackout && currentReading._id !== dismissedAlertId && (
        <div className="bg-danger/20 border-l-4 border-danger p-4 rounded-r-xl flex items-start justify-between gap-4">
          <div className="flex gap-4 items-start">
            <div className="bg-danger/20 p-2 rounded-full text-danger">
              <Cpu size={24} />
            </div>
            <div>
              <h3 className="text-danger font-bold text-lg">AI PREDICTION ALERT: Micro-Blackout Imminent</h3>
              <p className="text-danger/80">Continuous load increases paired with voltage drops detected. Possible micro-blackout in {riskWindowText}.</p>
            </div>
          </div>
          <button onClick={() => setDismissedAlertId(currentReading._id)} className="text-danger hover:text-white transition">
            <X size={20} />
          </button>
        </div>
      )}

      {currentReading.status !== 'Normal' && !isPredictingBlackout && currentReading._id !== dismissedAlertId && (
        <div className={`border-l-4 p-4 rounded-r-xl flex items-start justify-between gap-4 ${currentReading.status === 'Critical' ? 'bg-danger/20 border-danger text-danger' : 'bg-warning/20 border-warning text-warning'}`}>
          <div className="flex gap-4 items-start">
            <div className={`p-2 rounded-full ${currentReading.status === 'Critical' ? 'bg-danger/20' : 'bg-warning/20'}`}>
              <AlertTriangle size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-inherit">System Alert: {currentReading.status}</h3>
              <p className="opacity-80">Check stats. Anomalous readings detected on the grid.</p>
            </div>
          </div>
          <button onClick={() => setDismissedAlertId(currentReading._id)} className="hover:text-white transition opacity-70 hover:opacity-100 text-inherit">
            <X size={20} />
          </button>
        </div>
      )}

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Live Voltage"
          value={currentReading.voltage}
          unit="V"
          icon={<Zap size={24} />}
          status={getVoltageStatus(currentReading.voltage)}
          trend={voltageTrend}
        />
        <StatCard 
          title="Grid Load"
          value={currentReading.load}
          unit="%"
          icon={<Activity size={24} />}
          status={getLoadStatus(currentReading.load)}
          trend={loadTrend}
        />
        <div className="glass-panel p-5 border border-slate-700/50 flex flex-col justify-center">
            <h3 className="text-slate-400 font-medium text-sm mb-2">Overall Grid Status</h3>
            <div className="flex items-center gap-3">
              <div className={`h-4 w-4 rounded-full shadow-lg ${
                currentReading.status === 'Normal' ? 'bg-accent shadow-accent/50' : 
                currentReading.status === 'Warning' ? 'bg-warning shadow-warning/50 animate-pulse' : 
                'bg-danger shadow-danger/50 animate-pulse'
              }`}></div>
              <span className={`text-xl font-bold ${
                currentReading.status === 'Normal' ? 'text-accent' : 
                currentReading.status === 'Warning' ? 'text-warning' : 
                'text-danger'
              }`}>
                {currentReading.status.toUpperCase()}
              </span>
            </div>
        </div>

        <div className={`glass-panel p-5 border ${isPredictingBlackout ? 'border-danger/50 glow-danger bg-danger/10' : 'border-slate-700/50'} flex flex-col justify-center transition-all duration-300`}>
            <div className="flex items-center gap-2 mb-2">
              <Cpu size={16} className={isPredictingBlackout ? 'text-danger' : 'text-slate-400'} />
              <h3 className="text-slate-400 font-medium text-sm">AI Prediction</h3>
            </div>
            
            {isPredictingBlackout ? (
              <div className="flex items-start gap-2">
                 <AlertTriangle className="text-danger flex-shrink-0 mt-0.5" size={20} />
                 <div>
                   <span className="text-sm font-bold text-danger block leading-tight">Micro-Blackout Possible</span>
                   <span className="text-xs text-danger/80 mt-0.5 block">Risk window: {riskWindowText}</span>
                 </div>
              </div>
            ) : (
               <div className="flex items-center gap-2 mt-1">
                 <div className="h-3 w-3 rounded-full bg-accent shadow-lg shadow-accent/50"></div>
                 <span className="text-lg font-bold text-accent">No risk detected</span>
               </div>
            )}
        </div>
      </div>

      {/* CHARTS & SIMULATOR */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ChartWidget data={data} type="voltage" />
          <ChartWidget data={data} type="load" />
        </div>
        
        <div className="space-y-6">
          <DataSimulator onPushData={handlePushData} />
          
          {/* LOGS PANEL */}
          <div className="glass-panel p-5 overflow-hidden flex flex-col h-[400px]">
            <h3 className="font-semibold text-lg border-b border-slate-700/50 pb-3 mb-3">Fault History</h3>
            <div className="overflow-y-auto flex-1 pr-2 space-y-3 custom-scrollbar">
              {logs.length > 0 ? logs.map((log) => (
                <div key={log._id} className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
                  <div className="flex justify-between items-start mb-1">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                      log.prediction === 'Micro-Blackout Warning' ? 'bg-danger/20 text-danger' :
                      log.status === 'Critical' ? 'bg-danger/20 text-danger' : 'bg-warning/20 text-warning'
                    }`}>
                      {log.prediction === 'Micro-Blackout Warning' ? 'BLACKOUT RISK' : log.status}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="text-sm">
                    {`Voltage: ${log.voltage}V | Load: ${log.load}%`}
                  </div>
                </div>
              )) : (
                <div className="text-slate-500 text-sm italic text-center mt-10">No faults recorded yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

import { useState, useEffect } from 'react';
import { Settings, Play, Square, Sliders, Zap } from 'lucide-react';

export default function DataSimulator({ onPushData }) {
  const [autoMode, setAutoMode] = useState(true);
  const [manualVoltage, setManualVoltage] = useState(220);
  const [manualLoad, setManualLoad] = useState(50);
  const [running, setRunning] = useState(true);

  // Auto simulation logic
  useEffect(() => {
    let interval;
    if (autoMode && running) {
      interval = setInterval(() => {
        const rand = Math.random();
        let randomVoltage, randomLoad;
        
        if (rand < 0.75) {
          // 75% chance of Normal state
          randomVoltage = Math.floor(Math.random() * (240 - 200 + 1)) + 200;
          randomLoad = Math.floor(Math.random() * (75 - 30 + 1)) + 30;
        } else if (rand < 0.90) {
          // 15% chance of Warning state (either voltage OR load)
          if (Math.random() > 0.5) {
             const low = Math.random() > 0.5;
             randomVoltage = low ? (Math.floor(Math.random() * (199 - 180 + 1)) + 180) : (Math.floor(Math.random() * (260 - 241 + 1)) + 241);
             randomLoad = Math.floor(Math.random() * (75 - 30 + 1)) + 30;
          } else {
             randomVoltage = Math.floor(Math.random() * (240 - 200 + 1)) + 200;
             randomLoad = Math.floor(Math.random() * (85 - 76 + 1)) + 76;
          }
        } else {
          // 10% chance of Critical state (Load > 85%)
          randomVoltage = Math.floor(Math.random() * (260 - 180 + 1)) + 180;
          randomLoad = Math.floor(Math.random() * (100 - 86 + 1)) + 86;
        }
        
        onPushData(randomVoltage, randomLoad);
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [autoMode, running, onPushData]);

  const handleManualPush = () => {
    onPushData(manualVoltage, manualLoad);
  };

  return (
    <div className="glass-panel p-5">
      <div className="flex items-center justify-between mb-4 border-b border-slate-700/50 pb-3">
        <div className="flex items-center gap-2">
          <Settings className="text-secondary-400 h-5 w-5" />
          <h3 className="font-semibold text-lg">Simulation Controls</h3>
        </div>
        
        <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
          <button 
            onClick={() => setAutoMode(true)}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${autoMode ? 'bg-primary text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Auto
          </button>
          <button 
            onClick={() => {
              setAutoMode(false);
              setRunning(false);
            }}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${!autoMode ? 'bg-primary text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Manual
          </button>
        </div>
      </div>

      {autoMode ? (
        <div className="space-y-4">
          <p className="text-sm text-slate-400">
            System is autonomously generating randomized voltage (180-260V) and load (0-100%) readings every 4 seconds.
          </p>
          <button 
            onClick={() => setRunning(!running)}
            className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg font-medium transition flex items-center justify-center ${running ? 'bg-danger/20 text-danger hover:bg-danger/30' : 'bg-primary/20 text-primary hover:bg-primary/30'}`}
          >
            {running ? <><Square size={18} /> Stop Generator</> : <><Play size={18} /> Start Generator</>}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <label className="text-slate-300 flex items-center gap-1.5"><Zap size={14} className="text-warning"/> Voltage (V)</label>
              <span className="font-mono text-primary font-bold">{manualVoltage}V</span>
            </div>
            <input 
              type="range" 
              min="150" 
              max="300" 
              value={manualVoltage}
              onChange={(e) => setManualVoltage(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="text-xs space-y-1 mt-2 p-2 bg-slate-800/50 rounded border border-slate-700 text-slate-300">
              <div className="flex justify-between"><span className="text-accent font-semibold">Normal</span> <span>200V - 240V</span></div>
              <div className="flex justify-between"><span className="text-warning font-semibold">Warning</span> <span>&lt; 200V or &gt; 240V</span></div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <label className="text-slate-300 flex items-center gap-1.5"><Sliders size={14} className="text-accent"/> Load (%)</label>
              <span className="font-mono text-primary font-bold">{manualLoad}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={manualLoad}
              onChange={(e) => setManualLoad(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="text-xs space-y-1 mt-2 p-2 bg-slate-800/50 rounded border border-slate-700 text-slate-300">
              <div className="flex justify-between"><span className="text-accent font-semibold">Normal</span> <span>0% - 75%</span></div>
              <div className="flex justify-between"><span className="text-warning font-semibold">Warning</span> <span>76% - 85%</span></div>
              <div className="flex justify-between"><span className="text-danger font-semibold">Critical</span> <span>&gt; 85%</span></div>
            </div>
          </div>

          <button 
            onClick={handleManualPush}
            className="w-full bg-primary hover:bg-blue-600 text-white font-medium py-2 rounded-lg transition-colors flex justify-center items-center gap-2 shadow-lg shadow-primary/20"
          >
            Push Data <Play size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

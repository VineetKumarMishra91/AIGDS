import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function StatCard({ title, value, unit, icon, status, trend }) {
  
  let colorClass = 'text-primary';
  let borderClass = 'border-slate-700/50';
  let bgClass = 'bg-secondary/40';

  if (status === 'Warning') {
    colorClass = 'text-warning';
    borderClass = 'border-warning/50 glow-warning';
    bgClass = 'bg-warning/10';
  } else if (status === 'Critical') {
    colorClass = 'text-danger';
    borderClass = 'border-danger/50 glow-danger';
    bgClass = 'bg-danger/10';
  }

  return (
    <div className={`glass-panel p-5 border ${borderClass} transition-all duration-300`}>
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-slate-400 font-medium text-sm">{title}</h3>
        <div className={`p-2 rounded-lg ${bgClass} ${colorClass}`}>
          {icon}
        </div>
      </div>
      <div className="flex items-end gap-1">
        <span className={`text-4xl font-bold tracking-tight ${colorClass}`}>
          {value}
        </span>
        <span className="text-slate-400 font-medium mb-1 mr-2">{unit}</span>
        {trend && (
          <div className={`mb-2 flex items-center ${trend === 'up' ? 'text-danger' : trend === 'down' ? 'text-primary' : 'text-slate-400'}`}>
             {trend === 'up' && <TrendingUp size={20} />}
             {trend === 'down' && <TrendingDown size={20} />}
             {trend === 'stable' && <Minus size={20} />}
          </div>
        )}
      </div>
    </div>
  );
}

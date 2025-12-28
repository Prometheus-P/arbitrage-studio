
import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: number;
  unit: string;
  subValue: string;
  trend: 'up' | 'down';
  color: 'blue' | 'emerald' | 'rose';
  isPercent?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, unit, subValue, trend, color, isPercent }) => {
  const colorMap = {
    blue: 'text-blue-400 border-blue-500/20 bg-blue-500/5',
    emerald: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
    rose: 'text-rose-400 border-rose-500/20 bg-rose-500/5'
  };

  const iconColorMap = {
    blue: 'text-blue-400',
    emerald: 'text-emerald-400',
    rose: 'text-rose-400'
  };

  return (
    <div className={`bg-gray-900/40 border ${colorMap[color]} p-5 rounded-2xl relative overflow-hidden group hover:border-blue-500/50 transition-all`}>
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-500/5 to-transparent rounded-full -mr-8 -mt-8"></div>
      
      <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">{title}</h3>
      <div className="flex items-baseline gap-2">
        <span className={`text-2xl font-mono font-bold ${iconColorMap[color]}`}>
          {isPercent ? value.toFixed(3) : value.toLocaleString()}
        </span>
        <span className="text-sm text-gray-500 font-medium">{unit}</span>
      </div>
      <p className="text-gray-500 text-xs mt-1 font-mono">{subValue}</p>
      
      <div className="mt-4 flex items-center gap-1">
        {trend === 'up' ? (
          <ArrowUpRight className={`w-4 h-4 ${iconColorMap[color]}`} />
        ) : (
          <ArrowDownRight className={`w-4 h-4 ${iconColorMap[color]}`} />
        )}
        <span className={`text-[10px] font-bold ${iconColorMap[color]}`}>
          {trend === 'up' ? '+ACTIVE' : '-TREND'}
        </span>
        <span className="text-[10px] text-gray-600 ml-auto font-mono uppercase tracking-tighter">Real-time Stream</span>
      </div>
    </div>
  );
};

export default MetricCard;


import React from 'react';
import { ChartDataPoint } from '../types';

interface BasisChartProps {
  data: ChartDataPoint[];
}

const BasisChart: React.FC<BasisChartProps> = ({ data }) => {
  if (data.length < 2) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center text-gray-600 font-mono text-sm gap-4">
        <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
        Syncing Parity Data...
      </div>
    );
  }

  const width = 1000;
  const height = 400;
  const padding = 40;

  // Calculate Price Scaling (Y-axis)
  const allPrices = [...data.map(d => d.upbit), ...data.map(d => d.binance)];
  const minPrice = Math.min(...allPrices);
  const maxPrice = Math.max(...allPrices);
  const priceRange = maxPrice - minPrice || 1000;
  
  // Buffers for visual breathing room
  const yMin = minPrice - priceRange * 0.1;
  const yMax = maxPrice + priceRange * 0.1;
  const yRange = yMax - yMin;

  const getPriceY = (val: number) => height - ((val - yMin) / yRange) * (height - padding * 2) - padding;
  const getX = (i: number) => (i / (data.length - 1)) * (width - padding * 2) + padding;

  const upbitPoints = data.map((d, i) => `${getX(i)},${getPriceY(d.upbit)}`).join(' ');
  const binancePoints = data.map((d, i) => `${getX(i)},${getPriceY(d.binance)}`).join(' ');

  // Basis Gradient Area (Visualizing the Gap)
  const areaPoints = [
    ...data.map((d, i) => `${getX(i)},${getPriceY(d.upbit)}`),
    ...data.slice().reverse().map((d, i) => `${getX(data.length - 1 - i)},${getPriceY(d.binance)}`)
  ].join(' ');

  return (
    <div className="w-full h-full relative group">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
        <defs>
          <linearGradient id="gapGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.15" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((v, i) => (
          <g key={i}>
            <line
              x1={padding}
              y1={padding + v * (height - padding * 2)}
              x2={width - padding}
              y2={padding + v * (height - padding * 2)}
              stroke="#1f2937"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <text 
              x={padding - 10} 
              y={padding + v * (height - padding * 2)} 
              fill="#4b5563" 
              fontSize="10" 
              textAnchor="end" 
              dominantBaseline="middle"
              className="font-mono"
            >
              {(yMax - v * yRange).toLocaleString(undefined, {maximumFractionDigits: 0})}
            </text>
          </g>
        ))}

        {/* The "Gap" Area */}
        <polygon
          points={areaPoints}
          fill="url(#gapGradient)"
          className="transition-all duration-500"
        />

        {/* Binance Price Line (Green) */}
        <polyline
          fill="none"
          stroke="#10b981"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={binancePoints}
          className="transition-all duration-500"
          filter="url(#glow)"
        />

        {/* Upbit Price Line (Blue) */}
        <polyline
          fill="none"
          stroke="#3b82f6"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={upbitPoints}
          className="transition-all duration-500"
          filter="url(#glow)"
        />

        {/* Latest price nodes */}
        <circle 
          cx={getX(data.length - 1)} 
          cy={getPriceY(data[data.length - 1].upbit)} 
          r="4" 
          fill="#3b82f6" 
          className="animate-pulse"
        />
        <circle 
          cx={getX(data.length - 1)} 
          cy={getPriceY(data[data.length - 1].binance)} 
          r="4" 
          fill="#10b981" 
          className="animate-pulse"
        />
      </svg>
      
      {/* Dynamic Overlay Info */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-4 pointer-events-none">
        <div className="bg-gray-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-blue-500/20 flex flex-col items-center">
          <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">Spread Gap</span>
          <span className="text-sm font-mono font-bold text-blue-400">
            ₩{(data[data.length - 1].upbit - data[data.length - 1].binance).toLocaleString()}
          </span>
        </div>
        <div className="bg-gray-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-emerald-500/20 flex flex-col items-center">
          <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">Basis Index</span>
          <span className="text-sm font-mono font-bold text-emerald-400">
            {data[data.length - 1].basis.toFixed(3)}%
          </span>
        </div>
      </div>
    </div>
  );
};

export default BasisChart;

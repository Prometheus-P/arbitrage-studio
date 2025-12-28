
import React from 'react';
import { ServerStatus } from '../types';
import { Activity, ShieldCheck, Wifi } from 'lucide-react';

interface ServerStatusPanelProps {
  statuses: ServerStatus[];
}

const ServerStatusPanel: React.FC<ServerStatusPanelProps> = ({ statuses }) => {
  return (
    <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-5 flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-500" />
          <h3 className="font-bold text-sm tracking-tight uppercase">Node Network</h3>
        </div>
        <div className="flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[9px] font-bold text-emerald-400">STABLE</span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {statuses.map((s, i) => (
          <div key={i} className="flex items-center justify-between p-3 bg-gray-800/20 rounded-xl border border-gray-800/50 hover:border-gray-700 transition-colors">
            <div className="flex items-center gap-3">
              <div className={`p-1.5 rounded-lg ${s.status === 'online' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                {s.status === 'online' ? <ShieldCheck className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4 opacity-50" />}
              </div>
              <div>
                <p className="text-xs font-bold text-gray-200">{s.service}</p>
                <p className="text-[10px] text-gray-500 font-mono uppercase tracking-tighter">Latency Sync</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 justify-end">
                <Wifi className="w-3 h-3 text-gray-600" />
                <span className="text-xs font-mono font-bold text-gray-300">{s.latency}ms</span>
              </div>
              <p className={`text-[9px] font-bold ${s.status === 'online' ? 'text-emerald-500' : 'text-rose-500'}`}>
                {s.status.toUpperCase()}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto pt-4 flex items-center justify-center">
        <button className="w-full py-2 border border-gray-800 hover:bg-gray-800 rounded-xl text-[10px] font-bold text-gray-500 tracking-widest transition-colors">
          REFRESH CONNECTIVITY
        </button>
      </div>
    </div>
  );
};

export default ServerStatusPanel;

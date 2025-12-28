
import React, { useState } from 'react';
import { Zap, ShieldAlert, ShoppingCart, LogOut, ArrowRightLeft, MousePointer2, Loader2 } from 'lucide-react';

interface ArbitrageControlProps {
  basisPercent: number;
  annualizedReturn: number;
  onLog: (type: 'BUY' | 'SELL' | 'SYSTEM' | 'ERROR', message: string, status?: 'pending' | 'success' | 'failed') => void;
  currentUpbitPrice: number;
  currentBinancePrice: number;
}

const ArbitrageControl: React.FC<ArbitrageControlProps> = ({ 
  basisPercent, 
  annualizedReturn, 
  onLog, 
  currentUpbitPrice, 
  currentBinancePrice 
}) => {
  const [orderSize, setOrderSize] = useState<number>(0.1);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const handleOpenArbitrage = async () => {
    if (isExecuting) return;
    
    setIsExecuting(true);
    onLog('SYSTEM', `Initiating Arbitrage leg with size ${orderSize} BTC...`, 'pending');

    try {
      // Step 1: Parity Check (Client Side Guard)
      if (basisPercent < 0.1) {
        throw new Error("BASIS_COMPRESSION: Profitability threshold not met.");
      }

      // Step 2: Simulation of concurrent API calls
      // In production, these would be fetch calls to authenticated endpoints
      onLog('BUY', `UPBIT: Sending Market Buy order for ${orderSize} BTC @ ${currentUpbitPrice.toLocaleString()} KRW`);
      onLog('SELL', `BINANCE: Sending Futures Short order for ${orderSize} BTC @ ${currentBinancePrice.toLocaleString()} USDT`);

      await new Promise(resolve => setTimeout(resolve, 800)); // Simulate API latency

      onLog('SYSTEM', `LEG_COMPLETED: Position opened successfully. TXID: UPB_${Math.random().toString(36).substr(7)}`);
      
    } catch (err: any) {
      onLog('ERROR', `EXECUTION_FAILED: ${err.message}`, 'failed');
    } finally {
      setIsExecuting(false);
    }
  };

  const handleExitPositions = async () => {
    if (isExiting) return;

    setIsExiting(true);
    onLog('SYSTEM', "Initiating Exit sequence for all active legs...", 'pending');

    try {
      onLog('SELL', `UPBIT: Selling spot position...`);
      onLog('BUY', `BINANCE: Closing short position...`);

      await new Promise(resolve => setTimeout(resolve, 1200));

      onLog('SYSTEM', "POSITION_CLOSED: Delta-neutralized. All assets liquidated.");
    } catch (err: any) {
      onLog('ERROR', `EXIT_FAILED: ${err.message}`, 'failed');
    } finally {
      setIsExiting(false);
    }
  };

  return (
    <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-5 flex flex-col gap-5 shadow-2xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-2 opacity-5 group-hover:opacity-10 transition-opacity">
        <Zap className="w-16 h-16 text-yellow-500" />
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-yellow-500/10 rounded-lg">
            <Zap className="w-4 h-4 text-yellow-500" />
          </div>
          <h3 className="font-bold text-xs tracking-widest uppercase text-gray-200">Execution Hub</h3>
        </div>
        <span className="text-[10px] font-mono text-gray-500">Manual Slippage Control</span>
      </div>

      <div className="space-y-5">
        {/* APY Visualization */}
        <div className="p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/20">
          <div className="flex justify-between items-end mb-2">
            <div>
              <p className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter">Est. Arbitrage yield</p>
              <span className="text-xl font-mono font-black text-emerald-400">{annualizedReturn.toFixed(2)}% <span className="text-[10px]">APR</span></span>
            </div>
            <ArrowRightLeft className="w-4 h-4 text-emerald-500/40 mb-1" />
          </div>
          <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] transition-all duration-700" 
              style={{ width: `${Math.min(annualizedReturn * 2, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Manual Input */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Trade Quantity</label>
            <span className="text-[11px] font-mono font-bold text-blue-400">{orderSize.toFixed(2)} BTC</span>
          </div>
          <div className="relative group/range">
            <input 
              type="range" 
              min="0.01" 
              max="2.0" 
              step="0.01"
              value={orderSize}
              disabled={isExecuting || isExiting}
              onChange={(e) => setOrderSize(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-500 disabled:opacity-50" 
            />
            <div className="flex justify-between mt-2 text-[9px] text-gray-600 font-mono">
              <span>0.01</span>
              <span>1.0</span>
              <span>2.0</span>
            </div>
          </div>
        </div>

        {/* Manual Action Buttons */}
        <div className="flex flex-col gap-3">
          <button 
            onClick={handleOpenArbitrage}
            disabled={isExecuting || isExiting}
            className="relative group/btn w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800/50 text-white font-black py-4 rounded-xl transition-all shadow-lg shadow-blue-900/20 active:scale-[0.98]"
          >
             {isExecuting ? (
               <Loader2 className="w-5 h-5 animate-spin" />
             ) : (
               <ShoppingCart className="w-5 h-5" />
             )}
             <div className="flex flex-col items-start leading-none text-left">
                <span className="text-xs uppercase">Open Position</span>
                <span className="text-[9px] font-normal opacity-70">Upbit Buy + Binance Short</span>
             </div>
             {!isExecuting && <MousePointer2 className="w-4 h-4 ml-auto opacity-0 group-hover/btn:opacity-100 transition-opacity translate-x-1" />}
          </button>

          <button 
            onClick={handleExitPositions}
            disabled={isExecuting || isExiting}
            className="w-full flex items-center justify-center gap-3 bg-gray-800 hover:bg-rose-900/30 hover:text-rose-400 hover:border-rose-500/50 border border-gray-700 disabled:opacity-50 text-gray-400 font-black py-4 rounded-xl transition-all active:scale-[0.98]"
          >
             {isExiting ? (
               <Loader2 className="w-5 h-5 animate-spin" />
             ) : (
               <LogOut className="w-5 h-5" />
             )}
             <div className="flex flex-col items-start leading-none text-left">
                <span className="text-xs uppercase">Liquidate All</span>
                <span className="text-[9px] font-normal opacity-70">Exit Spot + Close Short</span>
             </div>
          </button>
        </div>
      </div>

      <div className="mt-2 p-3 bg-black/40 rounded-xl border border-gray-800">
        <div className="flex gap-3">
          <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-[10px] text-gray-500 leading-tight">
              <span className="text-rose-400 font-bold">LEG_SYNC:</span> Orders are sent concurrently to minimize leg-slippage risk. Monitor the terminal for fill status.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArbitrageControl;

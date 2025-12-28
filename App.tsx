
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  TrendingUp, 
  Settings2, 
  RefreshCw,
  Cpu,
  Globe,
  Calculator,
  Activity,
  Zap,
  Terminal as TerminalIcon
} from 'lucide-react';
import MetricCard from './components/MetricCard';
import BasisChart from './components/BasisChart';
import OrderBookComponent from './components/OrderBook';
import ArbitrageControl from './components/ArbitrageControl';
import ServerStatusPanel from './components/ServerStatusPanel';
import { ChartDataPoint, ServerStatus } from './types';
import { GoogleGenAI } from '@google/genai';

export interface ExecutionLog {
  id: string;
  time: string;
  type: 'BUY' | 'SELL' | 'SYSTEM' | 'ERROR';
  message: string;
  status: 'pending' | 'success' | 'failed';
}

const App: React.FC = () => {
  const [upbitPrice, setUpbitPrice] = useState<number>(0);
  const [binancePrice, setBinancePrice] = useState<number>(0);
  const [usdKrwRate, setUsdKrwRate] = useState<number>(1412.50); 
  const [fundingRate, setFundingRate] = useState<number>(0.012);
  const [history, setHistory] = useState<ChartDataPoint[]>([]);
  const [aiInsight, setAiInsight] = useState<string>("Initializing high-frequency data streams...");
  const [logs, setLogs] = useState<ExecutionLog[]>([]);
  
  const [servers, setServers] = useState<ServerStatus[]>([
    { service: 'Upbit Node', status: 'online', latency: 24 },
    { service: 'Binance Edge', status: 'online', latency: 72 },
    { service: 'FX Oracle', status: 'online', latency: 140 },
    { service: 'Risk Engine', status: 'online', latency: 2 },
  ]);

  const upbitWsRef = useRef<WebSocket | null>(null);
  const binanceWsRef = useRef<WebSocket | null>(null);

  // Core Arbitrage Calculation
  const binancePriceKrw = binancePrice * usdKrwRate;
  const basisAmount = upbitPrice - binancePriceKrw;
  const basisPercent = binancePriceKrw > 0 ? (basisAmount / binancePriceKrw) * 100 : 0;
  
  // Annualized return (simple approximation for cash-and-carry)
  const annualizedReturn = basisPercent + (fundingRate * 3 * 365);

  const addLog = useCallback((type: ExecutionLog['type'], message: string, status: ExecutionLog['status'] = 'success') => {
    const newLog: ExecutionLog = {
      id: Math.random().toString(36).substr(2, 9),
      time: new Date().toLocaleTimeString('en-GB', { hour12: false }),
      type,
      message,
      status
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50));
  }, []);

  const updateHistory = useCallback(() => {
    if (upbitPrice === 0 || binancePrice === 0) return;
    
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-GB', { hour12: false });
    
    setHistory(prev => {
      const newPoint = {
        time: timeStr,
        basis: parseFloat(basisPercent.toFixed(3)),
        upbit: upbitPrice,
        binance: binancePriceKrw
      };
      return [...prev, newPoint].slice(-50);
    });
  }, [upbitPrice, binancePrice, binancePriceKrw, basisPercent]);

  useEffect(() => {
    const connectUpbit = () => {
      const ws = new WebSocket('wss://api.upbit.com/websocket/v1');
      ws.onopen = () => {
        ws.send(JSON.stringify([{"ticket":"quant-pro"},{"type":"ticker","codes":["KRW-BTC"]}]));
        addLog('SYSTEM', 'Connected to Upbit Data Stream');
      };
      ws.onmessage = (e) => {
        const reader = new FileReader();
        reader.onload = () => {
          const data = JSON.parse(reader.result as string);
          setUpbitPrice(data.trade_price);
        };
        reader.readAsText(e.data);
      };
      ws.onclose = () => setTimeout(connectUpbit, 3000);
      upbitWsRef.current = ws;
    };

    const connectBinance = () => {
      const ws = new WebSocket('wss://fstream.binance.com/ws/btcusdt@ticker');
      ws.onopen = () => addLog('SYSTEM', 'Connected to Binance Futures Stream');
      ws.onmessage = (e) => {
        const data = JSON.parse(e.data);
        setBinancePrice(parseFloat(data.c));
      };
      ws.onclose = () => setTimeout(connectBinance, 3000);
      binanceWsRef.current = ws;
    };

    const fxInterval = setInterval(() => {
      setUsdKrwRate(prev => prev + (Math.random() - 0.5) * 0.05);
    }, 5000);

    connectUpbit();
    connectBinance();

    return () => {
      upbitWsRef.current?.close();
      binanceWsRef.current?.close();
      clearInterval(fxInterval);
    };
  }, [addLog]);

  useEffect(() => {
    const interval = setInterval(updateHistory, 1000);
    return () => clearInterval(interval);
  }, [updateHistory]);

  const fetchAiInsight = async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `System: Manual Trade Quant. Data: Upbit=${upbitPrice}KRW, Binance=${binancePrice}USDT, FX=${usdKrwRate.toFixed(2)}, Basis=${basisPercent.toFixed(2)}%. evaluate manual entry opportunity. 1 sentence.`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      setAiInsight(response.text || "Scanning parity...");
    } catch (err) {
      setAiInsight("AI Engine standby.");
    }
  };

  useEffect(() => {
    if (upbitPrice > 0) {
      fetchAiInsight();
      const interval = setInterval(fetchAiInsight, 30000);
      return () => clearInterval(interval);
    }
  }, [upbitPrice > 0]);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col p-4 md:p-6 gap-6 font-sans">
      {/* Precision Header */}
      <header className="flex flex-col lg:flex-row items-center justify-between bg-gray-900/40 border border-gray-800 p-4 rounded-2xl backdrop-blur-xl sticky top-0 z-50 shadow-xl">
        <div className="flex items-center gap-4 mb-4 lg:mb-0">
          <div className="p-3 bg-blue-600 rounded-xl shadow-lg shadow-blue-900/20">
            <Zap className="w-6 h-6 text-white fill-current" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight flex items-center gap-2">
              BTC ARBITRAGE <span className="bg-blue-600/20 text-blue-500 text-[10px] px-2 py-0.5 rounded border border-blue-500/30">MANUAL V3</span>
            </h1>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <p className="text-[10px] text-gray-500 font-mono font-bold tracking-widest uppercase">Direct Exchange API Access</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0">
          <div className="flex items-center gap-3 bg-black/40 px-4 py-2 rounded-xl border border-gray-800">
            <Globe className="w-4 h-4 text-blue-400" />
            <div className="flex flex-col">
              <span className="text-[9px] text-gray-500 font-bold uppercase">USD/KRW FX</span>
              <span className="text-sm font-mono font-bold">₩{usdKrwRate.toFixed(2)}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-black/40 px-4 py-2 rounded-xl border border-gray-800">
            <RefreshCw className="w-4 h-4 text-emerald-400" />
            <div className="flex flex-col">
              <span className="text-[9px] text-gray-500 font-bold uppercase">Binance Funding</span>
              <span className="text-sm font-mono font-bold">{fundingRate.toFixed(4)}%</span>
            </div>
          </div>
          <button className="p-3 bg-gray-800/50 hover:bg-gray-700 rounded-xl border border-gray-700 transition-all">
            <Settings2 className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sidebar Left: Control & Orderbook */}
        <div className="lg:col-span-3 flex flex-col gap-6 order-2 lg:order-1">
          <ArbitrageControl 
            basisPercent={basisPercent} 
            annualizedReturn={annualizedReturn}
            onLog={addLog}
            currentUpbitPrice={upbitPrice}
            currentBinancePrice={binancePrice}
          />
          <OrderBookComponent price={upbitPrice} />
        </div>

        {/* Center Main: Chart & Metrics */}
        <div className="lg:col-span-6 flex flex-col gap-6 order-1 lg:order-2">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard 
              title="Upbit Spot (₩)" 
              value={upbitPrice} 
              unit="KRW" 
              subValue={`Ref: $${(upbitPrice/usdKrwRate).toLocaleString(undefined, {maximumFractionDigits: 2})}`}
              trend="up"
              color="blue"
            />
            <MetricCard 
              title="Binance Fut ($)" 
              value={binancePrice} 
              unit="USDT" 
              subValue={`Eq: ₩${binancePriceKrw.toLocaleString(undefined, {maximumFractionDigits: 0})}`}
              trend="down"
              color="emerald"
            />
            <MetricCard 
              title="Current Spread" 
              value={basisPercent} 
              unit="%" 
              subValue={`₩${basisAmount.toLocaleString()} Diff`}
              trend={basisPercent > 0 ? 'up' : 'down'}
              color={basisPercent > 2.5 ? 'rose' : 'blue'}
              isPercent
            />
          </div>

          <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-6 flex-1 flex flex-col min-h-[450px] shadow-inner relative overflow-hidden">
             <div className="flex-1">
                <BasisChart data={history} />
             </div>
          </div>

          {/* Execution Log Terminal */}
          <div className="bg-black/60 border border-gray-800 rounded-xl p-4 h-48 flex flex-col overflow-hidden">
            <div className="flex items-center gap-2 mb-3 border-b border-gray-800 pb-2">
              <TerminalIcon className="w-4 h-4 text-gray-500" />
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Execution Terminal</span>
              <span className="ml-auto text-[9px] text-emerald-500 font-mono">STABLE_READY</span>
            </div>
            <div className="flex-1 overflow-y-auto font-mono text-[10px] space-y-1">
              {logs.length === 0 && <div className="text-gray-700 italic">No execution events logged...</div>}
              {logs.map(log => (
                <div key={log.id} className="flex gap-3">
                  <span className="text-gray-600">[{log.time}]</span>
                  <span className={`font-bold ${
                    log.type === 'BUY' ? 'text-blue-400' : 
                    log.type === 'SELL' ? 'text-rose-400' : 
                    log.type === 'ERROR' ? 'text-rose-500' : 'text-gray-400'
                  }`}>{log.type}</span>
                  <span className={log.status === 'failed' ? 'text-rose-400' : 'text-gray-300'}>{log.message}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Right: Math & Servers */}
        <div className="lg:col-span-3 flex flex-col gap-6 order-3">
           <MetricCard 
             title="Binance Funding" 
             value={fundingRate} 
             unit="%" 
             subValue={`Est. 8h yield: ${fundingRate.toFixed(4)}%`}
             trend="up" 
             color="emerald" 
             isPercent 
           />

           <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Calculator className="w-4 h-4 text-gray-400" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Parity Math</h3>
              </div>
              <div className="space-y-3 font-mono text-[11px]">
                <div className="flex justify-between py-1 border-b border-gray-800">
                  <span className="text-gray-500">Binance Price</span>
                  <span>${binancePrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-800">
                  <span className="text-gray-500">Exchange Rate</span>
                  <span>₩{usdKrwRate.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-800">
                  <span className="text-gray-500">Adjusted Bin.</span>
                  <span className="text-emerald-400">₩{binancePriceKrw.toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-800">
                  <span className="text-gray-500">Upbit Spot</span>
                  <span className="text-blue-400">₩{upbitPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-gray-200 font-bold">Basis Gap</span>
                  <span className="text-rose-400 font-bold">₩{basisAmount.toLocaleString()} ({basisPercent.toFixed(2)}%)</span>
                </div>
              </div>
           </div>
           
           <ServerStatusPanel statuses={servers} />
        </div>
      </main>

      <footer className="mt-auto border-t border-gray-900 pt-6 pb-2 flex flex-col md:flex-row justify-between items-center text-[10px] text-gray-600 font-mono tracking-widest">
        <div className="flex gap-6 uppercase">
          <span>Version: 3.1.5-Stable</span>
          <span>Buffer: 1024ms</span>
          <span>Latency: {(servers[0].latency + servers[1].latency) / 2}ms</span>
        </div>
        <div className="flex items-center gap-2 mt-4 md:mt-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
          LIVE DATA SYNC: ENABLED
        </div>
      </footer>
    </div>
  );
};

export default App;

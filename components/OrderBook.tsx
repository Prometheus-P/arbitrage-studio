
import React, { useMemo } from 'react';

interface OrderBookProps {
  price: number;
}

interface EnhancedOrderEntry {
  price: number;
  size: number;
  total: number;
  cumulativeSize: number;
}

const OrderBook: React.FC<OrderBookProps> = ({ price }) => {
  // Simulate high-fidelity order book data
  const generateOrders = (base: number, side: 'bid' | 'ask'): EnhancedOrderEntry[] => {
    let cumulative = 0;
    const orders = Array.from({ length: 12 }).map((_, i) => {
      const step = side === 'ask' ? 500 : -500; // Tighter spreads for simulation
      const orderPrice = base + (i + 1) * step;
      // Exponentially increasing size deeper in the book to simulate real liquidity depth
      const size = Math.random() * (0.5 + i * 0.2) + 0.05;
      cumulative += size;
      return {
        price: orderPrice,
        size: size,
        total: orderPrice * size,
        cumulativeSize: cumulative
      };
    });
    return orders;
  };

  const asks = useMemo(() => generateOrders(price, 'ask').reverse(), [price]);
  const bids = useMemo(() => generateOrders(price, 'bid'), [price]);

  const maxCumulative = useMemo(() => {
    const askMax = asks.length > 0 ? asks[0].cumulativeSize : 0; // Asks are reversed, so index 0 is deepest
    const bidMax = bids.length > 0 ? bids[bids.length - 1].cumulativeSize : 0;
    return Math.max(askMax, bidMax);
  }, [asks, bids]);

  const maxSize = useMemo(() => {
    const all = [...asks, ...bids].map(o => o.size);
    return Math.max(...all, 1);
  }, [asks, bids]);

  return (
    <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-4 flex-1 flex flex-col font-mono text-[10px] select-none shadow-2xl">
      <div className="flex items-center justify-between mb-3 border-b border-gray-800 pb-2 px-1">
        <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Liquid Depth</h3>
        <div className="flex gap-2">
          <span className="text-[9px] text-gray-600">UNIT: BTC</span>
        </div>
      </div>
      
      <div className="grid grid-cols-3 text-gray-500 mb-2 font-bold px-2 uppercase tracking-tighter opacity-70">
        <span>Price</span>
        <span className="text-right">Size</span>
        <span className="text-right">Total</span>
      </div>
      
      {/* Asks (Sell Side) */}
      <div className="flex flex-col gap-[1px] min-h-[160px]">
        {asks.map((order, i) => {
          const depthPercent = (order.cumulativeSize / maxCumulative) * 100;
          const heatPercent = (order.size / maxSize);
          return (
            <div key={`ask-${i}`} className="relative grid grid-cols-3 px-2 py-0.5 group overflow-hidden cursor-crosshair">
              {/* Depth Bar Layer */}
              <div 
                className="absolute right-0 top-0 bottom-0 bg-rose-500/5 transition-all duration-300"
                style={{ width: `${depthPercent}%` }}
              ></div>
              {/* Heatmap Layer - Intensity based on size */}
              <div 
                className="absolute right-0 top-0 bottom-0 border-r-2 border-rose-500/30 transition-all"
                style={{ 
                  width: `${(order.size / maxSize) * 80}%`,
                  backgroundColor: `rgba(244, 63, 94, ${0.05 + heatPercent * 0.15})`
                }}
              ></div>
              
              <span className="text-rose-400 font-bold z-10">{order.price.toLocaleString()}</span>
              <span className="text-gray-300 text-right z-10">{order.size.toFixed(4)}</span>
              <span className="text-gray-500 text-right z-10">{order.cumulativeSize.toFixed(2)}</span>
            </div>
          );
        })}
      </div>

      {/* Mid Price Spread Section */}
      <div className="my-3 py-3 border-y border-gray-800 bg-black/20 rounded-lg flex flex-col items-center justify-center relative overflow-hidden group">
        <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div className="flex items-baseline gap-2 z-10">
          <span className="text-xl font-black text-gray-100 tracking-tighter drop-shadow-[0_0_10px_rgba(255,255,255,0.1)]">
            {price.toLocaleString()}
          </span>
          <span className="text-[10px] text-emerald-500 font-bold">KRW</span>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">Mark Price Connection</span>
        </div>
      </div>

      {/* Bids (Buy Side) */}
      <div className="flex flex-col gap-[1px] min-h-[160px]">
        {bids.map((order, i) => {
          const depthPercent = (order.cumulativeSize / maxCumulative) * 100;
          const heatPercent = (order.size / maxSize);
          return (
            <div key={`bid-${i}`} className="relative grid grid-cols-3 px-2 py-0.5 group overflow-hidden cursor-crosshair">
              {/* Depth Bar Layer */}
              <div 
                className="absolute right-0 top-0 bottom-0 bg-emerald-500/5 transition-all duration-300"
                style={{ width: `${depthPercent}%` }}
              ></div>
              {/* Heatmap Layer */}
              <div 
                className="absolute right-0 top-0 bottom-0 border-r-2 border-emerald-500/30 transition-all"
                style={{ 
                  width: `${(order.size / maxSize) * 80}%`,
                  backgroundColor: `rgba(16, 185, 129, ${0.05 + heatPercent * 0.15})`
                }}
              ></div>
              
              <span className="text-emerald-400 font-bold z-10">{order.price.toLocaleString()}</span>
              <span className="text-gray-300 text-right z-10">{order.size.toFixed(4)}</span>
              <span className="text-gray-500 text-right z-10">{order.cumulativeSize.toFixed(2)}</span>
            </div>
          );
        })}
      </div>

      {/* Spread Indicator */}
      <div className="mt-4 pt-2 border-t border-gray-800 flex justify-between text-[9px] text-gray-600 font-bold uppercase tracking-widest">
        <span>Spread: <span className="text-blue-400">1,000 KRW</span></span>
        <span>Depth: <span className="text-gray-400">{maxCumulative.toFixed(2)} BTC</span></span>
      </div>
    </div>
  );
};

export default OrderBook;

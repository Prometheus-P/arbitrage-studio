
export interface PriceData {
  exchange: 'Upbit' | 'Binance';
  symbol: string;
  price: number;
  change24h: number;
  volume: number;
  timestamp: number;
}

export interface ArbitrageMetrics {
  upbitPriceKrw: number;
  binancePriceUsdt: number;
  usdKrwRate: number;
  binancePriceKrw: number;
  basisAmount: number;
  basisPercent: number;
  fundingRate: number;
  annualizedReturn: number;
}

export interface ServerStatus {
  service: string;
  status: 'online' | 'offline' | 'error';
  latency: number;
}

export interface ChartDataPoint {
  time: string;
  basis: number;
  upbit: number;
  binance: number;
}

export interface OrderBookEntry {
  price: number;
  size: number;
  total: number;
}

export interface OrderBook {
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
}

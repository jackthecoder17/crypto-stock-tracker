export interface CryptoData {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap: number;
  volume_24h: number;
  high_24h: number;
  low_24h: number;
  last_updated: string;
}

export interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  marketCap?: number;
  volume?: number;
  high: number;
  low: number;
  last_updated: string;
}

export interface PriceData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Alert {
  id: string;
  symbol: string;
  name: string;
  type: 'crypto' | 'stock';
  condition: 'above' | 'below';
  targetPrice: number;
  currentPrice: number;
  isActive: boolean;
  createdAt: string;
  triggeredAt?: string;
}

export interface WebSocketMessage {
  stream: string;
  data: {
    s: string; // symbol
    c: string; // close price
    o: string; // open price
    h: string; // high price
    l: string; // low price
    v: string; // volume
    E: number; // event time
  };
}

export interface AssetSearchResult {
  symbol: string;
  name: string;
  type: 'crypto' | 'stock';
}

export interface UserPreferences {
  darkMode: boolean;
  defaultCurrency: string;
  favoriteAssets: string[];
  alertsEnabled: boolean;
}
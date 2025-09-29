import { CryptoData, PriceData } from '@/types';

interface BinanceTicker {
  s: string; // symbol
  c: string; // close price
  P: string; // price change percent
  p: string; // price change
  v: string; // volume
  h: string; // high price
  l: string; // low price
  lastPrice: string;
  priceChange: string;
  priceChangePercent: string;
  volume: string;
  highPrice: string;
  lowPrice: string;
  symbol: string;
}

class BinanceService {
  private ws: WebSocket | null = null;
  private subscriptions: Map<string, (data: CryptoData) => void> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  constructor() {
    this.connect();
  }

  private connect() {
    try {
      this.ws = new WebSocket('wss://stream.binance.com:9443/ws/!ticker@arr');
      
      this.ws.onopen = () => {
        console.log('Connected to Binance WebSocket');
        this.reconnectAttempts = 0;
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onclose = () => {
        console.log('Binance WebSocket connection closed');
        this.reconnect();
      };

      this.ws.onerror = (error) => {
        console.error('Binance WebSocket error:', error);
      };
    } catch (error) {
      console.error('Failed to connect to Binance WebSocket:', error);
      this.reconnect();
    }
  }

  private reconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.pow(2, this.reconnectAttempts) * 1000;
      console.log(`Reconnecting to Binance WebSocket in ${delay}ms (attempt ${this.reconnectAttempts})`);
      setTimeout(() => this.connect(), delay);
    }
  }

  private handleMessage(data: BinanceTicker[]) {
    data.forEach((ticker: BinanceTicker) => {
      const symbol = ticker.s;
      const callback = this.subscriptions.get(symbol);
      if (callback) {
        const cryptoData: CryptoData = {
          id: symbol.toLowerCase(),
          symbol: symbol,
          name: symbol,
          current_price: parseFloat(ticker.c),
          price_change_24h: parseFloat(ticker.P),
          price_change_percentage_24h: parseFloat(ticker.P),
          market_cap: 0,
          volume_24h: parseFloat(ticker.v),
          high_24h: parseFloat(ticker.h),
          low_24h: parseFloat(ticker.l),
          last_updated: new Date().toISOString(),
        };
        callback(cryptoData);
      }
    });
  }

  subscribe(symbol: string, callback: (data: CryptoData) => void) {
    this.subscriptions.set(symbol, callback);
  }

  unsubscribe(symbol: string) {
    this.subscriptions.delete(symbol);
  }

  async getCryptoData(symbols: string[]): Promise<CryptoData[]> {
    try {
      const symbolsStr = symbols.map(s => `"${s}USDT"`).join(',');
      const response = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbols=[${symbolsStr}]`);
      const data = await response.json();
      
      return data.map((ticker: BinanceTicker) => ({
        id: ticker.symbol.toLowerCase(),
        symbol: ticker.symbol,
        name: ticker.symbol,
        current_price: parseFloat(ticker.lastPrice),
        price_change_24h: parseFloat(ticker.priceChange),
        price_change_percentage_24h: parseFloat(ticker.priceChangePercent),
        market_cap: 0,
        volume_24h: parseFloat(ticker.volume),
        high_24h: parseFloat(ticker.highPrice),
        low_24h: parseFloat(ticker.lowPrice),
        last_updated: new Date().toISOString(),
      }));
    } catch (error) {
      console.error('Error fetching crypto data:', error);
      return [];
    }
  }

  async getHistoricalData(symbol: string, interval: string = '1h', limit: number = 100): Promise<PriceData[]> {
    try {
      const response = await fetch(
        `https://api.binance.com/api/v3/klines?symbol=${symbol}USDT&interval=${interval}&limit=${limit}`
      );
      const data = await response.json();
      
      return data.map((kline: (string | number)[]) => ({
        timestamp: Number(kline[0]),
        open: parseFloat(String(kline[1])),
        high: parseFloat(String(kline[2])),
        low: parseFloat(String(kline[3])),
        close: parseFloat(String(kline[4])),
        volume: parseFloat(String(kline[5])),
      }));
    } catch (error) {
      console.error('Error fetching historical data:', error);
      return [];
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.subscriptions.clear();
  }
}

export const binanceService = new BinanceService();
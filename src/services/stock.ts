import { StockData } from '@/types';

// Mock stock data for demonstration (in production, you'd use a proper API)
const mockStockData: Record<string, StockData> = {
  'AAPL': {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    price: 178.50,
    change: 2.45,
    changePercent: 1.39,
    marketCap: 2800000000000,
    volume: 45678900,
    high: 179.23,
    low: 176.12,
    last_updated: new Date().toISOString(),
  },
  'GOOGL': {
    symbol: 'GOOGL',
    name: 'Alphabet Inc.',
    price: 134.25,
    change: -1.85,
    changePercent: -1.36,
    marketCap: 1700000000000,
    volume: 28456700,
    high: 136.45,
    low: 133.89,
    last_updated: new Date().toISOString(),
  },
  'MSFT': {
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    price: 412.80,
    change: 5.67,
    changePercent: 1.39,
    marketCap: 3100000000000,
    volume: 35789100,
    high: 415.20,
    low: 408.90,
    last_updated: new Date().toISOString(),
  },
  'AMZN': {
    symbol: 'AMZN',
    name: 'Amazon.com Inc.',
    price: 145.67,
    change: 3.21,
    changePercent: 2.25,
    marketCap: 1500000000000,
    volume: 41234500,
    high: 147.89,
    low: 143.45,
    last_updated: new Date().toISOString(),
  },
  'TSLA': {
    symbol: 'TSLA',
    name: 'Tesla Inc.',
    price: 248.90,
    change: -8.45,
    changePercent: -3.28,
    marketCap: 790000000000,
    volume: 67890100,
    high: 256.78,
    low: 245.67,
    last_updated: new Date().toISOString(),
  },
  'NVDA': {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    price: 876.45,
    change: 28.90,
    changePercent: 3.41,
    marketCap: 2200000000000,
    volume: 52345600,
    high: 885.67,
    low: 867.23,
    last_updated: new Date().toISOString(),
  },
  'META': {
    symbol: 'META',
    name: 'Meta Platforms Inc.',
    price: 498.32,
    change: 12.45,
    changePercent: 2.56,
    marketCap: 1300000000000,
    volume: 28901200,
    high: 502.78,
    low: 487.90,
    last_updated: new Date().toISOString(),
  },
  'NFLX': {
    symbol: 'NFLX',
    name: 'Netflix Inc.',
    price: 645.23,
    change: -15.67,
    changePercent: -2.37,
    marketCap: 285000000000,
    volume: 18456700,
    high: 658.90,
    low: 642.10,
    last_updated: new Date().toISOString(),
  },
};

class StockService {
  private updateInterval: NodeJS.Timeout | null = null;
  private subscribers: Set<(data: StockData[]) => void> = new Set();

  constructor() {
    this.startRealTimeUpdates();
  }

  private startRealTimeUpdates() {
    // Simulate real-time updates every 5 seconds
    this.updateInterval = setInterval(() => {
      this.updateMockPrices();
      this.notifySubscribers();
    }, 5000);
  }

  private updateMockPrices() {
    Object.keys(mockStockData).forEach(symbol => {
      const stock = mockStockData[symbol];
      // Simulate price changes
      const changePercent = (Math.random() - 0.5) * 0.1; // ±5% max change
      const priceChange = stock.price * changePercent;
      
      stock.price = Math.max(0.01, stock.price + priceChange);
      stock.change = priceChange;
      stock.changePercent = changePercent * 100;
      stock.last_updated = new Date().toISOString();
      
      // Update high/low
      if (stock.price > stock.high) stock.high = stock.price;
      if (stock.price < stock.low) stock.low = stock.price;
      
      // Simulate volume changes
      if (stock.volume) {
        stock.volume = Math.floor(stock.volume * (0.9 + Math.random() * 0.2));
      }
    });
  }

  private notifySubscribers() {
    const data = Object.values(mockStockData);
    this.subscribers.forEach(callback => callback(data));
  }

  async getStockData(symbols: string[]): Promise<StockData[]> {
    // Return data for requested symbols
    const results: StockData[] = [];
    
    for (const symbol of symbols) {
      if (mockStockData[symbol]) {
        results.push({ ...mockStockData[symbol] });
      }
    }
    
    return results;
  }

  subscribe(callback: (data: StockData[]) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  async searchStocks(query: string): Promise<{ symbol: string; name: string }[]> {
    const allStocks = [
      { symbol: 'AAPL', name: 'Apple Inc.' },
      { symbol: 'GOOGL', name: 'Alphabet Inc.' },
      { symbol: 'MSFT', name: 'Microsoft Corporation' },
      { symbol: 'AMZN', name: 'Amazon.com Inc.' },
      { symbol: 'TSLA', name: 'Tesla Inc.' },
      { symbol: 'NVDA', name: 'NVIDIA Corporation' },
      { symbol: 'META', name: 'Meta Platforms Inc.' },
      { symbol: 'NFLX', name: 'Netflix Inc.' },
      { symbol: 'AMD', name: 'Advanced Micro Devices' },
      { symbol: 'INTC', name: 'Intel Corporation' },
      { symbol: 'CRM', name: 'Salesforce Inc.' },
      { symbol: 'ORCL', name: 'Oracle Corporation' },
      { symbol: 'ADBE', name: 'Adobe Inc.' },
      { symbol: 'CSCO', name: 'Cisco Systems Inc.' },
      { symbol: 'PEP', name: 'PepsiCo Inc.' },
      { symbol: 'KO', name: 'The Coca-Cola Company' },
      { symbol: 'DIS', name: 'The Walt Disney Company' },
      { symbol: 'PYPL', name: 'PayPal Holdings Inc.' },
      { symbol: 'UBER', name: 'Uber Technologies Inc.' },
      { symbol: 'SPOT', name: 'Spotify Technology S.A.' },
    ];
    
    return allStocks.filter(stock => 
      stock.symbol.toLowerCase().includes(query.toLowerCase()) ||
      stock.name.toLowerCase().includes(query.toLowerCase())
    );
  }

  destroy() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
    this.subscribers.clear();
  }
}

export const stockService = new StockService();
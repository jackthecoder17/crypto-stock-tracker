'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, TrendingDown, Activity, DollarSign, BarChart3, Globe, Zap } from 'lucide-react';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';

interface MarketStats {
  totalMarketCap: number;
  totalMarketCapChange: number;
  totalVolume24h: number;
  bitcoinDominance: number;
  activeTokens: number;
  fearGreedIndex: number;
  fearGreedLabel: string;
}

interface TopMover {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  type: 'crypto' | 'stock';
}

interface MarketIndex {
  name: string;
  symbol: string;
  value: number;
  change: number;
  changePercent: number;
}

export default function MarketOverview() {
  const [marketStats, setMarketStats] = useState<MarketStats>({
    totalMarketCap: 2340000000000,
    totalMarketCapChange: 2.45,
    totalVolume24h: 89500000000,
    bitcoinDominance: 52.3,
    activeTokens: 26847,
    fearGreedIndex: 72,
    fearGreedLabel: 'Greed'
  });

  const [topGainers, setTopGainers] = useState<TopMover[]>([
    { symbol: 'NVDA', name: 'NVIDIA Corp', price: 876.45, changePercent: 8.90, type: 'stock' },
    { symbol: 'SOL', name: 'Solana', price: 145.67, changePercent: 7.23, type: 'crypto' },
    { symbol: 'AVAX', name: 'Avalanche', price: 34.21, changePercent: 6.78, type: 'crypto' },
    { symbol: 'META', name: 'Meta Platforms', price: 498.32, changePercent: 5.67, type: 'stock' },
    { symbol: 'BNB', name: 'BNB', price: 612.45, changePercent: 4.89, type: 'crypto' }
  ]);

  const [topLosers, setTopLosers] = useState<TopMover[]>([
    { symbol: 'TSLA', name: 'Tesla Inc', price: 248.90, changePercent: -4.56, type: 'stock' },
    { symbol: 'ADA', name: 'Cardano', price: 0.67, changePercent: -3.89, type: 'crypto' },
    { symbol: 'NFLX', name: 'Netflix Inc', price: 645.23, changePercent: -3.21, type: 'stock' },
    { symbol: 'DOT', name: 'Polkadot', price: 7.89, changePercent: -2.98, type: 'crypto' },
    { symbol: 'MATIC', name: 'Polygon', price: 0.98, changePercent: -2.45, type: 'crypto' }
  ]);

  const [marketIndices, setMarketIndices] = useState<MarketIndex[]>([
    { name: 'S&P 500', symbol: 'SPX', value: 4567.89, change: 23.45, changePercent: 0.51 },
    { name: 'NASDAQ', symbol: 'IXIC', value: 14234.56, change: -45.67, changePercent: -0.32 },
    { name: 'Dow Jones', symbol: 'DJI', value: 34567.12, change: 156.78, changePercent: 0.45 },
    { name: 'Russell 2000', symbol: 'RUT', value: 1987.34, change: -12.34, changePercent: -0.62 }
  ]);

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      // Update market stats
      setMarketStats(prev => ({
        ...prev,
        totalMarketCap: prev.totalMarketCap * (1 + (Math.random() - 0.5) * 0.001),
        totalMarketCapChange: (Math.random() - 0.5) * 5,
        totalVolume24h: prev.totalVolume24h * (1 + (Math.random() - 0.5) * 0.1),
        bitcoinDominance: Math.max(45, Math.min(60, prev.bitcoinDominance + (Math.random() - 0.5) * 0.5)),
        fearGreedIndex: Math.max(0, Math.min(100, prev.fearGreedIndex + (Math.random() - 0.5) * 5))
      }));

      // Update top movers with small random changes
      setTopGainers(prev => prev.map(item => ({
        ...item,
        price: item.price * (1 + (Math.random() - 0.5) * 0.01),
        changePercent: item.changePercent + (Math.random() - 0.5) * 0.5
      })));

      setTopLosers(prev => prev.map(item => ({
        ...item,
        price: item.price * (1 + (Math.random() - 0.5) * 0.01),
        changePercent: item.changePercent + (Math.random() - 0.5) * 0.5
      })));

      // Update indices
      setMarketIndices(prev => prev.map(index => ({
        ...index,
        value: index.value * (1 + (Math.random() - 0.5) * 0.001),
        change: (Math.random() - 0.5) * 100,
        changePercent: (Math.random() - 0.5) * 2
      })));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getFearGreedColor = (index: number) => {
    if (index <= 25) return 'text-red-600 bg-red-100';
    if (index <= 45) return 'text-orange-600 bg-orange-100';
    if (index <= 55) return 'text-yellow-600 bg-yellow-100';
    if (index <= 75) return 'text-green-600 bg-green-100';
    return 'text-emerald-600 bg-emerald-100';
  };

  const getFearGreedLabel = (index: number) => {
    if (index <= 25) return 'Extreme Fear';
    if (index <= 45) return 'Fear';
    if (index <= 55) return 'Neutral';
    if (index <= 75) return 'Greed';
    return 'Extreme Greed';
  };

  return (
    <div className="space-y-6">
      {/* Market Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Market Cap</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(marketStats.totalMarketCap, 'USD').replace('.00', 'T')}</div>
            <p className={`text-xs ${marketStats.totalMarketCapChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatPercentage(marketStats.totalMarketCapChange)} from yesterday
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">24h Volume</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(marketStats.totalVolume24h)}</div>
            <p className="text-xs text-muted-foreground">Trading volume</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">BTC Dominance</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{marketStats.bitcoinDominance.toFixed(1)}%</div>
            <Progress value={marketStats.bitcoinDominance} className="h-2 mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fear & Greed</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <div className="text-2xl font-bold">{marketStats.fearGreedIndex}</div>
              <Badge className={getFearGreedColor(marketStats.fearGreedIndex)}>
                {getFearGreedLabel(marketStats.fearGreedIndex)}
              </Badge>
            </div>
            <Progress value={marketStats.fearGreedIndex} className="h-2 mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Market Indices */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Globe className="mr-2 h-5 w-5" />
            Market Indices
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {marketIndices.map((index) => (
              <div key={index.symbol} className="flex flex-col space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{index.name}</span>
                  <Badge variant="outline">{index.symbol}</Badge>
                </div>
                <div className="text-lg font-bold">{formatNumber(index.value)}</div>
                <div className={`text-sm flex items-center ${
                  index.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {index.changePercent >= 0 ? (
                    <TrendingUp className="mr-1 h-3 w-3" />
                  ) : (
                    <TrendingDown className="mr-1 h-3 w-3" />
                  )}
                  {formatPercentage(Math.abs(index.changePercent))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Top Movers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Gainers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-green-600">
              <TrendingUp className="mr-2 h-5 w-5" />
              Top Gainers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topGainers.map((asset, index) => (
                <div key={asset.symbol} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-sm font-medium text-muted-foreground">#{index + 1}</div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{asset.symbol}</span>
                        <Badge variant="outline" className="text-xs">
                          {asset.type.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">{asset.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{formatCurrency(asset.price)}</div>
                    <div className="text-sm text-green-600 flex items-center">
                      <TrendingUp className="mr-1 h-3 w-3" />
                      {formatPercentage(asset.changePercent)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Losers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-red-600">
              <TrendingDown className="mr-2 h-5 w-5" />
              Top Losers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topLosers.map((asset, index) => (
                <div key={asset.symbol} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-sm font-medium text-muted-foreground">#{index + 1}</div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{asset.symbol}</span>
                        <Badge variant="outline" className="text-xs">
                          {asset.type.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">{asset.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{formatCurrency(asset.price)}</div>
                    <div className="text-sm text-red-600 flex items-center">
                      <TrendingDown className="mr-1 h-3 w-3" />
                      {formatPercentage(Math.abs(asset.changePercent))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Market Sentiment & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Active Cryptocurrencies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{marketStats.activeTokens.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Tokens tracked</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Market Sentiment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <div className="text-2xl">📈</div>
              <div>
                <div className="font-medium">Bullish</div>
                <div className="text-xs text-muted-foreground">Based on market trends</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Next Update</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Real-time</div>
            <p className="text-xs text-muted-foreground">Live market data</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
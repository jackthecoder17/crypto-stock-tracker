'use client';

import { useState, useEffect } from 'react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Activity, BarChart3 } from 'lucide-react';
import { formatCurrency, formatPercentage } from '@/lib/utils';

interface PriceChartProps {
  symbol: string;
  name: string;
  type: 'crypto' | 'stock';
  currentPrice: number;
}

interface ChartData {
  time: string;
  timestamp: number;
  price: number;
  volume: number;
  high: number;
  low: number;
  open: number;
  close: number;
}

export default function PriceChart({ symbol, name, type, currentPrice }: PriceChartProps) {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartType, setChartType] = useState<'line' | 'area' | 'candlestick' | 'volume'>('line');
  const [timeframe, setTimeframe] = useState<'1h' | '4h' | '1d' | '1w'>('1d');

  useEffect(() => {
    const generateChartData = () => {
      const now = Date.now();
      const data: ChartData[] = [];
      const points = timeframe === '1h' ? 24 : timeframe === '4h' ? 30 : timeframe === '1d' ? 30 : 52;
      const interval = timeframe === '1h' ? 3600000 : timeframe === '4h' ? 14400000 : timeframe === '1d' ? 86400000 : 604800000;

      let basePrice = currentPrice || 50000;
      
      for (let i = points; i >= 0; i--) {
        const timestamp = now - (i * interval);
        const volatility = type === 'crypto' ? 0.03 : 0.015;
        const trend = Math.sin(i * 0.1) * 0.01; // Add some trend
        const change = (Math.random() - 0.5) * volatility + trend;
        
        const open = basePrice;
        const close = Math.max(basePrice * (1 + change), 0.01);
        const high = Math.max(open, close) * (1 + Math.random() * 0.02);
        const low = Math.min(open, close) * (1 - Math.random() * 0.02);
        
        const timeStr = timeframe === '1h' || timeframe === '4h' 
          ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : new Date(timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
        
        data.push({
          time: timeStr,
          timestamp,
          price: close,
          volume: Math.floor(Math.random() * 5000000 + 500000),
          high,
          low,
          open,
          close
        });
        
        basePrice = close;
      }
      
      return data.sort((a, b) => a.timestamp - b.timestamp);
    };

    setLoading(true);
    setError(null);
    
    // Simulate API delay
    setTimeout(() => {
      try {
        const data = generateChartData();
        setChartData(data);
        setLoading(false);
      } catch {
        setError('Failed to load chart data');
        setLoading(false);
      }
    }, 500);
  }, [symbol, type, currentPrice, timeframe]);

  const formatTooltipValue = (value: number, name: string) => {
    if (name === 'volume') {
      return [value.toLocaleString(), 'Volume'];
    }
    return [formatCurrency(value), 'Price'];
  };

  const renderChart = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-64 text-muted-foreground">
          <p>{error}</p>
        </div>
      );
    }

    const commonProps = {
      data: chartData,
      margin: { top: 5, right: 30, left: 20, bottom: 5 }
    };

    switch (chartType) {
      case 'area':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart {...commonProps}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="time" 
                className="text-xs"
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                domain={['auto', 'auto']}
                className="text-xs"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => formatCurrency(value)}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
                formatter={formatTooltipValue}
              />
              <Area 
                type="monotone" 
                dataKey="price" 
                stroke="hsl(var(--primary))" 
                fillOpacity={1}
                fill="url(#colorPrice)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'volume':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="time" 
                className="text-xs"
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                className="text-xs"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => (value / 1000000).toFixed(1) + 'M'}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
                formatter={(value: number) => [value.toLocaleString(), 'Volume']}
              />
              <Bar 
                dataKey="volume" 
                fill="hsl(var(--primary))"
                opacity={0.7}
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'candlestick':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="time" 
                className="text-xs"
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                domain={['auto', 'auto']}
                className="text-xs"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => formatCurrency(value)}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
                formatter={(value, name, props) => {
                  if (props.payload) {
                    const { open, high, low, close } = props.payload;
                    return [
                      <div key="ohlc" className="space-y-1">
                        <div>Open: {formatCurrency(open)}</div>
                        <div>High: {formatCurrency(high)}</div>
                        <div>Low: {formatCurrency(low)}</div>
                        <div>Close: {formatCurrency(close)}</div>
                      </div>,
                      'OHLC'
                    ];
                  }
                  return [formatCurrency(value as number), 'Price'];
                }}
              />
              <Line 
                type="monotone" 
                dataKey="high" 
                stroke="#22c55e" 
                strokeWidth={1}
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="low" 
                stroke="#ef4444" 
                strokeWidth={1}
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="close" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      default: // line
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="time" 
                className="text-xs"
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                domain={['auto', 'auto']}
                className="text-xs"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => formatCurrency(value)}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
                formatter={formatTooltipValue}
              />
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        );
    }
  };

  const currentData = chartData[chartData.length - 1];
  const previousData = chartData[chartData.length - 2];
  const change = currentData && previousData ? currentData.price - previousData.price : 0;
  const changePercent = currentData && previousData ? (change / previousData.price) * 100 : 0;
  const isPositive = change >= 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {symbol.toUpperCase()}
              <Badge variant="secondary">{type.toUpperCase()}</Badge>
            </CardTitle>
            <p className="text-sm text-muted-foreground">{name}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{formatCurrency(currentPrice)}</div>
            <div className={`flex items-center gap-1 text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              {formatPercentage(changePercent)}
            </div>
          </div>
        </div>
        
        {/* Chart Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mt-4">
          <Tabs value={chartType} onValueChange={(value) => setChartType(value as 'line' | 'area' | 'candlestick' | 'volume')} className="flex-1">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="line" className="flex items-center gap-1">
                <Activity className="w-4 h-4" />
                Line
              </TabsTrigger>
              <TabsTrigger value="area" className="flex items-center gap-1">
                <TrendingUp className="w-4 h-4" />
                Area
              </TabsTrigger>
              <TabsTrigger value="candlestick" className="flex items-center gap-1">
                <BarChart3 className="w-4 h-4" />
                OHLC
              </TabsTrigger>
              <TabsTrigger value="volume" className="flex items-center gap-1">
                <BarChart3 className="w-4 h-4" />
                Volume
              </TabsTrigger>
            </TabsList>
          </Tabs>
          
          <Tabs value={timeframe} onValueChange={(value) => setTimeframe(value as '1h' | '4h' | '1d' | '1w')}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="1h">1H</TabsTrigger>
              <TabsTrigger value="4h">4H</TabsTrigger>
              <TabsTrigger value="1d">1D</TabsTrigger>
              <TabsTrigger value="1w">1W</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      
      <CardContent>
        {renderChart()}
        
        {/* Chart Statistics */}
        {currentData && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t">
            <div>
              <p className="text-sm text-muted-foreground">24h High</p>
              <p className="font-semibold">{formatCurrency(currentData.high)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">24h Low</p>
              <p className="font-semibold">{formatCurrency(currentData.low)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">24h Volume</p>
              <p className="font-semibold">{currentData.volume.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Open</p>
              <p className="font-semibold">{formatCurrency(currentData.open)}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
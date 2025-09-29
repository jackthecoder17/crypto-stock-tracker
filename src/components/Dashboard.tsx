'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, TrendingDown, Search, Bell, Star, BarChart3 } from 'lucide-react';
import { CryptoData, StockData } from '@/types';
import { formatCurrency, formatPercentage } from '@/lib/utils';
import { binanceService } from '@/services/binance';
import { stockService } from '@/services/stock';
import { alertService } from '@/services/alerts';
import PriceChart from './PriceChart';
import MarketOverview from '@/components/MarketOverview';
import AlertManager from '@/components/AlertManager';
import { ModeToggle } from '@/components/mode-toggle';

interface AssetCardProps {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume?: number;
  high: number;
  low: number;
  type: 'crypto' | 'stock';
  onCreateAlert: () => void;
  onShowChart: () => void;
}

function AssetCard({ 
  symbol, 
  name, 
  price, 
  change, 
  changePercent, 
  volume, 
  high, 
  low, 
  type,
  onCreateAlert,
  onShowChart
}: AssetCardProps) {
  const isPositive = change >= 0;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {symbol}
          <Badge variant="outline" className="ml-2 text-xs">
            {type.toUpperCase()}
          </Badge>
        </CardTitle>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onShowChart}
            className="h-8 w-8 p-0"
          >
            <BarChart3 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onCreateAlert}
            className="h-8 w-8 p-0"
          >
            <Bell className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <Star className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {formatCurrency(price)}
        </div>
        <p className="text-xs text-muted-foreground mb-2">
          {name}
        </p>
        <div className={`flex items-center text-sm ${
          isPositive ? 'text-green-600' : 'text-red-600'
        }`}>
          {isPositive ? (
            <TrendingUp className="mr-1 h-4 w-4" />
          ) : (
            <TrendingDown className="mr-1 h-4 w-4" />
          )}
          {formatCurrency(Math.abs(change))} ({formatPercentage(changePercent)})
        </div>
        <div className="text-xs text-muted-foreground mt-2">
          <div>High: {formatCurrency(high)}</div>
          <div>Low: {formatCurrency(low)}</div>
          {volume && <div>Volume: {volume.toLocaleString()}</div>}
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const [cryptoData, setCryptoData] = useState<CryptoData[]>([]);
  const [stockData, setStockData] = useState<StockData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState<{
    symbol: string;
    name: string;
    price: number;
    type: 'crypto' | 'stock';
  } | null>(null);
  const [showChart, setShowChart] = useState(false);
  const [currentTab, setCurrentTab] = useState('overview');

  // Popular crypto symbols
  const popularCryptos = ['BTC', 'ETH', 'BNB', 'ADA', 'SOL', 'DOT', 'AVAX', 'MATIC'];
  
  // Popular stock symbols
  const popularStocks = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'NVDA'];

  const loadInitialData = async () => {
    try {
      setLoading(true);
      
      // Load crypto data
      const cryptoPromise = binanceService.getCryptoData(popularCryptos);
      
      // Load stock data
      const stockPromise = stockService.getStockData(popularStocks);
      
      const [cryptoResults, stockResults] = await Promise.all([
        cryptoPromise,
        stockPromise
      ]);
      
      setCryptoData(cryptoResults);
      setStockData(stockResults);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
    
    // Set up real-time subscriptions for crypto
    popularCryptos.forEach(symbol => {
      binanceService.subscribe(symbol + 'USDT', (data) => {
        setCryptoData(prev => {
          const index = prev.findIndex(item => item.symbol === data.symbol);
          if (index !== -1) {
            const newData = [...prev];
            newData[index] = data;
            // Check alerts
            alertService.checkAlerts(data.symbol, data.current_price);
            return newData;
          }
          return prev;
        });
      });
    });

    // Set up real-time subscriptions for stocks
    const stockUnsubscribe = stockService.subscribe((stockData) => {
      setStockData(stockData.filter(stock => popularStocks.includes(stock.symbol)));
      
      // Check alerts for stocks
      stockData.forEach(stock => {
        alertService.checkAlerts(stock.symbol, stock.price);
      });
    });

    return () => {
      binanceService.disconnect();
      stockUnsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // We'll disable the eslint warning as we want this to run only once

  const handleCreateAlert = (asset: {
    symbol: string;
    name: string;
    price: number;
    type: 'crypto' | 'stock';
  }) => {
    setSelectedAsset(asset);
    setCurrentTab('alerts');
  };

  const handleShowChart = (asset: {
    symbol: string;
    name: string;
    price: number;
    type: 'crypto' | 'stock';
  }) => {
    setSelectedAsset(asset);
    setShowChart(true);
    setCurrentTab('charts');
  };

  const filteredCrypto = cryptoData.filter(item =>
    item.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredStocks = stockData.filter(item =>
    item.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading market data...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Crypto & Stock Tracker
              </h1>
              <p className="text-muted-foreground">
                Real-time market data and price alerts
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Search */}
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search assets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              {/* Theme Toggle */}
              <ModeToggle />
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="market">Market</TabsTrigger>
              <TabsTrigger value="charts">Charts</TabsTrigger>
              <TabsTrigger value="alerts">Alerts</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-4">
              <Tabs defaultValue="crypto" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="crypto">Cryptocurrencies</TabsTrigger>
                  <TabsTrigger value="stocks">Stocks</TabsTrigger>
                </TabsList>
                
                <TabsContent value="crypto" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredCrypto.map((crypto) => (
                      <AssetCard
                        key={crypto.id}
                        symbol={crypto.symbol}
                        name={crypto.name}
                        price={crypto.current_price}
                        change={crypto.price_change_24h}
                        changePercent={crypto.price_change_percentage_24h}
                        volume={crypto.volume_24h}
                        high={crypto.high_24h}
                        low={crypto.low_24h}
                        type="crypto"
                        onCreateAlert={() => handleCreateAlert({
                          symbol: crypto.symbol,
                          name: crypto.name,
                          price: crypto.current_price,
                          type: 'crypto'
                        })}
                        onShowChart={() => handleShowChart({
                          symbol: crypto.symbol,
                          name: crypto.name,
                          price: crypto.current_price,
                          type: 'crypto'
                        })}
                      />
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="stocks" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredStocks.map((stock) => (
                      <AssetCard
                        key={stock.symbol}
                        symbol={stock.symbol}
                        name={stock.name}
                        price={stock.price}
                        change={stock.change}
                        changePercent={stock.changePercent}
                        volume={stock.volume}
                        high={stock.high}
                        low={stock.low}
                        type="stock"
                        onCreateAlert={() => handleCreateAlert({
                          symbol: stock.symbol,
                          name: stock.name,
                          price: stock.price,
                          type: 'stock'
                        })}
                        onShowChart={() => handleShowChart({
                          symbol: stock.symbol,
                          name: stock.name,
                          price: stock.price,
                          type: 'stock'
                        })}
                      />
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </TabsContent>

            <TabsContent value="market" className="space-y-4">
              <MarketOverview />
            </TabsContent>

            <TabsContent value="charts" className="space-y-4">
              {selectedAsset && showChart ? (
                <PriceChart
                  symbol={selectedAsset.symbol}
                  name={selectedAsset.name}
                  type={selectedAsset.type}
                  currentPrice={selectedAsset.price}
                />
              ) : (
                <div className="text-center py-12">
                  <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No chart selected</h3>
                  <p className="text-muted-foreground">
                    Click the chart icon on any asset to view its price chart.
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="alerts" className="space-y-4">
              <AlertManager initialAsset={selectedAsset || undefined} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert as AlertComponent, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Bell, Trash2, AlertTriangle, CheckCircle } from 'lucide-react';
import { Alert } from '@/types';
import { alertService } from '@/services/alerts';
import { formatCurrency } from '@/lib/utils';

interface AlertManagerProps {
  initialAsset?: {
    symbol: string;
    name: string;
    price: number;
    type: 'crypto' | 'stock';
  };
}

interface CreateAlertDialogProps {
  asset?: {
    symbol: string;
    name: string;
    price: number;
    type: 'crypto' | 'stock';
  };
  trigger: React.ReactNode;
  onAlertCreated: () => void;
}

function CreateAlertDialog({ asset, trigger, onAlertCreated }: CreateAlertDialogProps) {
  const [open, setOpen] = useState(false);
  const [symbol, setSymbol] = useState(asset?.symbol || '');
  const [name, setName] = useState(asset?.name || '');
  const [type, setType] = useState<'crypto' | 'stock'>(asset?.type || 'crypto');
  const [condition, setCondition] = useState<'above' | 'below'>('above');
  const [targetPrice, setTargetPrice] = useState('');
  const [currentPrice] = useState(asset?.price || 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!symbol || !name || !targetPrice) {
      return;
    }

    const price = parseFloat(targetPrice);
    if (isNaN(price) || price <= 0) {
      return;
    }

    alertService.createAlert(symbol, name, type, condition, price, currentPrice);
    onAlertCreated();
    setOpen(false);
    
    // Reset form
    if (!asset) {
      setSymbol('');
      setName('');
      setTargetPrice('');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Price Alert</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="symbol">Symbol</Label>
              <Input
                id="symbol"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                placeholder="BTC, AAPL, etc."
                disabled={!!asset}
                required
              />
            </div>
            <div>
              <Label htmlFor="type">Type</Label>
              <Select value={type} onValueChange={(value: 'crypto' | 'stock') => setType(value)} disabled={!!asset}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="crypto">Crypto</SelectItem>
                  <SelectItem value="stock">Stock</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Asset name"
              disabled={!!asset}
              required
            />
          </div>

          {asset && (
            <div className="p-3 bg-muted rounded-lg">
              <div className="text-sm text-muted-foreground">Current Price</div>
              <div className="text-lg font-semibold">{formatCurrency(currentPrice)}</div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="condition">Condition</Label>
              <Select value={condition} onValueChange={(value: 'above' | 'below') => setCondition(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="above">Price goes above</SelectItem>
                  <SelectItem value="below">Price goes below</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="targetPrice">Target Price</Label>
              <Input
                id="targetPrice"
                type="number"
                step="0.01"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                placeholder="0.00"
                required
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Create Alert
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AlertCard({ alert, onToggle, onRemove }: { 
  alert: Alert; 
  onToggle: (id: string) => void; 
  onRemove: (id: string) => void; 
}) {
  const isTriggered = !!alert.triggeredAt;
  const currentDistance = Math.abs(alert.currentPrice - alert.targetPrice);
  const distancePercent = alert.targetPrice > 0 ? (currentDistance / alert.targetPrice) * 100 : 0;

  return (
    <Card className={`${isTriggered ? 'border-green-500' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CardTitle className="text-base">{alert.symbol}</CardTitle>
            <Badge variant="outline" className="text-xs">
              {alert.type.toUpperCase()}
            </Badge>
            {isTriggered && (
              <Badge variant="default" className="text-xs bg-green-500">
                Triggered
              </Badge>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              checked={alert.isActive}
              onCheckedChange={() => onToggle(alert.id)}
              disabled={isTriggered}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRemove(alert.id)}
              className="h-8 w-8 p-0"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          <div className="text-sm text-muted-foreground">{alert.name}</div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground">Target</div>
              <div className="font-medium">
                {alert.condition === 'above' ? '>' : '<'} {formatCurrency(alert.targetPrice)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-muted-foreground">Current</div>
              <div className="font-medium">{formatCurrency(alert.currentPrice)}</div>
            </div>
          </div>
          
          {!isTriggered && alert.isActive && (
            <div className="text-xs text-muted-foreground">
              {distancePercent.toFixed(1)}% away from target
            </div>
          )}
          
          {isTriggered && (
            <div className="text-xs text-green-600">
              Triggered on {new Date(alert.triggeredAt!).toLocaleString()}
            </div>
          )}
          
          <div className="text-xs text-muted-foreground">
            Created {new Date(alert.createdAt).toLocaleString()}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AlertManager({ initialAsset }: AlertManagerProps) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    loadAlerts();
    checkNotificationPermission();
  }, []);

  const loadAlerts = () => {
    setAlerts(alertService.getAlerts());
  };

  const checkNotificationPermission = () => {
    if ('Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted');
    }
  };

  const handleRequestNotifications = async () => {
    const granted = await alertService.requestNotificationPermission();
    setNotificationsEnabled(granted);
  };

  const handleToggleAlert = (id: string) => {
    alertService.toggleAlert(id);
    loadAlerts();
  };

  const handleRemoveAlert = (id: string) => {
    alertService.removeAlert(id);
    loadAlerts();
  };

  const activeAlerts = alerts.filter(alert => alert.isActive);
  const triggeredAlerts = alerts.filter(alert => !alert.isActive && alert.triggeredAt);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Price Alerts</h2>
          <p className="text-muted-foreground">
            Get notified when your assets reach target prices
          </p>
        </div>
        <CreateAlertDialog
          asset={initialAsset}
          trigger={
            <Button>
              <Bell className="mr-2 h-4 w-4" />
              Create Alert
            </Button>
          }
          onAlertCreated={loadAlerts}
        />
      </div>

      {/* Notification Settings */}
      {!notificationsEnabled && (
        <AlertComponent>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Enable browser notifications to receive real-time alerts.{' '}
            <Button
              variant="link"
              className="p-0 h-auto font-medium"
              onClick={handleRequestNotifications}
            >
              Enable Now
            </Button>
          </AlertDescription>
        </AlertComponent>
      )}

      {notificationsEnabled && (
        <AlertComponent>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            Browser notifications are enabled. You&apos;ll receive alerts when your price targets are met.
          </AlertDescription>
        </AlertComponent>
      )}

      {/* Active Alerts */}
      {activeAlerts.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">
            Active Alerts ({activeAlerts.length})
          </h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeAlerts.map((alert) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                onToggle={handleToggleAlert}
                onRemove={handleRemoveAlert}
              />
            ))}
          </div>
        </div>
      )}

      {/* Triggered Alerts */}
      {triggeredAlerts.length > 0 && (
        <>
          <Separator />
          <div>
            <h3 className="text-lg font-semibold mb-3">
              Triggered Alerts ({triggeredAlerts.length})
            </h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {triggeredAlerts.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onToggle={handleToggleAlert}
                  onRemove={handleRemoveAlert}
                />
              ))}
            </div>
          </div>
        </>
      )}

      {/* Empty State */}
      {alerts.length === 0 && (
        <div className="text-center py-12">
          <Bell className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No alerts yet</h3>
          <p className="text-muted-foreground mb-4">
            Create your first price alert to get notified when assets reach your target prices.
          </p>
          <CreateAlertDialog
            trigger={
              <Button>
                <Bell className="mr-2 h-4 w-4" />
                Create Your First Alert
              </Button>
            }
            onAlertCreated={loadAlerts}
          />
        </div>
      )}
    </div>
  );
}
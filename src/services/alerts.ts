import { Alert } from '@/types';

class AlertService {
  private alerts: Alert[] = [];
  private storageKey = 'crypto-stock-alerts';

  constructor() {
    this.loadAlerts();
  }

  private loadAlerts() {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        this.alerts = JSON.parse(stored);
      }
    }
  }

  private saveAlerts() {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.storageKey, JSON.stringify(this.alerts));
    }
  }

  createAlert(
    symbol: string,
    name: string,
    type: 'crypto' | 'stock',
    condition: 'above' | 'below',
    targetPrice: number,
    currentPrice: number
  ): Alert {
    const alert: Alert = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      symbol,
      name,
      type,
      condition,
      targetPrice,
      currentPrice,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    this.alerts.push(alert);
    this.saveAlerts();
    return alert;
  }

  getAlerts(): Alert[] {
    return [...this.alerts];
  }

  getActiveAlerts(): Alert[] {
    return this.alerts.filter(alert => alert.isActive);
  }

  removeAlert(id: string): boolean {
    const index = this.alerts.findIndex(alert => alert.id === id);
    if (index !== -1) {
      this.alerts.splice(index, 1);
      this.saveAlerts();
      return true;
    }
    return false;
  }

  toggleAlert(id: string): boolean {
    const alert = this.alerts.find(alert => alert.id === id);
    if (alert) {
      alert.isActive = !alert.isActive;
      this.saveAlerts();
      return true;
    }
    return false;
  }

  checkAlerts(symbol: string, currentPrice: number): Alert[] {
    const triggeredAlerts: Alert[] = [];

    this.alerts
      .filter(alert => alert.symbol === symbol && alert.isActive)
      .forEach(alert => {
        const shouldTrigger = 
          (alert.condition === 'above' && currentPrice >= alert.targetPrice) ||
          (alert.condition === 'below' && currentPrice <= alert.targetPrice);

        if (shouldTrigger) {
          alert.isActive = false;
          alert.triggeredAt = new Date().toISOString();
          triggeredAlerts.push(alert);
          this.showNotification(alert, currentPrice);
        }
      });

    if (triggeredAlerts.length > 0) {
      this.saveAlerts();
    }

    return triggeredAlerts;
  }

  private showNotification(alert: Alert, currentPrice: number) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`Price Alert: ${alert.symbol}`, {
        body: `${alert.name} is now ${alert.condition} $${alert.targetPrice}. Current price: $${currentPrice.toFixed(2)}`,
        icon: '/favicon.ico',
      });
    }
  }

  async requestNotificationPermission(): Promise<boolean> {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  }
}

export const alertService = new AlertService();
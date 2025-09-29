# Crypto & Stock Price Tracker

A real-time cryptocurrency and stock price tracking application built with Next.js, shadcn/ui, and Recharts. Features WebSocket connections for live data, interactive charts, and customizable price alerts.

## Features

- **Real-time Price Tracking**: Live cryptocurrency prices via Binance WebSocket API
- **Stock Market Data**: Integration with Yahoo Finance API for stock prices
- **Interactive Charts**: Price visualization using Recharts with multiple timeframes
- **Price Alerts**: Set custom alerts for price targets with browser notifications
- **Responsive Design**: Mobile-first design with dark/light mode support
- **Search Functionality**: Search across cryptocurrencies and stocks
- **Modern UI**: Built with shadcn/ui components and Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 15, React 18, TypeScript
- **UI Components**: shadcn/ui, Tailwind CSS
- **Charts**: Recharts
- **Data Sources**: 
  - Binance WebSocket API (Crypto)
  - Yahoo Finance API (Stocks)
- **State Management**: React Hooks, Local Storage
- **Notifications**: Browser Notification API

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd crypto-stock-tracker
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── app/
│   ├── globals.css           # Global styles
│   ├── layout.tsx           # Root layout with theme provider
│   └── page.tsx             # Main page component
├── components/
│   ├── ui/                  # shadcn/ui components
│   ├── AlertManager.tsx     # Alert management component
│   ├── Dashboard.tsx        # Main dashboard component
│   ├── PriceChart.tsx       # Chart component
│   ├── mode-toggle.tsx      # Dark/light mode toggle
│   └── theme-provider.tsx   # Theme context provider
├── services/
│   ├── alerts.ts           # Alert management service
│   ├── binance.ts          # Binance API service
│   └── stock.ts            # Stock API service
├── types/
│   └── index.ts            # TypeScript type definitions
└── lib/
    └── utils.ts            # Utility functions
```

## Features Overview

### Real-time Data

- **Crypto**: WebSocket connection to Binance for live price updates
- **Stocks**: REST API calls to Yahoo Finance for market data
- **Popular Assets**: Pre-configured list of popular cryptocurrencies and stocks

### Charts

- Interactive price charts with Recharts
- Multiple timeframes (1H, 4H, 1D)
- Line charts with price statistics
- Real-time price updates

### Price Alerts

- Create custom price alerts for any tracked asset
- Set "above" or "below" conditions
- Browser notifications when alerts trigger
- Local storage persistence
- Alert management dashboard

### User Interface

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark/Light Mode**: System preference or manual toggle
- **Search**: Filter assets by symbol or name
- **Tabs**: Organized sections for Overview, Charts, and Alerts
- **Cards**: Clean asset cards with key metrics

## API Endpoints

### Binance (Cryptocurrency)
- WebSocket: `wss://stream.binance.com:9443/ws/!ticker@arr`
- REST API: `https://api.binance.com/api/v3/`

### Yahoo Finance (Stocks)
- REST API: `https://query1.finance.yahoo.com/v8/finance/chart/`

## Configuration

### Tracked Assets

The application comes pre-configured with popular assets:

**Cryptocurrencies**: BTC, ETH, BNB, ADA, SOL, DOT, AVAX, MATIC
**Stocks**: AAPL, GOOGL, MSFT, AMZN, TSLA, NVDA

You can modify these lists in the `Dashboard.tsx` component.

### Theme Customization

The app uses Tailwind CSS with shadcn/ui themes. You can customize colors and styling in:
- `tailwind.config.ts`
- `src/app/globals.css`

## Browser Support

- Chrome 80+
- Firefox 78+
- Safari 14+
- Edge 80+

## Performance

- WebSocket connections for efficient real-time updates
- Component-level state management
- Optimized re-renders with React hooks
- Local storage for offline alert persistence

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a Pull Request

## License

MIT License - see LICENSE file for details

## Acknowledgments

- [Binance API](https://binance-docs.github.io/apidocs/) for cryptocurrency data
- [Yahoo Finance](https://finance.yahoo.com/) for stock market data
- [shadcn/ui](https://ui.shadcn.com/) for beautiful UI components
- [Recharts](https://recharts.org/) for chart visualization

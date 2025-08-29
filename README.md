# Real-Time Crypto Dashboard

A live Bitcoin (BTC-USD) price tracking dashboard built with Next.js, TypeScript, and WebSockets.

## Features

- **Real-time price updates** from Coinbase WebSocket feed
- **Visual price indicators** (green for up, red for down)
- **24-hour statistics** (open, high, low, volume)
- **Live price chart** showing last 60 seconds of data
- **Connection status indicator**
- **Auto-reconnection** with exponential backoff
- **Responsive design** with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Validation**: Zod
- **Testing**: Jest
- **WebSocket**: ws library

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Testing

Run the test suite:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

### Linting

Check code quality:
```bash
npm run lint
```

Type checking:
```bash
npm run type-check
```

## Architecture

### Data Flow

1. **Coinbase WebSocket** → Server-side WebSocket Manager
2. **WebSocket Manager** → Validates data with Zod schemas
3. **WebSocket Manager** → Broadcasts to connected clients
4. **Frontend** → Receives real-time updates via WebSocket
5. **React Components** → Display live data with visual indicators

### Key Components

- `CoinbaseWebSocketManager`: Handles Coinbase connection and client broadcasting
- `useWebSocket`: Custom hook for frontend WebSocket connection
- `PriceDisplay`: Live price with color indicators
- `StatisticsPanel`: 24-hour market data
- `PriceChart`: Real-time price visualization
- `ConnectionStatus`: WebSocket connection indicator

## WebSocket Endpoints

- **Coinbase**: `wss://ws-feed.exchange.coinbase.com`
- **Local Server**: `ws://localhost:8080` (development)

## Data Validation

All incoming data is validated using Zod schemas to ensure type safety and data integrity.

## Error Handling

- Automatic reconnection with exponential backoff
- Graceful handling of connection failures
- Client-side error state management

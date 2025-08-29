'use client'

import { useWebSocket } from '@/hooks/useWebSocket'
import PriceDisplay from './PriceDisplay'
import StatisticsPanel from './StatisticsPanel'
import PriceChart from './PriceChart'
import ConnectionStatus from './ConnectionStatus'

export default function CryptoDashboard() {
  const { tickerData, connectionStatus, priceHistory, error } = useWebSocket()

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">Real-Time Crypto Dashboard</h1>
        <ConnectionStatus status={connectionStatus} error={error} />
      </div>

      {/* Main Content */}
      <div className="space-y-8">
        {/* Price Display */}
        <PriceDisplay tickerData={tickerData} />

        {/* Statistics Panel */}
        <StatisticsPanel tickerData={tickerData} />

        {/* Price Chart */}
        <PriceChart priceHistory={priceHistory} />
      </div>

      {/* Footer */}
      <div className="mt-12 text-center text-gray-400 text-sm">
        <p>Data provided by Coinbase WebSocket Feed</p>
        <p className="mt-1">Updates in real-time</p>
      </div>
    </div>
  )
}

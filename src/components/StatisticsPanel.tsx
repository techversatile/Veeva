'use client'

import { TickerData } from '@/types/ticker'
import { formatPrice, formatVolume } from '@/lib/utils'

interface StatisticsPanelProps {
  tickerData: TickerData | null
}

interface StatCardProps {
  label: string
  value: string
  isPrice?: boolean
}

function StatCard({ label, value, isPrice = false }: StatCardProps) {
  return (
    <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-4">
      <div className="text-sm text-gray-400 mb-1">{label}</div>
      <div className={`text-xl font-semibold ${isPrice ? 'text-white' : 'text-blue-400'}`}>
        {value}
      </div>
    </div>
  )
}

export default function StatisticsPanel({ tickerData }: StatisticsPanelProps) {
  if (!tickerData) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-gray-800/30 border border-gray-700 rounded-lg p-4 animate-pulse">
            <div className="h-4 bg-gray-700 rounded mb-2"></div>
            <div className="h-6 bg-gray-700 rounded"></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <StatCard 
        label="24h Open" 
        value={formatPrice(tickerData.open_24h)} 
        isPrice 
      />
      <StatCard 
        label="24h High" 
        value={formatPrice(tickerData.high_24h)} 
        isPrice 
      />
      <StatCard 
        label="24h Low" 
        value={formatPrice(tickerData.low_24h)} 
        isPrice 
      />
      <StatCard 
        label="24h Volume" 
        value={`${formatVolume(tickerData.volume_24h)} BTC`} 
      />
    </div>
  )
}

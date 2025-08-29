'use client'

import { useState, useEffect } from 'react'
import { TickerData } from '@/types/ticker'
import { formatPrice } from '@/lib/utils'

interface PriceDisplayProps {
  tickerData: TickerData | null
}

export default function PriceDisplay({ tickerData }: PriceDisplayProps) {
  const [previousPrice, setPreviousPrice] = useState<number | null>(null)
  const [priceDirection, setPriceDirection] = useState<'up' | 'down' | 'neutral'>('neutral')

  useEffect(() => {
    if (tickerData) {
      const currentPrice = parseFloat(tickerData.price)
      
      if (previousPrice !== null) {
        if (currentPrice > previousPrice) {
          setPriceDirection('up')
        } else if (currentPrice < previousPrice) {
          setPriceDirection('down')
        } else {
          setPriceDirection('neutral')
        }
      }
      
      setPreviousPrice(currentPrice)
    }
  }, [tickerData])

  const getPriceColorClass = () => {
    switch (priceDirection) {
      case 'up':
        return 'text-green-500'
      case 'down':
        return 'text-red-500'
      default:
        return 'text-white'
    }
  }

  const getBackgroundClass = () => {
    switch (priceDirection) {
      case 'up':
        return 'bg-green-500/10 border-green-500/30'
      case 'down':
        return 'bg-red-500/10 border-red-500/30'
      default:
        return 'bg-gray-800/50 border-gray-700'
    }
  }

  if (!tickerData) {
    return (
      <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-8 text-center">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-700 rounded mb-2"></div>
          <div className="h-12 bg-gray-700 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className={`border rounded-xl p-8 text-center transition-all duration-300 ${getBackgroundClass()}`}>
      <h2 className="text-lg font-medium text-gray-300 mb-2">Bitcoin (BTC-USD)</h2>
      <div className={`text-5xl font-bold transition-colors duration-300 ${getPriceColorClass()}`}>
        {formatPrice(tickerData.price)}
      </div>
      <div className="mt-2 text-sm text-gray-400">
        Last trade: {tickerData.side === 'buy' ? '↗' : '↘'} {tickerData.last_size} BTC
      </div>
    </div>
  )
}

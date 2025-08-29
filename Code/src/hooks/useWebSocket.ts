'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { TickerData, ConnectionStatus, PricePoint } from '@/types/ticker'

interface UseWebSocketReturn {
  tickerData: TickerData | null
  connectionStatus: ConnectionStatus
  priceHistory: PricePoint[]
  error: string | null
}

export function useWebSocket(): UseWebSocketReturn {
  const [tickerData, setTickerData] = useState<TickerData | null>(null)
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting')
  const [priceHistory, setPriceHistory] = useState<PricePoint[]>([])
  const [error, setError] = useState<string | null>(null)
  
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const reconnectAttempts = useRef(0)
  const maxReconnectAttempts = 5

  const connect = useCallback(() => {
    try {
      setConnectionStatus('connecting')
      setError(null)
      
      // Connect to our Next.js WebSocket server
      wsRef.current = new WebSocket('ws://localhost:8090')

      wsRef.current.onopen = () => {
        console.log('Connected to WebSocket server')
        setConnectionStatus('connected')
        reconnectAttempts.current = 0
      }

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          
          if (data.type === 'connection_status') {
            setConnectionStatus(data.status)
            return
          }

          if (data.type === 'ticker' && data.product_id === 'BTC-USD') {
            setTickerData(data)
            
            // Add to price history (keep last 60 seconds of data)
            const pricePoint: PricePoint = {
              timestamp: Date.now(),
              price: parseFloat(data.price)
            }
            
            setPriceHistory(prev => {
              const updated = [...prev, pricePoint]
              const cutoff = Date.now() - 60000 // 60 seconds ago
              return updated.filter(point => point.timestamp > cutoff)
            })
          }
        } catch (err) {
          console.error('Error parsing WebSocket message:', err)
          setError('Failed to parse message')
        }
      }

      wsRef.current.onclose = () => {
        console.log('WebSocket connection closed')
        setConnectionStatus('disconnected')
        
        // Schedule reconnect
        if (reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current++
          const delay = 1000 * Math.pow(2, reconnectAttempts.current - 1)
          
          console.log(`Scheduling reconnect attempt ${reconnectAttempts.current} in ${delay}ms`)
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect()
          }, delay)
        } else {
          setError('Max reconnection attempts reached')
          setConnectionStatus('error')
        }
      }

      wsRef.current.onerror = (event) => {
        console.error('WebSocket error:', event)
        setConnectionStatus('error')
        setError('Connection error')
        
        // Schedule reconnect
        if (reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current++
          const delay = 1000 * Math.pow(2, reconnectAttempts.current - 1)
          
          console.log(`Scheduling reconnect attempt ${reconnectAttempts.current} in ${delay}ms`)
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect()
          }, delay)
        } else {
          setError('Max reconnection attempts reached')
          setConnectionStatus('error')
        }
      }

    } catch (err) {
      console.error('Failed to create WebSocket connection:', err)
      setConnectionStatus('error')
      setError('Failed to connect')
      
      // Schedule reconnect
      if (reconnectAttempts.current < maxReconnectAttempts) {
        reconnectAttempts.current++
        const delay = 1000 * Math.pow(2, reconnectAttempts.current - 1)
        
        console.log(`Scheduling reconnect attempt ${reconnectAttempts.current} in ${delay}ms`)
        
        reconnectTimeoutRef.current = setTimeout(() => {
          connect()
        }, delay)
      } else {
        setError('Max reconnection attempts reached')
        setConnectionStatus('error')
      }
    }
  }, [])

  useEffect(() => {
    connect()

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [connect])

  return {
    tickerData,
    connectionStatus,
    priceHistory,
    error
  }
}

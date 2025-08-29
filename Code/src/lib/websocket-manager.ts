import WebSocket from 'ws'
import { TickerSchema, TickerData, SubscriptionMessage } from '@/types/ticker'

export class CoinbaseWebSocketManager {
  private ws: WebSocket | null = null
  private clients: Set<WebSocket> = new Set()
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private isConnecting = false

  constructor() {
    this.connect()
  }

  private connect() {
    if (this.isConnecting || this.ws?.readyState === WebSocket.OPEN) {
      return
    }

    this.isConnecting = true
    console.log('Connecting to Coinbase WebSocket...')

    try {
      this.ws = new WebSocket('wss://ws-feed.exchange.coinbase.com')

      this.ws.on('open', () => {
        console.log('Connected to Coinbase WebSocket')
        this.isConnecting = false
        this.reconnectAttempts = 0
        
        // Subscribe to BTC-USD ticker
        const subscription: SubscriptionMessage = {
          type: 'subscribe',
          product_ids: ['BTC-USD'],
          channels: ['ticker']
        }
        
        this.ws?.send(JSON.stringify(subscription))
        this.broadcastToClients({ type: 'connection_status', status: 'connected' })
      })

      this.ws.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString())
          
          // Validate ticker data with Zod
          const result = TickerSchema.safeParse(message)
          if (result.success) {
            this.broadcastToClients(result.data)
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      })

      this.ws.on('close', () => {
        console.log('Coinbase WebSocket connection closed')
        this.isConnecting = false
        this.ws = null
        this.broadcastToClients({ type: 'connection_status', status: 'disconnected' })
        this.scheduleReconnect()
      })

      this.ws.on('error', (error) => {
        console.error('Coinbase WebSocket error:', error)
        this.isConnecting = false
        this.broadcastToClients({ type: 'connection_status', status: 'error' })
        this.scheduleReconnect()
      })

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error)
      this.isConnecting = false
      this.scheduleReconnect()
    }
  }

  private scheduleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1)
      
      console.log(`Scheduling reconnect attempt ${this.reconnectAttempts} in ${delay}ms`)
      
      setTimeout(() => {
        this.connect()
      }, delay)
    } else {
      console.error('Max reconnection attempts reached')
      this.broadcastToClients({ type: 'connection_status', status: 'error' })
    }
  }

  public addClient(client: WebSocket) {
    this.clients.add(client)
    
    // Send current connection status to new client
    const status = this.ws?.readyState === WebSocket.OPEN ? 'connected' : 'disconnected'
    client.send(JSON.stringify({ type: 'connection_status', status }))

    client.on('close', () => {
      this.clients.delete(client)
    })

    client.on('error', (error) => {
      console.error('Client WebSocket error:', error)
      this.clients.delete(client)
    })
  }

  private broadcastToClients(data: TickerData | { type: string; status: string }) {
    const message = JSON.stringify(data)
    
    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message)
      } else {
        this.clients.delete(client)
      }
    })
  }

  public getConnectionStatus() {
    return this.ws?.readyState === WebSocket.OPEN ? 'connected' : 'disconnected'
  }

  public close() {
    this.ws?.close()
    this.clients.forEach(client => client.close())
    this.clients.clear()
  }
}

// Singleton instance
let wsManager: CoinbaseWebSocketManager | null = null

export function getWebSocketManager(): CoinbaseWebSocketManager {
  if (!wsManager) {
    wsManager = new CoinbaseWebSocketManager()
  }
  return wsManager
}

import { z } from 'zod'

// Zod schema for Coinbase ticker data validation
export const TickerSchema = z.object({
  type: z.literal('ticker'),
  sequence: z.number(),
  product_id: z.string(),
  price: z.string(),
  open_24h: z.string(),
  volume_24h: z.string(),
  low_24h: z.string(),
  high_24h: z.string(),
  side: z.enum(['buy', 'sell']),
  time: z.string(),
  last_size: z.string(),
})

// TypeScript type derived from schema
export type TickerData = z.infer<typeof TickerSchema>

// Subscription message for Coinbase WebSocket
export const SubscriptionSchema = z.object({
  type: z.literal('subscribe'),
  product_ids: z.array(z.string()),
  channels: z.array(z.string()),
})

export type SubscriptionMessage = z.infer<typeof SubscriptionSchema>

// Price data for chart display
export interface PricePoint {
  timestamp: number
  price: number
}

// WebSocket connection status
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error'

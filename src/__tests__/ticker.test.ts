import { TickerSchema, SubscriptionSchema } from '@/types/ticker'

describe('Ticker Schema Validation', () => {
  const validTickerData = {
    type: 'ticker',
    sequence: 109583324972,
    product_id: 'BTC-USD',
    price: '115347.78',
    open_24h: '114000.02',
    volume_24h: '3404.17260113',
    low_24h: '113948',
    high_24h: '115484',
    side: 'buy',
    time: '2025-08-04T16:49:47.403495Z',
    last_size: '0.08669434'
  }

  const validSubscriptionData = {
    type: 'subscribe',
    product_ids: ['BTC-USD'],
    channels: ['ticker']
  }

  describe('TickerSchema', () => {
    it('should parse valid ticker data', () => {
      const validData = {
        type: 'ticker',
        sequence: 123456789,
        product_id: 'BTC-USD',
        price: '50000.00',
        open_24h: '49000.00',
        volume_24h: '1000.50',
        low_24h: '48500.00',
        high_24h: '51000.00',
        side: 'buy' as const,
        time: '2023-01-01T00:00:00Z',
        last_size: '0.1'
      }

      const result = TickerSchema.safeParse(validData)
      expect(result.success).toBe(true)
      
      if (result.success) {
        expect(result.data.product_id).toBe('BTC-USD')
        expect(result.data.side).toBe('buy')
        expect(result.data.price).toBe('50000.00')
      }
    })

    it('should validate correct ticker data', () => {
      const result = TickerSchema.safeParse(validTickerData)
      expect(result.success).toBe(true)
    })

    it('should reject invalid ticker data', () => {
      const invalidData = { ...validTickerData, type: 'invalid' }
      const result = TickerSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should reject missing required fields', () => {
      const invalidData = { ...validTickerData }
      delete (invalidData as any).price
      
      const result = TickerSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      
      if (!result.success) {
        expect(result.error.issues.length).toBeGreaterThan(0)
      }
    })
  })

  describe('SubscriptionSchema', () => {
    it('should validate correct subscription data', () => {
      const result = SubscriptionSchema.safeParse(validSubscriptionData)
      expect(result.success).toBe(true)
    })

    it('should reject invalid subscription type', () => {
      const invalidData = { ...validSubscriptionData, type: 'invalid' }
      const result = SubscriptionSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })
  })
})

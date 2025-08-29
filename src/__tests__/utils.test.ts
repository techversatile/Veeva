import { formatPrice, formatVolume, formatPercentage } from '@/lib/utils'

describe('Utils', () => {
  describe('formatPrice', () => {
    it('should format price as currency', () => {
      expect(formatPrice('115347.78')).toBe('$115,347.78')
      expect(formatPrice(115347.78)).toBe('$115,347.78')
      expect(formatPrice('0.01')).toBe('$0.01')
    })
  })

  describe('formatVolume', () => {
    it('should format volume with K suffix for large numbers', () => {
      expect(formatVolume('3404.17')).toBe('3.40K')
      expect(formatVolume('999.99')).toBe('999.99')
      expect(formatVolume(1500)).toBe('1.50K')
    })
  })

  describe('formatPercentage', () => {
    it('should calculate and format percentage change', () => {
      expect(formatPercentage(110, 100)).toBe('+10.00%')
      expect(formatPercentage(90, 100)).toBe('-10.00%')
      expect(formatPercentage(100, 100)).toBe('+0.00%')
    })
  })
})

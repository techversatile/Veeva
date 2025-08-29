import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: string | number): string {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numPrice)
}

export function formatVolume(volume: string | number): string {
  const numVolume = typeof volume === 'string' ? parseFloat(volume) : volume
  if (numVolume >= 1000) {
    return `${(numVolume / 1000).toFixed(2)}K`
  }
  return numVolume.toFixed(2)
}

export function formatPercentage(current: number, previous: number): string {
  const change = ((current - previous) / previous) * 100
  return `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`
}

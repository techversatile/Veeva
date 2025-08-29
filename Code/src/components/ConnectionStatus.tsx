'use client'

import { ConnectionStatus as ConnectionStatusType } from '@/types/ticker'

interface ConnectionStatusProps {
  status: ConnectionStatusType
  error?: string | null
}

export default function ConnectionStatus({ status, error }: ConnectionStatusProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'connected':
        return 'bg-green-500'
      case 'connecting':
        return 'bg-yellow-500'
      case 'disconnected':
      case 'error':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getStatusText = () => {
    switch (status) {
      case 'connected':
        return 'Connected'
      case 'connecting':
        return 'Connecting...'
      case 'disconnected':
        return 'Disconnected'
      case 'error':
        return error || 'Connection Error'
      default:
        return 'Unknown'
    }
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <div className={`w-3 h-3 rounded-full ${getStatusColor()}`} />
      <span className="text-gray-300">{getStatusText()}</span>
    </div>
  )
}

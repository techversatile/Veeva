import { NextResponse } from 'next/server'
import { WebSocketServer } from 'ws'
import { getWebSocketManager } from '@/lib/websocket-manager'

export async function GET() {
  try {
    // Get the WebSocket manager instance
    getWebSocketManager()
    
    return NextResponse.json({ 
      message: 'WebSocket endpoint available',
      status: 'ready'
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'WebSocket service unavailable' },
      { status: 500 }
    )
  }
}

// Handle WebSocket upgrade in a separate server for development
let wss: WebSocketServer | null = null

export function setupWebSocketServer() {
  if (wss) return wss

  wss = new WebSocketServer({ port: 8090 })
  const wsManager = getWebSocketManager()

  wss.on('connection', (ws) => {
    console.log('New client connected to WebSocket server')
    wsManager.addClient(ws)
  })

  console.log('WebSocket server running on port 8090')
  return wss
}

// Initialize WebSocket server in development
if (process.env.NODE_ENV === 'development') {
  setupWebSocketServer()
}

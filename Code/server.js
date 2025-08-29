const WebSocket = require('ws')

const PORT = 8090

// Create WebSocket server for clients
const wss = new WebSocket.Server({ port: PORT })

// Store connected clients
const clients = new Set()

// Coinbase WebSocket connection
let coinbaseWs = null
let reconnectAttempts = 0
const maxReconnectAttempts = 5

function connectToCoinbase() {
  if (coinbaseWs && coinbaseWs.readyState === WebSocket.OPEN) {
    return
  }

  console.log('Connecting to Coinbase WebSocket...')
  coinbaseWs = new WebSocket('wss://ws-feed.exchange.coinbase.com')

  coinbaseWs.on('open', () => {
    console.log('✅ Connected to Coinbase WebSocket')
    reconnectAttempts = 0
    
    // Subscribe to BTC-USD ticker
    const subscription = {
      type: 'subscribe',
      product_ids: ['BTC-USD'],
      channels: ['ticker']
    }
    
    coinbaseWs.send(JSON.stringify(subscription))
    broadcastToClients({ type: 'connection_status', status: 'connected' })
  })

  coinbaseWs.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString())
      
      // Forward ticker data to all clients
      if (message.type === 'ticker' && message.product_id === 'BTC-USD') {
        broadcastToClients(message)
      }
    } catch (error) {
      console.error('Error parsing Coinbase message:', error)
    }
  })

  coinbaseWs.on('close', () => {
    console.log('❌ Coinbase WebSocket connection closed')
    broadcastToClients({ type: 'connection_status', status: 'disconnected' })
    scheduleReconnect()
  })

  coinbaseWs.on('error', (error) => {
    console.error('Coinbase WebSocket error:', error)
    broadcastToClients({ type: 'connection_status', status: 'error' })
    scheduleReconnect()
  })
}

function scheduleReconnect() {
  if (reconnectAttempts < maxReconnectAttempts) {
    reconnectAttempts++
    const delay = 1000 * Math.pow(2, reconnectAttempts - 1)
    
    console.log(`Scheduling reconnect attempt ${reconnectAttempts} in ${delay}ms`)
    
    setTimeout(() => {
      connectToCoinbase()
    }, delay)
  } else {
    console.error('Max reconnection attempts reached')
    broadcastToClients({ type: 'connection_status', status: 'error' })
  }
}

function broadcastToClients(data) {
  const message = JSON.stringify(data)
  
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message)
    } else {
      clients.delete(client)
    }
  })
}

// Handle client connections
wss.on('connection', (ws) => {
  console.log('📱 New client connected')
  clients.add(ws)
  
  // Send current connection status to new client
  const status = coinbaseWs?.readyState === WebSocket.OPEN ? 'connected' : 'disconnected'
  ws.send(JSON.stringify({ type: 'connection_status', status }))
  
  ws.on('close', () => {
    console.log('📱 Client disconnected')
    clients.delete(ws)
  })
  
  ws.on('error', (error) => {
    console.error('Client WebSocket error:', error)
    clients.delete(ws)
  })
})

console.log(`🚀 WebSocket server running on port ${PORT}`)
console.log('🔗 Connecting to Coinbase WebSocket feed...')

// Start connection to Coinbase
connectToCoinbase()

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down WebSocket server...')
  
  if (coinbaseWs) {
    coinbaseWs.close()
  }
  
  clients.forEach(client => client.close())
  clients.clear()
  
  wss.close(() => {
    console.log('✅ WebSocket server closed')
    process.exit(0)
  })
})

#!/usr/bin/env node

const { spawn } = require('child_process')
const path = require('path')

console.log('🚀 Starting Crypto Dashboard...\n')

// Build the project first
console.log('📦 Building project...')
const build = spawn('npm', ['run', 'build'], { 
  stdio: 'inherit',
  cwd: __dirname 
})

build.on('close', (code) => {
  if (code !== 0) {
    console.error('❌ Build failed!')
    process.exit(1)
  }
  
  console.log('✅ Build completed!\n')
  console.log('🌐 Starting servers...')
  console.log('   - Next.js app: http://localhost:3000')
  console.log('   - WebSocket server: ws://localhost:8090\n')
  
  // Start WebSocket server
  const wsServer = spawn('node', ['server.js'], { 
    stdio: 'inherit',
    cwd: __dirname 
  })
  
  // Start Next.js dev server
  setTimeout(() => {
    const nextServer = spawn('npm', ['run', 'dev'], { 
      stdio: 'inherit',
      cwd: __dirname 
    })
    
    // Handle cleanup
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down servers...')
      wsServer.kill()
      nextServer.kill()
      process.exit(0)
    })
  }, 2000)
})

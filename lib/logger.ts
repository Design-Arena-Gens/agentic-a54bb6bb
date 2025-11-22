interface WebhookLog {
  id: string
  timestamp: string
  status: 'success' | 'error'
  orderId: string
  message: string
}

interface LogStats {
  total: number
  success: number
  errors: number
}

// In-memory storage (in production, use a database)
let logs: WebhookLog[] = []

export function logWebhook(data: {
  orderId: string
  status: 'success' | 'error'
  message: string
}) {
  const log: WebhookLog = {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    status: data.status,
    orderId: data.orderId,
    message: data.message,
  }

  logs.unshift(log) // Add to beginning

  // Keep only last 100 logs
  if (logs.length > 100) {
    logs = logs.slice(0, 100)
  }

  // Also log to console for debugging
  console.log(`[${log.status.toUpperCase()}] Order ${log.orderId}: ${log.message}`)

  return log
}

export function getLogs(limit: number = 50): WebhookLog[] {
  return logs.slice(0, limit)
}

export function getStats(): LogStats {
  return {
    total: logs.length,
    success: logs.filter(log => log.status === 'success').length,
    errors: logs.filter(log => log.status === 'error').length,
  }
}

export function clearLogs() {
  logs = []
}

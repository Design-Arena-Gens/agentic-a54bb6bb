'use client'

import { useState, useEffect } from 'react'
import styles from './page.module.css'

interface WebhookLog {
  id: string
  timestamp: string
  status: 'success' | 'error'
  orderId: string
  message: string
}

export default function Home() {
  const [logs, setLogs] = useState<WebhookLog[]>([])
  const [stats, setStats] = useState({ total: 0, success: 0, errors: 0 })

  useEffect(() => {
    fetchLogs()
    const interval = setInterval(fetchLogs, 10000)
    return () => clearInterval(interval)
  }, [])

  const fetchLogs = async () => {
    try {
      const response = await fetch('/api/logs')
      if (response.ok) {
        const data = await response.json()
        setLogs(data.logs || [])
        setStats(data.stats || { total: 0, success: 0, errors: 0 })
      }
    } catch (error) {
      console.error('Failed to fetch logs:', error)
    }
  }

  const testWebhook = async () => {
    try {
      const response = await fetch('/api/webhook/test', { method: 'POST' })
      const data = await response.json()
      alert(data.message || 'Test completed')
      fetchLogs()
    } catch (error) {
      alert('Test failed')
    }
  }

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <h1 className={styles.title}>
          Teemdrop ↔ PagePilot Integration
        </h1>

        <p className={styles.description}>
          Automated order processing from PagePilot to Teemdrop
        </p>

        <div className={styles.stats}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.total}</div>
            <div className={styles.statLabel}>Total Orders</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.success}</div>
            <div className={styles.statLabel}>Successful</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.errors}</div>
            <div className={styles.statLabel}>Errors</div>
          </div>
        </div>

        <div className={styles.webhookInfo}>
          <h2>Webhook Endpoint</h2>
          <div className={styles.endpoint}>
            <code>POST {typeof window !== 'undefined' ? window.location.origin : ''}/api/webhook/pagepilot</code>
          </div>
          <p className={styles.instructions}>
            Configure this URL in your PagePilot dashboard to receive order notifications
          </p>
          <button onClick={testWebhook} className={styles.testButton}>
            Test Integration
          </button>
        </div>

        <div className={styles.logsSection}>
          <h2>Recent Activity</h2>
          <div className={styles.logs}>
            {logs.length === 0 ? (
              <div className={styles.emptyState}>No orders processed yet</div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className={`${styles.logEntry} ${styles[log.status]}`}>
                  <div className={styles.logHeader}>
                    <span className={styles.orderId}>Order #{log.orderId}</span>
                    <span className={styles.timestamp}>
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className={styles.logMessage}>{log.message}</div>
                  <div className={styles.logStatus}>
                    {log.status === 'success' ? '✓ Success' : '✗ Error'}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className={styles.setupGuide}>
          <h2>Setup Instructions</h2>
          <ol>
            <li>Set environment variables in your Vercel dashboard:
              <ul>
                <li><code>PAGEPILOT_API_KEY</code></li>
                <li><code>PAGEPILOT_WEBHOOK_SECRET</code></li>
                <li><code>TEEMDROP_API_KEY</code></li>
                <li><code>TEEMDROP_API_URL</code></li>
              </ul>
            </li>
            <li>In PagePilot, add the webhook URL above to your integrations</li>
            <li>Orders will automatically be sent to Teemdrop when received</li>
          </ol>
        </div>
      </main>
    </div>
  )
}

import { NextResponse } from 'next/server'
import { getLogs, getStats } from '@/lib/logger'

export async function GET() {
  try {
    const logs = getLogs()
    const stats = getStats()

    return NextResponse.json({
      logs,
      stats
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to fetch logs', details: error.message },
      { status: 500 }
    )
  }
}

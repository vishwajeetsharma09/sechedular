import { NextRequest, NextResponse } from 'next/server'
import { getReminderLogsCollection } from '@/lib/mongodb'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('user_id')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const reminderLogsCollection = await getReminderLogsCollection()
    const logs = await reminderLogsCollection
      .find({ user_id: userId })
      .sort({ sent_at: -1 })
      .toArray()

    return NextResponse.json({ logs })
  } catch (error) {
    console.error('Error fetching reminder logs:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

'use client'

import { useState, useEffect } from 'react'

interface ReminderLog {
  _id: string
  user_id: string
  block_id: string
  sent_at: string
  status: 'success' | 'failed'
  error_message?: string
}

interface ReminderLogsProps {
  userId: string
}

export default function ReminderLogs({ userId }: ReminderLogsProps) {
  const [logs, setLogs] = useState<ReminderLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await fetch(`/api/reminder-logs?user_id=${userId}`)
        const data = await response.json()
        
        if (response.ok) {
          setLogs(data.logs)
        } else {
          console.error('Error fetching reminder logs:', data.error)
        }
      } catch (error) {
        console.error('Error fetching reminder logs:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchLogs()
  }, [userId])

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const getStatusBadge = (status: 'success' | 'failed') => {
    if (status === 'success') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          Success
        </span>
      )
    } else {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          Failed
        </span>
      )
    }
  }

  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Reminder Logs</h2>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-medium text-gray-900">Reminder Logs</h2>
        <p className="mt-1 text-sm text-gray-500">
          Track the status of your study block reminder notifications
        </p>
      </div>
      
      {logs.length === 0 ? (
        <div className="px-6 py-8 text-center">
          <p className="text-gray-500">No reminder logs found yet.</p>
          <p className="text-sm text-gray-400 mt-1">
            Reminder logs will appear here when your study blocks are processed.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200">
          {logs.map((log) => (
            <div key={log._id} className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Study Block Reminder
                      </p>
                      <p className="text-sm text-gray-500">
                        Sent at: {formatDateTime(log.sent_at)}
                      </p>
                      <p className="text-xs text-gray-400">
                        Block ID: {log.block_id}
                      </p>
                      {log.error_message && (
                        <p className="text-xs text-red-600 mt-1">
                          Error: {log.error_message}
                        </p>
                      )}
                    </div>
                    <div>
                      {getStatusBadge(log.status)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

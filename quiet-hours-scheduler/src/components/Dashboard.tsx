'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import StudyBlockForm from '../components/StudyBlockForm'
import StudyBlockList from '../components/StudyBlockList'
import ReminderLogs from '../components/ReminderLogs'
import UserProfile from '../components/UserProfile'

interface StudyBlock {
  id: string
  user_id: string
  start_time: string
  end_time: string
  reminder_sent: boolean
  created_at: string
  updated_at: string
}

export default function Dashboard() {
  const { user, signOut } = useAuth()
  const [studyBlocks, setStudyBlocks] = useState<StudyBlock[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'blocks' | 'logs' | 'profile'>('blocks')

  const fetchStudyBlocks = async () => {
    if (!user) return

    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const response = await fetch('/api/study-blocks', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
      })
      const data = await response.json()
      
      if (response.ok) {
        setStudyBlocks(data.studyBlocks)
      } else {
        console.error('Error fetching study blocks:', data.error)
      }
    } catch (error) {
      console.error('Error fetching study blocks:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStudyBlocks()
  }, [user])

  const handleStudyBlockCreated = () => {
    fetchStudyBlocks()
  }

  const handleStudyBlockUpdated = () => {
    fetchStudyBlocks()
  }

  const handleStudyBlockDeleted = () => {
    fetchStudyBlocks()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quiet Hours Scheduler</h1>
            <p className="mt-2 text-gray-600">
              Manage your study blocks and track reminder notifications
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">Welcome, {user?.email}</span>
            <button
              onClick={signOut}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mb-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('blocks')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'blocks'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Study Blocks
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'logs'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Reminder Logs
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'profile'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Profile
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'blocks' && (
          <div className="space-y-8">
            <StudyBlockForm
              onStudyBlockCreated={handleStudyBlockCreated}
              existingBlocks={studyBlocks}
            />
            <StudyBlockList
              studyBlocks={studyBlocks}
              onStudyBlockUpdated={handleStudyBlockUpdated}
              onStudyBlockDeleted={handleStudyBlockDeleted}
            />
          </div>
        )}

        {activeTab === 'logs' && user && (
          <ReminderLogs userId={user.id} />
        )}

        {activeTab === 'profile' && (
          <UserProfile />
        )}
      </div>
    </div>
  )
}

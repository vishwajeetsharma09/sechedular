'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface StudyBlock {
  id: string
  user_id: string
  start_time: string
  end_time: string
  reminder_sent: boolean
  created_at: string
  updated_at: string
}

interface StudyBlockListProps {
  studyBlocks: StudyBlock[]
  onStudyBlockUpdated: () => void
  onStudyBlockDeleted: () => void
}

export default function StudyBlockList({ studyBlocks, onStudyBlockUpdated, onStudyBlockDeleted }: StudyBlockListProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ start_time: '', end_time: '' })
  const [loading, setLoading] = useState<string | null>(null)

  const handleEdit = (block: StudyBlock) => {
    setEditingId(block.id)
    setEditForm({
      start_time: new Date(block.start_time).toISOString().slice(0, 16),
      end_time: new Date(block.end_time).toISOString().slice(0, 16)
    })
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditForm({ start_time: '', end_time: '' })
  }

  const handleSaveEdit = async (id: string) => {
    setLoading(id)
    
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        alert('Please log in to update study blocks')
        setLoading(null)
        return
      }

      const response = await fetch(`/api/study-blocks/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editForm),
      })

      if (response.ok) {
        setEditingId(null)
        setEditForm({ start_time: '', end_time: '' })
        onStudyBlockUpdated()
      } else {
        const data = await response.json()
        alert(data.error || 'Failed to update study block')
      }
    } catch (error) {
      alert('An error occurred while updating the study block')
    } finally {
      setLoading(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this study block?')) {
      return
    }

    setLoading(id)
    
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        alert('Please log in to delete study blocks')
        setLoading(null)
        return
      }

      const response = await fetch(`/api/study-blocks/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      })

      if (response.ok) {
        onStudyBlockDeleted()
      } else {
        const data = await response.json()
        alert(data.error || 'Failed to delete study block')
      }
    } catch (error) {
      alert('An error occurred while deleting the study block')
    } finally {
      setLoading(null)
    }
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const getStatusBadge = (block: StudyBlock) => {
    const now = new Date()
    const startTime = new Date(block.start_time)
    const endTime = new Date(block.end_time)

    if (now < startTime) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          Upcoming
        </span>
      )
    } else if (now >= startTime && now <= endTime) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          Active
        </span>
      )
    } else {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          Completed
        </span>
      )
    }
  }

  if (studyBlocks.length === 0) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Study Blocks</h2>
        <p className="text-gray-500 text-center py-8">No study blocks created yet. Create your first one above!</p>
      </div>
    )
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-medium text-gray-900">Study Blocks</h2>
      </div>
      
      <div className="divide-y divide-gray-200">
        {studyBlocks.map((block) => (
          <div key={block.id} className="px-6 py-4">
            {editingId === block.id ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Start Time
                    </label>
                    <input
                      type="datetime-local"
                      value={editForm.start_time}
                      onChange={(e) => setEditForm(prev => ({ ...prev, start_time: e.target.value }))}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      End Time
                    </label>
                    <input
                      type="datetime-local"
                      value={editForm.end_time}
                      onChange={(e) => setEditForm(prev => ({ ...prev, end_time: e.target.value }))}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end space-x-2">
                  <button
                    onClick={handleCancelEdit}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleSaveEdit(block.id)}
                    disabled={loading === block.id}
                    className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {loading === block.id ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {formatDateTime(block.start_time)} - {formatDateTime(block.end_time)}
                      </p>
                      <p className="text-sm text-gray-500">
                        Duration: {Math.round((new Date(block.end_time).getTime() - new Date(block.start_time).getTime()) / (1000 * 60))} minutes
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(block)}
                      {block.reminder_sent && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Reminder Sent
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleEdit(block)}
                    className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(block.id)}
                    disabled={loading === block.id}
                    className="text-red-600 hover:text-red-900 text-sm font-medium disabled:opacity-50"
                  >
                    {loading === block.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

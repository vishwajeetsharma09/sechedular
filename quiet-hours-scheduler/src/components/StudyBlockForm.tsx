'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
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

interface StudyBlockFormProps {
  onStudyBlockCreated: () => void
  existingBlocks: StudyBlock[]
}

export default function StudyBlockForm({ onStudyBlockCreated, existingBlocks }: StudyBlockFormProps) {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    start_time: '',
    end_time: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const startTime = new Date(formData.start_time)
      const endTime = new Date(formData.end_time)

      const hasOverlap = existingBlocks.some(block => {
        const blockStart = new Date(block.start_time)
        const blockEnd = new Date(block.end_time)
        return (startTime < blockEnd && endTime > blockStart)
      })

      if (hasOverlap) {
        setError('⚠️ This time overlaps with another block. Pick a different time.')
        setLoading(false)
        return
      }

      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        setError('Please log in to create study blocks')
        setLoading(false)
        return
      }

      const response = await fetch('/api/study-blocks', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        setFormData({ start_time: '', end_time: '' })
        onStudyBlockCreated()
      } else {
        setError(data.error || 'Failed to create study block')
      }
    } catch {
      setError('An error occurred while creating the study block')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  return (
    <div className="bg-white/80 backdrop-blur-lg shadow-2xl rounded-3xl p-8 border border-gray-100 transition-all hover:shadow-blue-200/50">
      {/* Header */}
      <div className="flex items-center mb-6">
        <div className="w-12 h-12 bg-gradient-to-tr from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-md">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </div>
        <div className="ml-4">
          <h2 className="text-2xl font-extrabold text-gray-900">New Study Block</h2>
          <p className="text-sm text-gray-500">Plan and protect your focus time 📚</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Start Time */}
          <div className="space-y-2">
            <label htmlFor="start_time" className="block text-sm font-semibold text-gray-700">
              📅 Start Time
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-500 group-focus-within:text-blue-600 transition-colors"
                  fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 
                       2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <input
                type="datetime-local"
                id="start_time"
                name="start_time"
                value={formData.start_time}
                onChange={handleInputChange}
                required
                className="block w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-2xl shadow-sm
                           focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm
                           transition-all duration-200 hover:border-gray-400 bg-white"
              />
            </div>
          </div>

          {/* End Time */}
          <div className="space-y-2">
            <label htmlFor="end_time" className="block text-sm font-semibold text-gray-700">
              ⏰ End Time
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-500 group-focus-within:text-blue-600 transition-colors"
                  fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 
                       002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 
                       2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <input
                type="datetime-local"
                id="end_time"
                name="end_time"
                value={formData.end_time}
                onChange={handleInputChange}
                required
                className="block w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-2xl shadow-sm
                           focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm
                           transition-all duration-200 hover:border-gray-400 bg-white"
              />
            </div>
          </div>
        </div>

        {/* Duration Preview */}
        {formData.start_time && formData.end_time && (
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-2xl p-4 shadow-inner">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm font-medium text-blue-900">
                Duration: {Math.round((new Date(formData.end_time).getTime() - new Date(formData.start_time).getTime()) / (1000 * 60))} minutes
              </span>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 animate-shake">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm font-medium text-red-800">{error}</p>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center px-8 py-3 font-semibold rounded-2xl shadow-lg
                       text-white bg-gradient-to-r from-blue-600 to-blue-700
                       hover:from-blue-700 hover:to-blue-800 focus:outline-none
                       focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
                       disabled:opacity-50 disabled:cursor-not-allowed
                       transform hover:scale-105 transition-all duration-200"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10"
                    stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 
                       0 0 5.373 0 12h4zm2 5.291A7.962 
                       7.962 0 014 12H0c0 3.042 1.135 
                       5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating...
              </>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create Study Block
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

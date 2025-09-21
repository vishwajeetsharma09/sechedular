'use client'

import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

export default function UserProfile() {
  const { user, session } = useAuth()

  if (!user) {
    return <div>Please log in to view profile</div>
  }

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">User Profile</h2>
      
      <div className="space-y-3">
        {/* <div>
          <label className="block text-sm font-medium text-gray-700">User ID</label>
          <p className="mt-1 text-sm text-gray-900 font-mono">{user.id}</p>
        </div> */}
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <p className="mt-1 text-sm text-gray-900">{user.email}</p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Email Verified</label>
          <p className="mt-1 text-sm text-gray-900">
            {user.email_confirmed_at ? '✅ Yes' : '❌ No'}
          </p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Created At</label>
          <p className="mt-1 text-sm text-gray-900">
            {new Date(user.created_at).toLocaleString()}
          </p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Last Sign In</label>
          <p className="mt-1 text-sm text-gray-900">
            {user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString() : 'Never'}
          </p>
        </div>
        
        {/* <div>
          <label className="block text-sm font-medium text-gray-700">Session Token</label>
          <p className="mt-1 text-sm text-gray-900 font-mono break-all">
            {session?.access_token?.substring(0, 50)}...
          </p>
        </div> */}
      </div>
    </div>
  )
}

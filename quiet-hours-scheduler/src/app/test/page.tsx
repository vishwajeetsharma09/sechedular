'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function TestPage() {
  const [status, setStatus] = useState('')
  const [user, setUser] = useState<{ id: string; email: string } | null>(null)

  const testConnection = async () => {
    try {
      setStatus('Testing connection...')
      
      // Test basic connection
      const { data, error } = await supabase.from('study_blocks').select('count').limit(1)
      
      if (error) {
        setStatus(`Error: ${error.message}`)
      } else {
        setStatus('Connection successful!')
      }
    } catch (err) {
      setStatus(`Error: ${err}`)
    }
  }

  const testAuth = async () => {
    try {
      setStatus('Testing auth...')
      
      const { data: { user }, error } = await supabase.auth.getUser()
      
      if (error) {
        setStatus(`Auth error: ${error.message}`)
      } else if (user) {
        setStatus('User logged in!')
        setUser(user)
      } else {
        setStatus('No user logged in')
      }
    } catch (err) {
      setStatus(`Auth error: ${err}`)
    }
  }

  const signUp = async () => {
    try {
      setStatus('Signing up...')
      
      const { data, error } = await supabase.auth.signUp({
        email: 'test@example.com',
        password: 'password123'
      })
      
      if (error) {
        setStatus(`Sign up error: ${error.message}`)
      } else {
        setStatus('Sign up successful! Check your email.')
        setUser(data.user)
      }
    } catch (err) {
      setStatus(`Sign up error: ${err}`)
    }
  }

  const signIn = async () => {
    try {
      setStatus('Signing in...')
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: 'test@example.com',
        password: 'password123'
      })
      
      if (error) {
        setStatus(`Sign in error: ${error.message}`)
      } else {
        setStatus('Sign in successful!')
        setUser(data.user)
      }
    } catch (err) {
      setStatus(`Sign in error: ${err}`)
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Supabase Test Page</h1>
      
      <div className="space-y-4">
        <button 
          onClick={testConnection}
          className="bg-blue-500 text-white px-4 py-2 rounded mr-2"
        >
          Test Connection
        </button>
        
        <button 
          onClick={testAuth}
          className="bg-green-500 text-white px-4 py-2 rounded mr-2"
        >
          Test Auth
        </button>
        
        <button 
          onClick={signUp}
          className="bg-purple-500 text-white px-4 py-2 rounded mr-2"
        >
          Sign Up
        </button>
        
        <button 
          onClick={signIn}
          className="bg-orange-500 text-white px-4 py-2 rounded mr-2"
        >
          Sign In
        </button>
      </div>
      
      <div className="mt-4">
        <p className="font-semibold">Status: {status}</p>
        {user && (
          <div className="mt-2">
            <p>User ID: {user.id}</p>
            <p>Email: {user.email}</p>
          </div>
        )}
      </div>
    </div>
  )
}

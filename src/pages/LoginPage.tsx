
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useDispatch } from 'react-redux'
import { setAuth } from '../store'

export default function LoginPage() {
  const [username, setUsername] = useState('alice')
  const [password, setPassword] = useState('secret')
  const [displayName, setDisplayName] = useState('Alice')
  const [mode, setMode] = useState<'login'|'register'>('register')
  const [error, setError] = useState<string|undefined>()
  const nav = useNavigate()
  const dispatch = useDispatch()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(undefined)
    try {
      const t = mode === 'register'
        ? await api.register(username, displayName, password)
        : await api.login(username, password)
      dispatch(setAuth({ token: t.accessToken, username }))
      nav('/chat')
    } catch (e:any) {
      setError(e.message)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <form onSubmit={submit} className="bg-white p-6 rounded-2xl shadow w-96 space-y-3">
        <h1 className="text-xl font-semibold">Messenger {mode === 'register' ? 'Register' : 'Login'}</h1>
        <div className="space-y-2">
          <input className="border p-2 w-full rounded" placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)} />
          {mode==='register' && <input className="border p-2 w-full rounded" placeholder="Display name" value={displayName} onChange={e=>setDisplayName(e.target.value)} />}
          <input className="border p-2 w-full rounded" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        </div>
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <div className="flex items-center justify-between">
          <button className="bg-black text-white px-4 py-2 rounded">Submit</button>
          <button type="button" className="underline" onClick={()=>setMode(mode==='register'?'login':'register')}>
            {mode==='register'?'Have an account? Login':'No account? Register'}
          </button>
        </div>
      </form>
    </div>
  )
}

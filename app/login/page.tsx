'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

export default function Login() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = async () => {
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error: err } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
    if (err) { setError(err.message); setLoading(false); return }
    router.push('/dashboard')
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <Link href="/" className="topbar-logo" style={{ display: 'block', marginBottom: 32, fontSize: 20 }}>lnk.</Link>
        <div style={{ fontSize: 24, fontFamily: "'Arial Black', Arial", fontWeight: 900, marginBottom: 24 }}>Welcome back</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input placeholder="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          <input placeholder="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          {error && <div style={{ color: '#f66', fontSize: 13, fontFamily: 'Arial' }}>{error}</div>}
          <button className="btn-solid pop" onClick={handle} disabled={loading} style={{ marginTop: 8, padding: 12, fontSize: 14, width: '100%' }}>
            {loading ? 'Logging in...' : 'Log in →'}
          </button>
          <div style={{ fontSize: 12, color: '#555', fontFamily: 'Arial', textAlign: 'center' }}>
            No account? <Link href="/signup" style={{ color: '#fff' }}>Sign up free</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

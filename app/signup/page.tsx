'use client'
import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

function SignupForm() {
  const router = useRouter()
  const params = useSearchParams()
  const [form, setForm] = useState({ name: '', username: params.get('slug') || '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = async () => {
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { data: auth, error: authErr } = await supabase.auth.signUp({ email: form.email, password: form.password })
    if (authErr || !auth.user) { setError(authErr?.message || 'Signup failed'); setLoading(false); return }

    const { error: profileErr } = await supabase.from('users').insert({
      id: auth.user.id, name: form.name, username: form.username, bio: '', avatar_url: ''
    })
    if (profileErr) { setError(profileErr.message); setLoading(false); return }

    const { error: cardErr } = await supabase.from('cards').insert({
      user_id: auth.user.id, name: 'My Card', slug: form.username, logo_url: '', bio: ''
    })
    if (cardErr) { setError(cardErr.message); setLoading(false); return }

    router.push('/dashboard')
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <Link href="/" className="topbar-logo" style={{ display: 'block', marginBottom: 32, fontSize: 20 }}>lnk.</Link>
        <div style={{ fontSize: 24, fontFamily: "'Arial Black', Arial", fontWeight: 900, marginBottom: 24 }}>Create your account</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <input
              placeholder="username"
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
              style={{ borderRight: 'none' }}
            />
            <div style={{ background: '#111', border: '1px solid #222', borderLeft: 'none', padding: '9px 10px', fontSize: 11, color: '#555', whiteSpace: 'nowrap' }}>= your URL</div>
          </div>
          <input placeholder="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          <input placeholder="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          {error && <div style={{ color: '#f66', fontSize: 13, fontFamily: 'Arial' }}>{error}</div>}
          <button className="btn-solid pop" onClick={handle} disabled={loading} style={{ marginTop: 8, padding: '12px', fontSize: 14, width: '100%' }}>
            {loading ? 'Creating...' : 'Create account →'}
          </button>
          <div style={{ fontSize: 12, color: '#555', fontFamily: 'Arial', textAlign: 'center' }}>
            Already have an account? <Link href="/login" style={{ color: '#fff' }}>Log in</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Signup() {
  return <Suspense><SignupForm /></Suspense>
}

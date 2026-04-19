'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const [slug, setSlug] = useState('')
  const router = useRouter()

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* NAV */}
      <div className="topbar">
        <span className="topbar-logo">lnk.</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link href="/login" className="btn-ghost pop" style={{ fontSize: 12, padding: '6px 14px' }}>log in</Link>
          <Link href="/signup" className="btn-solid pop" style={{ fontSize: 12, padding: '6px 14px' }}>get started</Link>
        </div>
      </div>

      {/* HERO */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '1px solid #222', minHeight: 420 }}>
        <div style={{ padding: '48px 32px', borderRight: '1px solid #222', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20 }}>
          <div style={{ fontFamily: "'Arial Black', Arial", fontWeight: 900, fontSize: 48, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
            One link.<br />Everything<br />you are.
          </div>
          <div style={{ fontSize: 15, color: '#888', lineHeight: 1.6, maxWidth: 320 }}>
            Share your links in one place. No design skills needed. Free forever.
          </div>
          <div style={{ display: 'flex' }}>
            <input
              value={slug}
              onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              placeholder="yourname"
              style={{ width: 180, borderRight: 'none' }}
            />
            <div style={{ background: '#0d0d0d', border: '1px solid #333', borderLeft: 'none', borderRight: 'none', padding: '9px 10px', fontSize: 12, color: '#555', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
              .vercel.app/
            </div>
            <button
              className="btn-solid pop"
              onClick={() => router.push(`/signup?slug=${slug}`)}
              style={{ whiteSpace: 'nowrap', fontSize: 13 }}
            >
              Claim →
            </button>
          </div>
          <div style={{ fontSize: 12, color: '#444' }}>Free forever. No credit card.</div>
        </div>
        <div style={{ padding: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0e0e0e' }}>
          <PhoneMock />
        </div>
      </div>

      {/* FEATURES */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', borderBottom: '1px solid #222' }}>
        {[
          { n: '01', t: 'Claim your URL', d: 'Pick a name. Get your link instantly.' },
          { n: '02', t: 'Add your links', d: 'Paste URLs. Give them names. Done.' },
          { n: '03', t: 'Share it', d: 'Put it in your bio. Works everywhere.' },
        ].map((f, i) => (
          <div key={i} style={{ padding: '28px 24px', borderRight: i < 2 ? '1px solid #222' : 'none' }}>
            <div style={{ fontSize: 11, color: '#444', marginBottom: 12, fontFamily: 'Arial' }}>{f.n}</div>
            <div style={{ fontSize: 16, fontWeight: 900, fontFamily: "'Arial Black', Arial", marginBottom: 8 }}>{f.t}</div>
            <div style={{ fontSize: 13, color: '#666', lineHeight: 1.6, fontFamily: 'Arial' }}>{f.d}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function PhoneMock() {
  return (
    <div style={{ width: 180, background: '#111', border: '1px solid #333', padding: '20px 14px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ width: 48, height: 48, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>✦</div>
      <div style={{ fontSize: 14, fontWeight: 900, fontFamily: "'Arial Black', Arial" }}>Sarah Chen</div>
      <div style={{ fontSize: 11, color: '#666', fontFamily: 'Arial', textAlign: 'center' }}>Designer & maker</div>
      <div style={{ height: 6 }} />
      {['Portfolio', 'Newsletter'].map(l => (
        <div key={l} style={{ width: '100%', padding: '9px 12px', background: '#fff', color: '#000', fontSize: 12, fontFamily: "'Arial Black', Arial", fontWeight: 900, textAlign: 'center' }}>{l}</div>
      ))}
      {['Twitter', 'Dribbble'].map(l => (
        <div key={l} style={{ width: '100%', padding: '9px 12px', background: 'transparent', color: '#fff', border: '1px solid #444', fontSize: 12, fontFamily: "'Arial Black', Arial", fontWeight: 900, textAlign: 'center' }}>{l}</div>
      ))}
    </div>
  )
}

'use client'
import { useEffect, useState, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

type Card = { id: string; name: string; slug: string; logo_url: string; bio: string; user_id: string }
type LinkItem = { id: string; label: string; url: string; display_order: number; click_count: number }
type User = { id: string; name: string; bio: string; avatar_url: string }

export default function CardEdit() {
  const router = useRouter()
  const { cardId } = useParams<{ cardId: string }>()
  const supabase = createClient()
  const [card, setCard] = useState<Card | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [links, setLinks] = useState<LinkItem[]>([])
  const [showLogoMenu, setShowLogoMenu] = useState(false)
  const logoRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const load = async () => {
      const { data: { user: au } } = await supabase.auth.getUser()
      if (!au) { router.push('/login'); return }
      const { data: u } = await supabase.from('users').select('*').eq('id', au.id).single()
      setUser(u)
      const { data: c } = await supabase.from('cards').select('*').eq('id', cardId).single()
      if (!c || c.user_id !== au.id) { router.push('/dashboard'); return }
      setCard(c)
      const { data: l } = await supabase.from('links').select('*').eq('card_id', cardId).order('display_order')
      setLinks(l || [])
    }
    load()
  }, [cardId])

  const saveCard = async (updates: Partial<Card>) => {
    if (!card) return
    const merged = { ...card, ...updates }
    setCard(merged)
    await supabase.from('cards').update(updates).eq('id', card.id)
  }

  const uploadLogo = async (file: File) => {
    if (!card) return
    const ext = file.name.split('.').pop()
    const path = `logos/${card.id}.${ext}`
    await supabase.storage.from('avatars').upload(path, file, { upsert: true })
    const { data } = supabase.storage.from('avatars').getPublicUrl(path)
    await saveCard({ logo_url: data.publicUrl })
    setShowLogoMenu(false)
  }

  const clearLogo = async () => { await saveCard({ logo_url: '' }); setShowLogoMenu(false) }

  const addLink = async () => {
    if (!card) return
    const { data } = await supabase.from('links').insert({ card_id: card.id, label: 'New link', url: 'https://', display_order: links.length, click_count: 0 }).select().single()
    if (data) setLinks(prev => [...prev, data])
  }

  const updateLink = async (id: string, field: string, val: string) => {
    setLinks(prev => prev.map(l => l.id === id ? { ...l, [field]: val } : l))
    await supabase.from('links').update({ [field]: val }).eq('id', id)
  }

  const deleteLink = async (id: string) => {
    setLinks(prev => prev.filter(l => l.id !== id))
    await supabase.from('links').delete().eq('id', id)
  }

  if (!card || !user) return <div style={{ padding: 40, color: '#555', fontFamily: 'Arial' }}>Loading...</div>

  const logoSrc = card.logo_url || user.avatar_url || null

  return (
    <div style={{ minHeight: '100vh' }}>
      <div className="topbar">
        <span className="topbar-logo">lnk.</span>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Link href={`/${card.slug}`} target="_blank" className="btn-ghost pop" style={{ fontSize: 11, padding: '5px 12px' }}>View live ↗</Link>
          <Link href="/dashboard" className="btn-ghost pop" style={{ fontSize: 11, padding: '5px 12px' }}>← Dashboard</Link>
        </div>
      </div>

      {/* PROFILE */}
      <div className="section">
        <div className="section-header"><span className="section-label">Card profile</span></div>
        <div className="section-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ position: 'relative', flexShrink: 0 }} onClick={() => setShowLogoMenu(!showLogoMenu)}>
              <div className="pop" style={{ width: 60, height: 60, background: '#111', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, overflow: 'hidden', cursor: 'pointer' }}>
                {logoSrc ? <img src={logoSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🧑'}
              </div>
              <div style={{ position: 'absolute', bottom: -6, right: -6, width: 20, height: 20, background: '#fff', color: '#000', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #0a0a0a', cursor: 'pointer' }}>✎</div>
              {showLogoMenu && (
                <div style={{ position: 'absolute', top: 70, left: 0, background: '#111', border: '1px solid #333', padding: 12, width: 180, zIndex: 50, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ fontSize: 10, color: '#555', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'Arial', marginBottom: 4 }}>Card logo</div>
                  <input ref={logoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => e.target.files?.[0] && uploadLogo(e.target.files[0])} />
                  <button className="btn-ghost pop" onClick={() => logoRef.current?.click()} style={{ fontSize: 12, padding: '6px 10px', textAlign: 'left' }}>📁 Upload image</button>
                  {card.logo_url && <button className="btn-ghost pop" onClick={clearLogo} style={{ fontSize: 12, padding: '6px 10px', textAlign: 'left' }}>✕ Use profile picture</button>}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
              <input value={card.name} onChange={e => setCard({ ...card, name: e.target.value })} onBlur={e => saveCard({ name: e.target.value })} placeholder="Card name" />
              <input value={card.bio} onChange={e => setCard({ ...card, bio: e.target.value })} onBlur={e => saveCard({ bio: e.target.value })} placeholder="Card bio (optional — uses profile bio if empty)" />
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ background: '#0d0d0d', border: '1px solid #222', borderRight: 'none', padding: '9px 10px', fontSize: 11, color: '#555', whiteSpace: 'nowrap' }}>lnk.to/</div>
                <input value={card.slug} onChange={e => setCard({ ...card, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })} onBlur={e => saveCard({ slug: e.target.value })} style={{ borderLeft: 'none' }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LINKS */}
      <div className="section" style={{ borderBottom: 'none' }}>
        <div className="section-header"><span className="section-label">Links</span></div>
        <div className="section-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {links.map(link => (
              <div key={link.id} style={{ display: 'flex', gap: 0 }}>
                <input value={link.label} onChange={e => updateLink(link.id, 'label', e.target.value)} placeholder="Label" style={{ flex: 1, borderRight: 'none' }} />
                <input value={link.url} onChange={e => updateLink(link.id, 'url', e.target.value)} placeholder="https://" style={{ flex: 2, borderRight: 'none' }} />
                <button onClick={() => deleteLink(link.id)} style={{ background: '#111', border: '1px solid #222', color: '#444', padding: '0 14px', cursor: 'pointer', fontSize: 12, fontFamily: 'Arial', transition: 'color 0.1s' }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#fff')} onMouseLeave={e => (e.currentTarget.style.color = '#444')}>✕</button>
              </div>
            ))}
            <button className="btn-dashed" onClick={addLink}>+ add link</button>
          </div>
        </div>
      </div>
    </div>
  )
}

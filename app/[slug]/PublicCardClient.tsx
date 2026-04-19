'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

type LinkItem = { id: string; label: string; url: string; click_count: number }
type Card = { id: string; name: string; slug: string; logo_url: string; bio: string; users: { id: string; name: string; bio: string; avatar_url: string; username: string } }

export default function PublicCardClient({ card, links: initialLinks }: { card: Card; links: LinkItem[] }) {
  const supabase = createClient()
  const [isOwner, setIsOwner] = useState(false)
  const [links, setLinks] = useState(initialLinks)
  const [showLogoMenu, setShowLogoMenu] = useState(false)
  const [cardState, setCardState] = useState(card)
  const logoRef = useRef<HTMLInputElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const check = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user && user.id === card.users.id) setIsOwner(true)
    }
    check()
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowLogoMenu(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLinkClick = async (link: LinkItem) => {
    await supabase.from('links').update({ click_count: link.click_count + 1 }).eq('id', link.id)
    window.open(link.url, '_blank')
  }

  const uploadLogo = async (file: File) => {
    const ext = file.name.split('.').pop()
    const path = `logos/${card.id}.${ext}`
    await supabase.storage.from('avatars').upload(path, file, { upsert: true })
    const { data } = supabase.storage.from('avatars').getPublicUrl(path)
    await supabase.from('cards').update({ logo_url: data.publicUrl }).eq('id', card.id)
    setCardState(prev => ({ ...prev, logo_url: data.publicUrl }))
    setShowLogoMenu(false)
  }

  const clearLogo = async () => {
    await supabase.from('cards').update({ logo_url: '' }).eq('id', card.id)
    setCardState(prev => ({ ...prev, logo_url: '' }))
    setShowLogoMenu(false)
  }

  const addLink = async () => {
    const { data } = await supabase.from('links').insert({ card_id: card.id, label: 'New link', url: 'https://', display_order: links.length, click_count: 0 }).select().single()
    if (data) setLinks(prev => [...prev, data])
  }

  const logoSrc = cardState.logo_url || card.users.avatar_url || null
  const displayBio = cardState.bio || card.users.bio

  const linkStyle = (filled: boolean): React.CSSProperties => ({
    width: '100%',
    padding: '14px 20px',
    background: filled ? '#fff' : 'transparent',
    color: filled ? '#000' : '#fff',
    border: filled ? '2px solid #fff' : '1px solid #333',
    fontFamily: "'Arial Black', Arial, sans-serif",
    fontWeight: 900,
    fontSize: 14,
    textAlign: 'left',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 0,
    transition: 'transform 0.12s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.12s cubic-bezier(0.34,1.56,0.64,1), border-color 0.1s',
  })

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* TOPBAR */}
      <div className="topbar">
        <Link href="/" className="topbar-logo">lnk.</Link>
        <div style={{ fontFamily: 'monospace', fontSize: 11, background: '#111', border: '1px solid #2a2a2a', color: '#888', padding: '5px 10px' }}>
          lnk.to/{card.slug}
        </div>
      </div>

      {/* PROFILE */}
      <div style={{ borderBottom: '1px solid #222', padding: '32px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, background: 'rgba(10,10,10,0.6)' }}>
        <div style={{ position: 'relative' }} ref={menuRef}>
          <div
            className={isOwner ? 'pop' : ''}
            onClick={() => isOwner && setShowLogoMenu(!showLogoMenu)}
            style={{ width: 80, height: 80, background: '#111', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, overflow: 'hidden', cursor: isOwner ? 'pointer' : 'default' }}
          >
            {logoSrc ? <img src={logoSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🧑'}
          </div>
          {isOwner && (
            <div style={{ position: 'absolute', bottom: -6, right: -6, width: 22, height: 22, background: '#fff', color: '#000', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #0a0a0a', cursor: 'pointer' }}
              onClick={() => setShowLogoMenu(!showLogoMenu)}>✎</div>
          )}
          {showLogoMenu && (
            <div style={{ position: 'absolute', top: 90, left: '50%', transform: 'translateX(-50%)', background: '#111', border: '1px solid #333', padding: 12, width: 180, zIndex: 50, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: 10, color: '#555', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'Arial', marginBottom: 4 }}>Card logo</div>
              <input ref={logoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => e.target.files?.[0] && uploadLogo(e.target.files[0])} />
              <button className="btn-ghost pop" onClick={() => logoRef.current?.click()} style={{ fontSize: 12, padding: '6px 10px', textAlign: 'left' }}>📁 Upload image</button>
              {cardState.logo_url && <button className="btn-ghost pop" onClick={clearLogo} style={{ fontSize: 12, padding: '6px 10px', textAlign: 'left' }}>✕ Use profile picture</button>}
            </div>
          )}
        </div>

        <div style={{ fontFamily: "'Arial Black', Arial", fontWeight: 900, fontSize: 22, textAlign: 'center' }}>
          {card.users.username} — {cardState.name}
        </div>
        {displayBio && (
          <div style={{ fontSize: 13, color: '#666', textAlign: 'center', maxWidth: 260, lineHeight: 1.5, fontFamily: 'Arial' }}>{displayBio}</div>
        )}
      </div>

      {/* LINKS */}
      <div style={{ padding: '20px 24px', borderBottom: '1px solid #222', display: 'flex', flexDirection: 'column', gap: 8, background: 'rgba(10,10,10,0.5)' }}>
        <div style={{ fontSize: 10, color: '#444', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'Arial', marginBottom: 4 }}>Links</div>
        {links.map((link, i) => (
          <button key={link.id}
            style={linkStyle(i % 2 === 0)}
            onClick={() => handleLinkClick(link)}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translate(-5px,-5px)'; e.currentTarget.style.boxShadow = '6px 6px 0 #ffffff'; e.currentTarget.style.borderColor = '#ffffff' }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; e.currentTarget.style.borderColor = i % 2 === 0 ? '#ffffff' : '#333333' }}
            onMouseDown={e => { e.currentTarget.style.transform = 'translate(-2px,-2px)'; e.currentTarget.style.boxShadow = '3px 3px 0 #fff' }}
          >
            <span>{link.label}</span>
            <span style={{ opacity: 0.5, fontSize: 16 }}>↗</span>
          </button>
        ))}
        {isOwner && (
          <button className="btn-dashed" onClick={addLink}>+ add link</button>
        )}
      </div>

      {/* FOOTER */}
      <div style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #222', background: 'rgba(10,10,10,0.85)' }}>
        <div style={{ fontSize: 11, color: '#333', fontFamily: 'Arial' }}>
          made with <Link href="/" style={{ color: '#fff', fontWeight: 700, textDecoration: 'none' }}>lnk.</Link>
        </div>
        {isOwner && (
          <Link href={`/dashboard/card/${card.id}`} className="btn-solid pop" style={{ fontSize: 12, padding: '7px 14px' }}>Edit page →</Link>
        )}
      </div>
    </div>
  )
}

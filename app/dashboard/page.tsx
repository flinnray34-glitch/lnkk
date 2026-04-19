'use client'
import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

type User = { id: string; name: string; bio: string; username: string; avatar_url: string }
type Card = { id: string; name: string; slug: string; logo_url: string; bio: string; link_count?: number; total_clicks?: number }
type LinkItem = { id: string; label: string; url: string; click_count: number }

export default function Dashboard() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<User | null>(null)
  const [cards, setCards] = useState<Card[]>([])
  const [openStat, setOpenStat] = useState<string | null>(null)
  const [statLinks, setStatLinks] = useState<Record<string, LinkItem[]>>({})
  const [newCard, setNewCard] = useState(false)
  const [newCardForm, setNewCardForm] = useState({ name: '', slug: '' })
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const load = async () => {
      const { data: { user: au } } = await supabase.auth.getUser()
      if (!au) { router.push('/login'); return }
      const { data: u } = await supabase.from('users').select('*').eq('id', au.id).single()
      if (!u) { router.push('/login'); return }
      setUser(u)
      await loadCards(au.id)
    }
    load()
  }, [])

  const loadCards = async (uid: string) => {
    const { data: c } = await supabase.from('cards').select('*').eq('user_id', uid)
    if (!c) return
    const enriched = await Promise.all(c.map(async (card: Card) => {
      const { data: links } = await supabase.from('links').select('click_count').eq('card_id', card.id)
      const total = links?.reduce((s: number, l: { click_count: number }) => s + (l.click_count || 0), 0) || 0
      return { ...card, link_count: links?.length || 0, total_clicks: total }
    }))
    setCards(enriched)
  }

  const saveUser = async (updates: Partial<User>) => {
    if (!user) return
    const merged = { ...user, ...updates }
    setUser(merged)
    await supabase.from('users').update(updates).eq('id', user.id)
  }

  const uploadAvatar = async (file: File) => {
    if (!user) return
    const ext = file.name.split('.').pop()
    const path = `avatars/${user.id}.${ext}`
    await supabase.storage.from('avatars').upload(path, file, { upsert: true })
    const { data } = supabase.storage.from('avatars').getPublicUrl(path)
    await saveUser({ avatar_url: data.publicUrl })
  }

  const createCard = async () => {
    if (!user || !newCardForm.name || !newCardForm.slug) return
    const { data } = await supabase.from('cards').insert({ user_id: user.id, name: newCardForm.name, slug: newCardForm.slug, logo_url: '', bio: '' }).select().single()
    if (data) { setCards(prev => [...prev, { ...data, link_count: 0, total_clicks: 0 }]); setNewCard(false); setNewCardForm({ name: '', slug: '' }) }
  }

  const loadStatLinks = async (cardId: string) => {
    if (statLinks[cardId]) return
    const { data } = await supabase.from('links').select('*').eq('card_id', cardId).order('click_count', { ascending: false })
    if (data) setStatLinks(prev => ({ ...prev, [cardId]: data }))
  }

  const toggleStat = async (cardId: string) => {
    if (openStat === cardId) { setOpenStat(null); return }
    setOpenStat(cardId)
    await loadStatLinks(cardId)
  }

  const logout = async () => { await supabase.auth.signOut(); router.push('/') }

  if (!user) return <div style={{ padding: 40, color: '#555', fontFamily: 'Arial' }}>Loading...</div>

  const maxClicks = (links: LinkItem[]) => Math.max(...links.map(l => l.click_count), 1)

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* TOPBAR */}
      <div className="topbar">
        <span className="topbar-logo">lnk.</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 11, color: '#444', fontFamily: 'Arial' }}>hey, {user.name} 👋</span>
          <button className="btn-ghost pop" onClick={logout} style={{ fontSize: 11, padding: '5px 12px' }}>log out</button>
        </div>
      </div>

      {/* SECTION 1: PROFILE */}
      <div className="section">
        <div className="section-header"><span className="section-label">Your profile</span></div>
        <div className="section-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div className="pop" onClick={() => fileRef.current?.click()}
                style={{ width: 60, height: 60, background: '#111', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, overflow: 'hidden' }}>
                {user.avatar_url ? <img src={user.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🧑'}
              </div>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => e.target.files?.[0] && uploadAvatar(e.target.files[0])} />
              <div style={{ position: 'absolute', bottom: -6, right: -6, width: 20, height: 20, background: '#fff', color: '#000', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #0a0a0a', cursor: 'pointer' }}
                onClick={() => fileRef.current?.click()}>✎</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
              <input value={user.name} onChange={e => setUser({ ...user, name: e.target.value })} onBlur={e => saveUser({ name: e.target.value })} placeholder="Your name" />
              <input value={user.bio} onChange={e => setUser({ ...user, bio: e.target.value })} onBlur={e => saveUser({ bio: e.target.value })} placeholder="Bio" />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: CARDS */}
      <div className="section">
        <div className="section-header">
          <span className="section-label">Your cards</span>
          <span style={{ fontSize: 11, color: '#444', fontFamily: 'Arial' }}>{cards.length} cards</span>
        </div>
        <div className="section-body">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {cards.map(card => (
              <div key={card.id} className="pop" style={{ background: '#111', border: '1px solid #222', padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontFamily: "'Arial Black', Arial", fontWeight: 900, fontSize: 15 }}>{card.name}</div>
                <div style={{ fontFamily: 'monospace', fontSize: 11, color: '#555' }}>/{card.slug}</div>
                <div style={{ fontSize: 11, color: '#444', fontFamily: 'Arial' }}>{card.link_count} links</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #1a1a1a', paddingTop: 10 }}>
                  <span style={{ fontSize: 11, color: '#666', fontFamily: 'Arial' }}>{card.total_clicks} clicks total</span>
                  <Link href={`/dashboard/card/${card.id}`} className="pop" style={{ fontSize: 10, fontFamily: "'Arial Black', Arial", fontWeight: 900, color: '#fff', background: 'transparent', border: '1px solid #333', padding: '4px 10px', textDecoration: 'none' }}>Edit →</Link>
                </div>
              </div>
            ))}
            {newCard ? (
              <div style={{ background: '#111', border: '1px solid #222', padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input placeholder="Card name" value={newCardForm.name} onChange={e => setNewCardForm({ ...newCardForm, name: e.target.value })} />
                <input placeholder="url-slug" value={newCardForm.slug} onChange={e => setNewCardForm({ ...newCardForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })} />
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn-solid pop" onClick={createCard} style={{ flex: 1, padding: '7px 0', fontSize: 12 }}>Create</button>
                  <button className="btn-ghost pop" onClick={() => setNewCard(false)} style={{ flex: 1, padding: '7px 0', fontSize: 12 }}>Cancel</button>
                </div>
              </div>
            ) : (
              <button className="btn-dashed" onClick={() => setNewCard(true)} style={{ minHeight: 100 }}>+ new card</button>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 3: STATS */}
      <div className="section" style={{ borderBottom: 'none' }}>
        <div className="section-header"><span className="section-label">Your stats</span></div>
        <div className="section-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {cards.map(card => (
              <div key={card.id} className="pop" onClick={() => toggleStat(card.id)}
                style={{ background: '#111', border: `1px solid ${openStat === card.id ? '#fff' : '#222'}`, cursor: 'pointer' }}>
                <div style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontFamily: "'Arial Black', Arial", fontWeight: 900, fontSize: 15 }}>{card.name}</div>
                    <div style={{ fontFamily: 'monospace', fontSize: 11, color: '#555', marginTop: 3 }}>/{card.slug}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: "'Arial Black', Arial", fontWeight: 900, fontSize: 22 }}>{card.total_clicks}</div>
                      <div style={{ fontSize: 10, color: '#444', fontFamily: 'Arial' }}>total clicks</div>
                    </div>
                    <div style={{ fontSize: 12, color: '#444', transform: openStat === card.id ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }}>▶</div>
                  </div>
                </div>
                {openStat === card.id && statLinks[card.id] && (
                  <div style={{ borderTop: '1px solid #1a1a1a', padding: '16px 18px', background: '#0d0d0d' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={{ fontSize: 10, color: '#444', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'Arial', fontWeight: 400, textAlign: 'left', paddingBottom: 8, borderBottom: '1px solid #1a1a1a' }}>Link</th>
                          <th style={{ fontSize: 10, color: '#444', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'Arial', fontWeight: 400, textAlign: 'right', paddingBottom: 8, borderBottom: '1px solid #1a1a1a' }}>Clicks</th>
                        </tr>
                      </thead>
                      <tbody>
                        {statLinks[card.id].map((link, i) => (
                          <tr key={link.id}>
                            <td style={{ fontSize: 12, fontFamily: 'Arial', color: '#ccc', padding: '10px 0', borderBottom: i < statLinks[card.id].length - 1 ? '1px solid #111' : 'none' }}>
                              <span style={{ display: 'inline-block', width: 5, height: 5, background: '#fff', marginRight: 8, verticalAlign: 'middle' }} />
                              {link.label}
                            </td>
                            <td style={{ textAlign: 'right', padding: '10px 0', borderBottom: i < statLinks[card.id].length - 1 ? '1px solid #111' : 'none' }}>
                              <span style={{ display: 'inline-block', width: 60, height: 3, background: '#1e1e1e', marginRight: 8, verticalAlign: 'middle' }}>
                                <span style={{ display: 'block', width: `${(link.click_count / maxClicks(statLinks[card.id])) * 100}%`, height: 3, background: '#fff' }} />
                              </span>
                              <span style={{ fontFamily: "'Arial Black', Arial", fontWeight: 900, fontSize: 13, color: '#fff' }}>{link.click_count}</span>
                            </td>
                          </tr>
                        ))}
                        {statLinks[card.id].length === 0 && (
                          <tr><td colSpan={2} style={{ fontSize: 12, color: '#444', fontFamily: 'Arial', padding: '12px 0' }}>No links yet.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
            {cards.length === 0 && <div style={{ fontSize: 13, color: '#444', fontFamily: 'Arial' }}>Create your first card above to see stats here.</div>}
          </div>
        </div>
      </div>
    </div>
  )
}

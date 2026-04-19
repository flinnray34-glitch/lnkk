import { createClient } from '@/lib/supabase'
import PublicCardClient from './PublicCardClient'
import { notFound } from 'next/navigation'

export default async function CardPage({ params }: { params: { slug: string } }) {
  const supabase = createClient()
  const { data: card } = await supabase.from('cards').select('*, users(*)').eq('slug', params.slug).single()
  if (!card) notFound()
  const { data: links } = await supabase.from('links').select('*').eq('card_id', card.id).order('display_order')
  return <PublicCardClient card={card} links={links || []} />
}

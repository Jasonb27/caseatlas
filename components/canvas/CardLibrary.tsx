'use client'
import { useState } from 'react'
import { CARD_LIBRARY, CATEGORIES, getCategoryColor } from '@/lib/card-library'
import { CardDefinition } from '@/lib/types'

interface Props {
  onDragStart: (def: CardDefinition) => void
}

export function CardLibrary({ onDragStart }: Props) {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const filtered = CARD_LIBRARY.filter(c => {
    const matchSearch = !search || c.label.toLowerCase().includes(search.toLowerCase())
    const matchCat = !activeCategory || c.category === activeCategory
    return matchSearch && matchCat
  })

  const grouped = CATEGORIES.map(cat => ({
    ...cat,
    cards: filtered.filter(c => c.category === cat.id),
  })).filter(g => g.cards.length > 0)

  return (
    <div style={{
      width: '220px', flexShrink: 0,
      background: 'var(--bg3)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{ padding: '14px 12px 10px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '10px' }}>
          Card Library
        </div>
        <input
          placeholder="Search cards…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%', padding: '7px 10px', background: 'var(--bg2)',
            border: '1px solid var(--border)', borderRadius: '7px',
            color: 'var(--text)', fontSize: '12px', outline: 'none',
          }}
        />
      </div>

      {/* Category filters */}
      <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
        <button
          onClick={() => setActiveCategory(null)}
          style={{
            fontSize: '10px', fontWeight: 700, padding: '3px 8px', borderRadius: '4px', cursor: 'pointer', border: 'none',
            background: !activeCategory ? 'var(--gold)' : 'var(--border)',
            color: !activeCategory ? '#000' : 'var(--muted)',
          }}
        >All</button>
        {CATEGORIES.map(c => (
          <button
            key={c.id}
            onClick={() => setActiveCategory(activeCategory === c.id ? null : c.id)}
            style={{
              fontSize: '10px', fontWeight: 700, padding: '3px 8px', borderRadius: '4px', cursor: 'pointer', border: 'none',
              background: activeCategory === c.id ? c.color + '33' : 'var(--border)',
              color: activeCategory === c.id ? c.color : 'var(--muted)',
              borderColor: activeCategory === c.id ? c.color : 'transparent',
            }}
          >{c.label}</button>
        ))}
      </div>

      {/* Cards list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 8px' }}>
        {grouped.map(group => (
          <div key={group.id} style={{ marginBottom: '16px' }}>
            <div style={{
              fontSize: '9px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase',
              color: group.color, marginBottom: '6px', paddingLeft: '4px',
            }}>
              {group.label}
            </div>
            {group.cards.map(card => (
              <DraggableCard key={card.type} card={card} onDragStart={onDragStart} />
            ))}
          </div>
        ))}
        {grouped.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--muted)', fontSize: '13px', padding: '20px' }}>No cards found</div>
        )}
      </div>

      {/* Footer hint */}
      <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border)', fontSize: '10px', color: 'var(--muted2)', textAlign: 'center' }}>
        Drag any card onto the canvas
      </div>
    </div>
  )
}

function DraggableCard({ card, onDragStart }: { card: CardDefinition; onDragStart: (def: CardDefinition) => void }) {
  const color = getCategoryColor(card.category)

  return (
    <div
      draggable
      onDragStart={() => onDragStart(card)}
      title={card.description}
      style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        padding: '7px 10px', marginBottom: '4px',
        background: 'var(--bg2)', border: '1px solid var(--border)',
        borderRadius: '8px', cursor: 'grab', userSelect: 'none',
        fontSize: '12px', fontWeight: 500, color: 'var(--muted)',
        transition: 'border-color 0.1s, color 0.1s',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.borderColor = color + '66'
        ;(e.currentTarget as HTMLElement).style.color = 'var(--text)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
        ;(e.currentTarget as HTMLElement).style.color = 'var(--muted)'
      }}
    >
      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: color, flexShrink: 0 }} />
      <span style={{ lineHeight: 1.3 }}>{card.label}</span>
    </div>
  )
}

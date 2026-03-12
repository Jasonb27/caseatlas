'use client'
import { Handle, Position, NodeProps } from '@xyflow/react'
import { getCategoryColor } from '@/lib/card-library'
import { CanvasCard } from '@/lib/types'

function formatCardValue(value: string): string {
  const n = parseFloat(value.replace(/[$,\s]/g, ''))
  if (!isNaN(n) && n > 0 && /^[\d,.$\s]+$/.test(value)) {
    return '$' + n.toLocaleString('en-US')
  }
  return value
}

export type CaseNodeData = {
  card: CanvasCard
  onRemove: (id: string) => void
  onEdit: (card: CanvasCard) => void
}

export function CaseNode({ data, selected }: NodeProps) {
  const { card, onRemove, onEdit } = data as CaseNodeData
  const color = getCategoryColor(card.category)

  return (
    <div
      style={{
        background: 'var(--bg3)',
        border: `1.5px solid ${selected ? color : color + '55'}`,
        borderRadius: '10px',
        padding: '12px 14px',
        minWidth: '180px',
        maxWidth: '240px',
        boxShadow: selected ? `0 0 0 3px ${color}22` : '0 4px 20px rgba(0,0,0,0.5)',
        cursor: 'default',
        transition: 'box-shadow 0.15s',
        position: 'relative',
      }}
      onDoubleClick={() => onEdit(card)}
    >
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />

      {/* Category pill */}
      <div style={{
        fontSize: '9px', fontWeight: 700, letterSpacing: '0.8px',
        textTransform: 'uppercase', color, marginBottom: '5px',
        display: 'flex', alignItems: 'center', gap: '5px',
      }}>
        <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: color, flexShrink: 0, display: 'inline-block' }} />
        {card.category}
      </div>

      {/* Label */}
      <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)', lineHeight: 1.3, marginBottom: card.value ? '6px' : 0 }}>
        {card.label}
      </div>

      {/* Value (if any) */}
      {card.value && (
        <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>{formatCardValue(card.value)}</div>
      )}

      {/* Notes */}
      {card.notes && (
        <div style={{
          fontSize: '11px', color: 'var(--muted)', marginTop: '6px',
          paddingTop: '6px', borderTop: '1px solid var(--border)',
          lineHeight: 1.5,
        }}>{card.notes}</div>
      )}

      {/* Remove button (visible on hover via CSS — we fake it with always-visible tiny X) */}
      <button
        onClick={e => { e.stopPropagation(); onRemove(card.id) }}
        style={{
          position: 'absolute', top: '6px', right: '6px',
          background: 'none', border: 'none', cursor: 'pointer',
          color: 'var(--muted2)', fontSize: '12px', lineHeight: 1,
          padding: '2px 4px', borderRadius: '4px',
          opacity: 0.5,
        }}
        title="Remove"
      >
        ×
      </button>
    </div>
  )
}

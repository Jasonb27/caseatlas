'use client'
import { useState } from 'react'
import { useStore } from '@/lib/store'
import { TimelineEvent } from '@/lib/types'

const CATEGORY_COLORS: Record<TimelineEvent['category'], string> = {
  incident: '#e05252',
  medical: '#4f80ff',
  legal: '#c9a84c',
  evidence: '#9b59b6',
  other: '#6b7594',
}

const CATEGORY_LABELS: Record<TimelineEvent['category'], string> = {
  incident: 'Incident',
  medical: 'Medical',
  legal: 'Legal',
  evidence: 'Evidence',
  other: 'Other',
}

interface Props { matterId: string }

export function TimelineView({ matterId }: Props) {
  const { timelines, addTimelineEvent, removeTimelineEvent } = useStore()
  const events = timelines[matterId] ?? []
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ date: '', label: '', detail: '', category: 'medical' as TimelineEvent['category'] })

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    addTimelineEvent(matterId, { id: crypto.randomUUID(), ...form })
    setForm({ date: '', label: '', detail: '', category: 'medical' })
    setShowAdd(false)
  }

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '4px' }}>Case Timeline</h2>
          <p style={{ color: 'var(--muted)', fontSize: '14px' }}>Build the chronological story of your case. Gaps become visible. Strengths become undeniable.</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          style={{ padding: '10px 20px', background: 'var(--gold)', color: '#000', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '14px', cursor: 'pointer', flexShrink: 0 }}
        >
          + Add Event
        </button>
      </div>

      {/* Category legend */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '32px', flexWrap: 'wrap' }}>
        {(Object.keys(CATEGORY_COLORS) as TimelineEvent['category'][]).map(cat => (
          <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--muted)' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: CATEGORY_COLORS[cat] }} />
            {CATEGORY_LABELS[cat]}
          </div>
        ))}
      </div>

      {/* Timeline */}
      {events.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px', color: 'var(--muted2)' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>📅</div>
          <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--muted)', marginBottom: '8px' }}>No events yet</div>
          <div style={{ fontSize: '14px' }}>Add your first event to start building the timeline</div>
        </div>
      ) : (
        <div style={{ position: 'relative', paddingLeft: '32px' }}>
          {/* Vertical line */}
          <div style={{ position: 'absolute', left: '8px', top: '8px', bottom: '8px', width: '2px', background: 'var(--border)' }} />

          {events.map((event, i) => {
            const color = CATEGORY_COLORS[event.category]
            // Detect gap from previous
            const prevDate = i > 0 ? new Date(events[i - 1].date) : null
            const currDate = new Date(event.date)
            const gapDays = prevDate ? Math.ceil((currDate.getTime() - prevDate.getTime()) / 86400000) : 0
            const isGap = gapDays > 60

            return (
              <div key={event.id}>
                {/* Gap warning */}
                {isGap && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', marginLeft: '16px' }}>
                    <div style={{ fontSize: '11px', color: 'var(--red)', background: 'rgba(224,82,82,0.1)', border: '1px solid rgba(224,82,82,0.3)', borderRadius: '6px', padding: '3px 10px', fontWeight: 600 }}>
                      ⚠ {gapDays}-day gap — defense may argue this
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', position: 'relative' }}>
                  {/* Dot */}
                  <div style={{
                    position: 'absolute', left: '-28px', top: '4px',
                    width: '12px', height: '12px', borderRadius: '50%',
                    background: color + '33', border: `2px solid ${color}`,
                    flexShrink: 0,
                  }} />

                  {/* Content */}
                  <div style={{ flex: 1, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '14px 16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '3px' }}>
                          {new Date(event.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                          <span style={{ marginLeft: '8px', color, fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>
                            {CATEGORY_LABELS[event.category]}
                          </span>
                        </div>
                        <div style={{ fontSize: '15px', fontWeight: 700, marginBottom: event.detail ? '4px' : 0 }}>{event.label}</div>
                        {event.detail && <div style={{ fontSize: '13px', color: 'var(--muted)' }}>{event.detail}</div>}
                      </div>
                      <button
                        onClick={() => removeTimelineEvent(matterId, event.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted2)', fontSize: '16px', padding: '2px 6px', marginLeft: '8px' }}
                      >×</button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add event modal */}
      {showAdd && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 300, padding: '24px',
        }} onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '14px', padding: '32px', width: '100%', maxWidth: '440px' }}>
            <div style={{ fontSize: '20px', fontWeight: 800, marginBottom: '24px' }}>Add Timeline Event</div>
            <form onSubmit={handleAdd}>
              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle}>Date</label>
                <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required style={inputStyle} />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle}>Event Label</label>
                <input value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} required placeholder="e.g. MRI Completed" style={inputStyle} />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle}>Detail (optional)</label>
                <input value={form.detail} onChange={e => setForm(f => ({ ...f, detail: e.target.value }))} placeholder="C6-C7 herniation confirmed" style={inputStyle} />
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={labelStyle}>Category</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as TimelineEvent['category'] }))} style={inputStyle}>
                  <option value="incident">Incident</option>
                  <option value="medical">Medical</option>
                  <option value="legal">Legal</option>
                  <option value="evidence">Evidence</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowAdd(false)} style={{ flex: 1, padding: '12px', background: 'none', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--muted)', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                <button type="submit" style={{ flex: 2, padding: '12px', background: 'var(--gold)', color: '#000', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>Add Event</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

const labelStyle: React.CSSProperties = { display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', marginBottom: '6px' }
const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 12px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text)', fontSize: '14px', outline: 'none', fontFamily: 'inherit' }

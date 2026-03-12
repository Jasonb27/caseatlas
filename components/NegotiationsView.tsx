'use client'
import { useState } from 'react'
import { useStore } from '@/lib/store'
import { NegotiationEntry } from '@/lib/types'
import { formatCurrency } from '@/lib/valuation'

export function NegotiationsView({ matterId }: { matterId: string }) {
  const entries = useStore(s => s.negotiations[matterId] ?? [])
  const addEntry = useStore(s => s.addNegotiationEntry)
  const removeEntry = useStore(s => s.removeNegotiationEntry)
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), party: 'plaintiff' as 'plaintiff' | 'defendant', amount: '', note: '' })
  const [adding, setAdding] = useState(false)

  const plaintiff = entries.filter(e => e.party === 'plaintiff')
  const defendant = entries.filter(e => e.party === 'defendant')
  const lastP = plaintiff[0]?.amount ?? 0
  const lastD = defendant[0]?.amount ?? 0
  const gap = lastP && lastD ? Math.abs(lastP - lastD) : null

  function submit() {
    if (!form.amount) return
    addEntry(matterId, {
      id: crypto.randomUUID(),
      date: form.date,
      party: form.party,
      amount: parseFloat(form.amount.replace(/[^0-9.]/g, '')),
      note: form.note,
    })
    setAdding(false)
    setForm({ date: new Date().toISOString().slice(0, 10), party: 'plaintiff', amount: '', note: '' })
  }

  return (
    <div style={{ padding: '24px', maxWidth: 700 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', margin: 0 }}>Settlement Negotiations</h2>
        <button onClick={() => setAdding(true)} style={{ background: 'var(--gold)', color: '#000', border: 'none', borderRadius: 8, padding: '8px 16px', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>+ Add Entry</button>
      </div>

      {gap !== null && (
        <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 18px', marginBottom: 20, display: 'flex', gap: 32 }}>
          <div><div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 2 }}>Last Plaintiff Demand</div><div style={{ fontSize: 18, fontWeight: 800, color: 'var(--blue)' }}>{formatCurrency(lastP)}</div></div>
          <div><div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 2 }}>Last Defense Offer</div><div style={{ fontSize: 18, fontWeight: 800, color: 'var(--red)' }}>{formatCurrency(lastD)}</div></div>
          <div><div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 2 }}>Gap</div><div style={{ fontSize: 18, fontWeight: 800, color: 'var(--gold)' }}>{formatCurrency(gap)}</div></div>
        </div>
      )}

      {adding && (
        <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, padding: 16, marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px', color: 'var(--text)', fontSize: 13 }} />
            <select value={form.party} onChange={e => setForm(f => ({ ...f, party: e.target.value as 'plaintiff' | 'defendant' }))} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px', color: 'var(--text)', fontSize: 13 }}>
              <option value="plaintiff">Plaintiff Demand</option>
              <option value="defendant">Defense Offer</option>
            </select>
            <input type="text" placeholder="Amount" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px', color: 'var(--text)', fontSize: 13, width: 140 }} />
          </div>
          <input type="text" placeholder="Note (optional)" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px', color: 'var(--text)', fontSize: 13 }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={submit} style={{ background: 'var(--gold)', color: '#000', border: 'none', borderRadius: 6, padding: '7px 16px', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>Save</button>
            <button onClick={() => setAdding(false)} style={{ background: 'var(--bg2)', color: 'var(--muted)', border: '1px solid var(--border)', borderRadius: 6, padding: '7px 16px', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {entries.length === 0 && <div style={{ color: 'var(--muted2)', fontSize: 13, padding: '20px 0' }}>No negotiation entries yet.</div>}
        {entries.map(e => (
          <div key={e.id} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: e.party === 'plaintiff' ? 'var(--blue)' : 'var(--red)', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
                <span style={{ fontSize: 15, fontWeight: 800, color: e.party === 'plaintiff' ? 'var(--blue)' : 'var(--red)' }}>{formatCurrency(e.amount)}</span>
                <span style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'capitalize' }}>{e.party === 'plaintiff' ? 'Plaintiff Demand' : 'Defense Offer'}</span>
                <span style={{ fontSize: 11, color: 'var(--muted2)' }}>{e.date}</span>
              </div>
              {e.note && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>{e.note}</div>}
            </div>
            <button onClick={() => removeEntry(matterId, e.id)} style={{ background: 'none', border: 'none', color: 'var(--muted2)', cursor: 'pointer', fontSize: 16, padding: '0 4px' }}>×</button>
          </div>
        ))}
      </div>
    </div>
  )
}

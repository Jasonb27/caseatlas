'use client'
import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { useStore } from '@/lib/store'
import { useHydrated } from '@/lib/useHydrated'
import { Matter } from '@/lib/types'
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/mock-data'
import { formatCurrency, computeValuation } from '@/lib/valuation'
import { CATEGORIES } from '@/lib/card-library'
import type { CanvasCard } from '@/lib/types'
import { TimelineView } from '@/components/canvas/TimelineView'
import { NegotiationsView } from '@/components/NegotiationsView'
import { DemandLetterModal } from '@/components/DemandLetterModal'
import { DollarInput } from '@/components/ui/DollarInput'

// Dynamic import: React Flow needs browser
const CaseCanvas = dynamic(() => import('@/components/canvas/CaseCanvas').then(m => ({ default: m.CaseCanvas })), { ssr: false })

type Tab = 'canvas' | 'timeline' | 'damages' | 'insurance' | 'negotiations'

const ALL_STATUSES: Matter['status'][] = ['intake', 'pre-suit', 'demand', 'litigation', 'mediation', 'trial', 'settled']

export default function MatterPage() {
  const params = useParams()
  const router = useRouter()
  const { matters, user, updateMatter, theme, toggleTheme } = useStore()
  const hydrated = useHydrated()
  const [tab, setTab] = useState<Tab>('canvas')
  const [statusOpen, setStatusOpen] = useState(false)
  const [showPrint, setShowPrint] = useState(false)
  const [showDemandLetter, setShowDemandLetter] = useState(false)
  const [showEditMatter, setShowEditMatter] = useState(false)

  const matter = matters.find(m => m.id === params.id)

  // Wait for store to rehydrate from localStorage before checking auth
  if (!hydrated) return <div style={{ minHeight: '100vh', background: 'var(--bg)' }} />
  if (!user) { router.replace('/login'); return null }
  if (!matter) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div style={{ textAlign: 'center', color: 'var(--muted)' }}>
        <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔍</div>
        <div style={{ fontSize: '18px', fontWeight: 700 }}>Matter not found</div>
        <button onClick={() => router.push('/dashboard')} style={{ marginTop: '16px', padding: '10px 20px', background: 'var(--gold)', color: '#000', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>
          Back to Dashboard
        </button>
      </div>
    </div>
  )

  const tabs: { id: Tab; label: string; color: string }[] = [
    { id: 'canvas', label: 'Case Builder', color: '#c9a84c' },
    { id: 'timeline', label: 'Timeline', color: '#4f80ff' },
    { id: 'damages', label: 'Damages', color: '#3ecf8e' },
    { id: 'insurance', label: 'Insurance', color: '#9b59b6' },
    { id: 'negotiations', label: 'Negotiations', color: '#f59e0b' },
  ]

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)', overflow: 'hidden' }}>
      {/* Top bar */}
      <header style={{
        height: '56px', background: 'var(--bg2)', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: '16px', padding: '0 20px',
        flexShrink: 0,
      }}>
        <button
          onClick={() => router.push('/dashboard')}
          style={{ color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', lineHeight: 1, padding: '4px' }}
          title="Back to dashboard"
        >
          ←
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '16px', fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {matter.name}
            </span>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <span
                onClick={() => setStatusOpen(o => !o)}
                style={{
                  fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '100px',
                  background: STATUS_COLORS[matter.status] + '22', color: STATUS_COLORS[matter.status],
                  cursor: 'pointer', userSelect: 'none',
                }}
                title="Click to change status"
              >
                {STATUS_LABELS[matter.status]} ▾
              </span>
              {statusOpen && (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 6px)', left: 0, zIndex: 100,
                  background: 'var(--bg2)', border: '1px solid var(--border)',
                  borderRadius: '10px', padding: '4px', minWidth: '140px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                }}>
                  {ALL_STATUSES.map(s => (
                    <div
                      key={s}
                      onClick={() => { updateMatter(matter.id, { status: s }); setStatusOpen(false) }}
                      style={{
                        padding: '8px 12px', borderRadius: '7px', cursor: 'pointer',
                        fontSize: '12px', fontWeight: 600,
                        color: s === matter.status ? STATUS_COLORS[s] : 'var(--text)',
                        background: s === matter.status ? STATUS_COLORS[s] + '15' : 'transparent',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg3)')}
                      onMouseLeave={e => (e.currentTarget.style.background = s === matter.status ? STATUS_COLORS[s] + '15' : 'transparent')}
                    >
                      {STATUS_LABELS[s]}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
            {matter.client} · {matter.venue} · BI: {matter.biLimits > 0 ? formatCurrency(matter.biLimits) : 'Unknown'}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '2px', background: 'var(--bg3)', padding: '4px', borderRadius: '10px' }}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                padding: '6px 14px', borderRadius: '7px', border: 'none', cursor: 'pointer',
                fontSize: '12px', fontWeight: 600,
                background: tab === t.id ? t.color + '22' : 'transparent',
                color: tab === t.id ? t.color : 'var(--muted)',
                transition: 'all 0.15s',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowDemandLetter(true)}
          style={{ padding: '7px 14px', background: 'none', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--muted)', cursor: 'pointer', fontSize: '12px', fontWeight: 600, flexShrink: 0 }}
          title="Generate demand letter"
        >
          Demand Letter
        </button>
        <button
          onClick={() => setShowEditMatter(true)}
          style={{ padding: '7px 14px', background: 'none', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--muted)', cursor: 'pointer', fontSize: '12px', fontWeight: 600, flexShrink: 0 }}
          title="Edit matter details"
        >
          Edit
        </button>
        <button
          onClick={() => setShowPrint(true)}
          style={{ padding: '7px 14px', background: 'none', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--muted)', cursor: 'pointer', fontSize: '12px', fontWeight: 600, flexShrink: 0 }}
          title="Print case report"
        >
          ⎙ Print
        </button>
        <button
          onClick={toggleTheme}
          style={{ fontSize: '16px', background: 'none', border: 'none', cursor: 'pointer', padding: '4px', lineHeight: 1, flexShrink: 0 }}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </header>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {tab === 'canvas' && <CaseCanvas matterId={matter.id} biLimits={matter.biLimits} venue={matter.venue} />}
        {tab === 'timeline' && <TimelineView matterId={matter.id} />}
        {tab === 'damages' && <DamagesView matter={matter} />}
        {tab === 'insurance' && <InsuranceView matter={matter} />}
        {tab === 'negotiations' && (
          <div style={{ height: '100%', overflowY: 'auto' }}>
            <NegotiationsView matterId={matter.id} />
          </div>
        )}
      </div>

      {showPrint && <PrintModal matter={matter} onClose={() => setShowPrint(false)} />}
      {showDemandLetter && <DemandLetterModal matter={matter} onClose={() => setShowDemandLetter(false)} />}
      {showEditMatter && <EditMatterModal matter={matter} onClose={() => setShowEditMatter(false)} />}
    </div>
  )
}

function EditMatterModal({ matter, onClose }: { matter: Matter; onClose: () => void }) {
  const updateMatter = useStore(s => s.updateMatter)
  const [form, setForm] = useState({
    name: matter.name,
    caseType: matter.caseType,
    venue: matter.venue ?? '',
    biLimits: matter.biLimits?.toString() ?? '',
    solDate: matter.solDate ?? matter.statute ?? '',
    description: matter.description ?? '',
  })

  function save() {
    updateMatter(matter.id, {
      name: form.name,
      caseType: form.caseType as Matter['caseType'],
      venue: form.venue,
      biLimits: form.biLimits ? parseFloat(form.biLimits.replace(/[^0-9.]/g, '')) : 0,
      solDate: form.solDate || undefined,
      description: form.description || undefined,
    })
    onClose()
  }

  const inputStyle: React.CSSProperties = { width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: '9px 12px', color: 'var(--text)', fontSize: 14, marginTop: 4, boxSizing: 'border-box' }
  const labelStyle: React.CSSProperties = { fontSize: 12, color: 'var(--muted)', display: 'block', marginTop: 14 }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: 28, width: 480, maxHeight: '80vh', overflowY: 'auto' }}>
        <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 700 }}>Edit Matter</h2>
        <label style={labelStyle}>Case Name<input style={inputStyle} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></label>
        <label style={labelStyle}>Case Type
          <select style={inputStyle} value={form.caseType} onChange={e => setForm(f => ({ ...f, caseType: e.target.value as Matter['caseType'] }))}>
            <option value="auto">Auto Accident</option>
            <option value="premises">Premises Liability</option>
            <option value="med-mal">Medical Malpractice</option>
            <option value="product">Product Liability</option>
            <option value="wrongful-death">Wrongful Death</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label style={labelStyle}>Venue<input style={inputStyle} value={form.venue} onChange={e => setForm(f => ({ ...f, venue: e.target.value }))} placeholder="e.g. Miami-Dade County, FL" /></label>
        <label style={labelStyle}>BI Limits<input style={inputStyle} value={form.biLimits} onChange={e => setForm(f => ({ ...f, biLimits: e.target.value }))} placeholder="e.g. 100000" /></label>
        <label style={labelStyle}>SOL Date<input type="date" style={inputStyle} value={form.solDate} onChange={e => setForm(f => ({ ...f, solDate: e.target.value }))} /></label>
        <label style={labelStyle}>Notes<textarea style={{ ...inputStyle, resize: 'vertical', minHeight: 80 }} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></label>
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button onClick={save} style={{ flex: 1, background: 'var(--gold)', color: '#000', border: 'none', borderRadius: 8, padding: '10px 0', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>Save Changes</button>
          <button onClick={onClose} style={{ background: 'var(--bg3)', color: 'var(--muted)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 18px', cursor: 'pointer', fontSize: 14 }}>Cancel</button>
        </div>
      </div>
    </div>
  )
}

const DAMAGE_CATEGORIES = [
  { label: 'Past Medical Bills', hint: 'All incurred medical expenses' },
  { label: 'Future Medical Costs', hint: 'Projected future treatment, surgery, PT' },
  { label: 'Lost Wages', hint: 'Income lost to date of trial' },
  { label: 'Loss of Earning Capacity', hint: 'Future diminished earning ability' },
  { label: 'Household Services', hint: 'Services plaintiff can no longer perform' },
  { label: 'Out-of-Pocket Expenses', hint: 'Transportation, prescriptions, etc.' },
]

function parseDollar(raw: string): number {
  const n = parseFloat(raw.replace(/[$,\s]/g, ''))
  return isNaN(n) ? 0 : n
}

const NON_ECONOMIC_TYPES = new Set(['pain-suffering', 'loss-of-enjoyment', 'mental-anguish', 'disfigurement'])

function DamagesView({ matter }: { matter: Matter }) {
  const { damages, setDamageValue, canvasNodes, updateCanvasCardValue } = useStore()
  const values = damages[matter.id] ?? {}

  // Non-economic cards placed on the canvas
  const nonEconomicCards = (canvasNodes[matter.id] ?? [])
    .map(n => (n.data as { card: { id: string; type: string; label: string; value?: string } }).card)
    .filter(c => NON_ECONOMIC_TYPES.has(c.type))

  const total = DAMAGE_CATEGORIES.reduce((sum, cat) => sum + parseDollar(values[cat.label] ?? ''), 0)

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: '40px', maxWidth: '900px', margin: '0 auto' }}>
      <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>Damages Builder</h2>
      <p style={{ color: 'var(--muted)', marginBottom: '32px' }}>Build your total damages picture. Each line feeds into the live valuation.</p>

      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '14px', overflow: 'hidden' }}>
        {DAMAGE_CATEGORIES.map((cat, i) => {
          const raw = values[cat.label] ?? ''
          const num = parseDollar(raw)
          return (
            <div key={cat.label} style={{
              display: 'grid', gridTemplateColumns: '1fr 180px',
              alignItems: 'center', padding: '18px 24px', gap: '16px',
              borderBottom: i < DAMAGE_CATEGORIES.length - 1 ? '1px solid var(--border)' : 'none',
            }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 600, marginBottom: '2px' }}>{cat.label}</div>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{cat.hint}</div>
              </div>
              <DollarInput
                value={raw}
                onChange={v => setDamageValue(matter.id, cat.label, v)}
                style={{
                  width: '100%', padding: '10px 12px', background: 'var(--bg3)',
                  border: `1px solid ${num > 0 ? 'rgba(201,168,76,0.4)' : 'var(--border)'}`,
                  borderRadius: '8px', color: num > 0 ? 'var(--gold)' : 'var(--text)',
                  fontSize: '14px', fontWeight: 600, textAlign: 'right', outline: 'none',
                }}
              />
            </div>
          )
        })}
        <div style={{ padding: '20px 24px', background: 'var(--bg3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '16px', fontWeight: 700 }}>Total Economic Damages</span>
          <span style={{ fontSize: '26px', fontWeight: 900, color: 'var(--gold)' }}>
            {total > 0 ? `$${total.toLocaleString()}` : '$0'}
          </span>
        </div>
      </div>

      <div style={{ marginTop: '32px', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '14px', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '4px' }}>Non-Economic Damages</h3>
          <div style={{ color: 'var(--muted)', fontSize: '13px' }}>
            Enter amounts for pain & suffering cards placed on the Case Builder canvas.
          </div>
        </div>

        {nonEconomicCards.length === 0 ? (
          <div style={{ padding: '24px', color: 'var(--muted)', fontSize: '14px', textAlign: 'center' }}>
            No non-economic damage cards on canvas yet — drag Pain &amp; Suffering, Loss of Enjoyment, Mental Anguish, or Disfigurement cards from the Case Builder.
          </div>
        ) : (
          <>
            {nonEconomicCards.map((card, i) => {
              const num = parseDollar(card.value ?? '')
              return (
                <div key={card.id} style={{
                  display: 'grid', gridTemplateColumns: '1fr 180px',
                  alignItems: 'center', padding: '18px 24px', gap: '16px',
                  borderBottom: i < nonEconomicCards.length - 1 ? '1px solid var(--border)' : 'none',
                }}>
                  <div style={{ fontSize: '15px', fontWeight: 600 }}>{card.label}</div>
                  <DollarInput
                    value={card.value ?? ''}
                    onChange={v => updateCanvasCardValue(matter.id, card.id, v)}
                    style={{
                      width: '100%', padding: '10px 12px', background: 'var(--bg3)',
                      border: `1px solid ${num > 0 ? 'rgba(201,168,76,0.4)' : 'var(--border)'}`,
                      borderRadius: '8px', color: num > 0 ? 'var(--gold)' : 'var(--text)',
                      fontSize: '14px', fontWeight: 600, textAlign: 'right', outline: 'none',
                    }}
                  />
                </div>
              )
            })}
            <div style={{ padding: '20px 24px', background: 'var(--bg3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '16px', fontWeight: 700 }}>Total Non-Economic Damages</span>
              <span style={{ fontSize: '26px', fontWeight: 900, color: 'var(--gold)' }}>
                {nonEconomicCards.reduce((s, c) => s + parseDollar(c.value ?? ''), 0) > 0
                  ? `$${nonEconomicCards.reduce((s, c) => s + parseDollar(c.value ?? ''), 0).toLocaleString()}`
                  : '$0'}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const INSURANCE_LAYERS = [
  { label: 'Primary BI', color: '#c9a84c' },
  { label: 'UM/UIM', color: '#4f80ff' },
  { label: 'Umbrella', color: '#9b59b6' },
  { label: 'Excess Carrier', color: '#f59e0b' },
  { label: 'MedPay', color: '#3ecf8e' },
]

function InsuranceView({ matter }: { matter: Matter }) {
  const { damages, setDamageValue } = useStore()
  const key = `insurance_${matter.id}`
  const values: Record<string, string> = damages[key] ?? {}

  // Seed Primary BI from matter if not yet set
  const getVal = (label: string) => {
    if (label === 'Primary BI' && !values[label] && matter.biLimits > 0)
      return matter.biLimits.toString()
    return values[label] ?? ''
  }

  const total = INSURANCE_LAYERS.reduce((sum, l) => {
    const n = parseFloat(getVal(l.label).replace(/[$,\s]/g, ''))
    return sum + (isNaN(n) ? 0 : n)
  }, 0)

  const inputStyle: React.CSSProperties = {
    width: '160px', padding: '8px 12px', background: 'var(--bg3)',
    border: '1px solid var(--border)', borderRadius: '8px',
    color: 'var(--text)', fontSize: '14px', fontWeight: 600, textAlign: 'right',
    outline: 'none',
  }

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: '40px', maxWidth: '900px', margin: '0 auto' }}>
      <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>Insurance & Recovery Map</h2>
      <p style={{ color: 'var(--muted)', marginBottom: '32px' }}>Map every available coverage layer. Attorneys often miss recovery sources — this view surfaces them all.</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
        {INSURANCE_LAYERS.map(layer => {
          const raw = getVal(layer.label)
          const num = parseFloat(raw.replace(/[$,\s]/g, '')) || 0
          return (
            <div key={layer.label} style={{
              background: 'var(--bg2)', border: `1px solid ${num > 0 ? layer.color + '55' : 'var(--border)'}`,
              borderRadius: '12px', padding: '20px 24px',
              display: 'grid', gridTemplateColumns: '1fr auto auto',
              alignItems: 'center', gap: '16px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: num > 0 ? layer.color : 'var(--muted2)', flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 700 }}>{layer.label}</div>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{num > 0 ? 'Confirmed' : 'Unknown — investigate'}</div>
                </div>
              </div>
              <DollarInput
                value={raw}
                onChange={v => setDamageValue(key, layer.label, v)}
                style={inputStyle}
              />
              <span style={{
                fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '100px',
                background: num > 0 ? layer.color + '22' : 'var(--border)',
                color: num > 0 ? layer.color : 'var(--muted2)',
              }}>
                {num > 0 ? 'Active' : 'Add'}
              </span>
            </div>
          )
        })}
      </div>

      <div style={{ background: 'var(--bg2)', border: '1px solid var(--gold)', borderRadius: '12px', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: '16px', fontWeight: 700 }}>Total Available Coverage</div>
          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>All confirmed layers combined</div>
        </div>
        <div style={{ fontSize: '28px', fontWeight: 900, color: 'var(--gold)' }}>
          {total > 0 ? '$' + total.toLocaleString('en-US') : formatCurrency(matter.biLimits)}
        </div>
      </div>
    </div>
  )
}

function PrintModal({ matter, onClose }: { matter: Matter; onClose: () => void }) {
  const { canvasNodes, damages, timelines } = useStore()

  const rawNodes = canvasNodes[matter.id] ?? []
  const cards: CanvasCard[] = rawNodes.map(n => (n.data as { card: CanvasCard }).card).filter(Boolean)
  const valuation = computeValuation(cards, matter.biLimits)
  const damageValues = damages[matter.id] ?? {}
  const events = timelines[matter.id] ?? []

  // Group canvas cards by category
  const grouped = CATEGORIES.map(cat => ({
    ...cat,
    cards: cards.filter(c => c.category === cat.id),
  })).filter(g => g.cards.length > 0)

  const economicTotal = DAMAGE_CATEGORIES.reduce((sum, cat) => {
    const n = parseFloat((damageValues[cat.label] ?? '').replace(/[$,\s]/g, ''))
    return sum + (isNaN(n) ? 0 : n)
  }, 0)

  function handlePrint() {
    const cardRows = grouped.map(group => `
      <div class="section">
        <div class="section-title" style="color:${group.color}">${group.label}</div>
        ${group.cards.map(card => {
          return `<div class="card-row">
            <div class="card-label">${card.label}${card.value ? ` <span class="card-value">— ${card.value.match(/^\d/) ? '$' + parseFloat(card.value).toLocaleString() : card.value}</span>` : ''}</div>
            ${card.notes ? `<div class="card-notes">${card.notes}</div>` : ''}
          </div>`
        }).join('')}
      </div>`).join('')

    const eventRows = events.length > 0 ? `
      <div class="section">
        <div class="section-title">Timeline</div>
        ${events.map(e => `<div class="card-row">
          <div class="card-label"><span style="color:#999">${e.date}</span> &nbsp; ${e.label}</div>
          ${e.detail ? `<div class="card-notes">${e.detail}</div>` : ''}
        </div>`).join('')}
      </div>` : ''

    const damageRows = DAMAGE_CATEGORIES.map(cat => {
      const raw = damageValues[cat.label] ?? ''
      const n = parseFloat(raw.replace(/[$,\s]/g, ''))
      return `<tr><td>${cat.label}</td><td style="text-align:right;font-weight:600">${n > 0 ? '$' + n.toLocaleString() : '—'}</td></tr>`
    }).join('')

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
    <title>${matter.name} — CaseAtlas Report</title>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111; background: #fff; padding: 48px; font-size: 13px; line-height: 1.5; }
      .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111; padding-bottom: 16px; margin-bottom: 28px; }
      .matter-name { font-size: 22px; font-weight: 800; letter-spacing: -0.3px; }
      .meta { font-size: 12px; color: #555; margin-top: 4px; }
      .status-badge { font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 100px; background: #f0f0f0; }
      .logo { font-size: 18px; font-weight: 900; color: #111; }
      .logo span { color: #c9a84c; }
      .print-date { font-size: 11px; color: #888; margin-top: 4px; }
      .valuation-box { background: #f8f8f8; border: 1px solid #ddd; border-radius: 10px; padding: 20px 24px; margin-bottom: 28px; display: flex; gap: 40px; }
      .val-item label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; color: #888; display: block; margin-bottom: 4px; }
      .val-item .amount { font-size: 20px; font-weight: 800; color: #c9a84c; }
      .val-item .sub { font-size: 11px; color: #888; margin-top: 2px; }
      .scores { display: flex; gap: 16px; margin-left: auto; }
      .score-cell { text-align: center; }
      .score-cell .num { font-size: 22px; font-weight: 800; }
      .score-cell .lbl { font-size: 10px; color: #888; text-transform: uppercase; }
      .section { margin-bottom: 22px; }
      .section-title { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; padding-bottom: 4px; border-bottom: 1px solid #eee; }
      .card-row { padding: 6px 0; border-bottom: 1px solid #f0f0f0; }
      .card-label { font-size: 13px; font-weight: 600; }
      .card-value { color: #c9a84c; font-weight: 700; }
      .card-notes { font-size: 11px; color: #666; margin-top: 2px; }
      .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; }
      table { width: 100%; border-collapse: collapse; }
      td { padding: 6px 0; border-bottom: 1px solid #f0f0f0; font-size: 13px; }
      .total-row td { font-weight: 800; font-size: 15px; border-top: 2px solid #111; border-bottom: none; padding-top: 10px; }
      @media print { body { padding: 32px; } }
    </style></head><body>
    <div class="header">
      <div>
        <div class="matter-name">${matter.name}</div>
        <div class="meta">${matter.client} · ${matter.defendant} · ${matter.venue}</div>
        <div class="meta">BI Limits: ${matter.biLimits > 0 ? '$' + matter.biLimits.toLocaleString() : 'Unknown'} · SOL: ${matter.statute || '—'}</div>
      </div>
      <div style="text-align:right">
        <div class="logo">Case<span>Atlas</span>™</div>
        <div class="status-badge">${STATUS_LABELS[matter.status]}</div>
        <div class="print-date">Printed ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>
      </div>
    </div>

    <div class="valuation-box">
      <div class="val-item">
        <label>Settlement Range</label>
        <div class="amount">${formatCurrency(valuation.settlementLow)} – ${formatCurrency(valuation.settlementHigh)}</div>
        <div class="sub">Mediation: ${formatCurrency(valuation.mediationZone[0])} – ${formatCurrency(valuation.mediationZone[1])}</div>
      </div>
      <div class="val-item">
        <label>Verdict Potential</label>
        <div class="amount" style="color:#4f80ff">${formatCurrency(valuation.verdictLow)} – ${formatCurrency(valuation.verdictHigh)}</div>
        <div class="sub">Policy pressure: ${valuation.policyPressure}</div>
      </div>
      <div class="scores">
        ${[['Liability', valuation.liabilityScore], ['Damages', valuation.damagesScore], ['Venue', valuation.venueScore], ['Risk', valuation.riskScore]].map(([l, v]) =>
          `<div class="score-cell"><div class="num">${v}</div><div class="lbl">${l}</div></div>`
        ).join('')}
      </div>
    </div>

    <div class="two-col">
      <div>
        ${cardRows}
        ${eventRows}
      </div>
      <div>
        ${economicTotal > 0 ? `<div class="section">
          <div class="section-title">Economic Damages</div>
          <table>
            ${damageRows}
            <tr class="total-row"><td>Total Economic</td><td style="text-align:right">$${economicTotal.toLocaleString()}</td></tr>
          </table>
        </div>` : ''}
        ${valuation.drivers.length > 0 ? `<div class="section">
          <div class="section-title" style="color:#16a34a">Value Drivers</div>
          ${valuation.drivers.map(d => `<div class="card-row"><div class="card-label" style="color:#16a34a">↑ ${d}</div></div>`).join('')}
        </div>` : ''}
        ${valuation.suppressors.length > 0 ? `<div class="section">
          <div class="section-title" style="color:#e05252">Risk Factors</div>
          ${valuation.suppressors.map(s => `<div class="card-row"><div class="card-label" style="color:#e05252">↓ ${s}</div></div>`).join('')}
        </div>` : ''}
      </div>
    </div>
    </body></html>`

    const win = window.open('', '_blank', 'width=900,height=750')
    if (!win) return
    win.document.write(html)
    win.document.close()
    win.focus()
    setTimeout(() => { win.print() }, 400)
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 400, padding: '24px',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: 'var(--bg2)', border: '1px solid var(--border)',
        borderRadius: '16px', padding: '32px', width: '100%', maxWidth: '480px',
      }}>
        <div style={{ fontSize: '18px', fontWeight: 800, marginBottom: '4px' }}>Print Case Report</div>
        <div style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '24px' }}>
          Generates a clean one-page report with canvas cards, valuation, damages, and timeline.
        </div>

        <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', marginBottom: '24px', fontSize: '13px', lineHeight: 2 }}>
          <div><strong>{matter.name}</strong> · {STATUS_LABELS[matter.status]}</div>
          <div style={{ color: 'var(--muted)' }}>{matter.client} · {matter.venue}</div>
          <div style={{ color: 'var(--muted)' }}>{cards.length} canvas cards · {events.length} timeline events</div>
          <div style={{ color: 'var(--gold)', fontWeight: 700, marginTop: '4px' }}>
            Est. {formatCurrency(valuation.settlementLow)} – {formatCurrency(valuation.settlementHigh)}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={onClose} style={{ flex: 1, padding: '12px', background: 'none', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--muted)', cursor: 'pointer', fontWeight: 600 }}>
            Cancel
          </button>
          <button onClick={handlePrint} style={{ flex: 2, padding: '12px', background: 'var(--gold)', color: '#000', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '15px' }}>
            ⎙ Open & Print
          </button>
        </div>
      </div>
    </div>
  )
}

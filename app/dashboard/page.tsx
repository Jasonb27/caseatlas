'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useStore } from '@/lib/store'
import { useHydrated } from '@/lib/useHydrated'
import { Matter } from '@/lib/types'
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/mock-data'
import { formatCurrency } from '@/lib/valuation'
import { DollarInput } from '@/components/ui/DollarInput'

export default function DashboardPage() {
  const router = useRouter()
  const { user, logout, matters, theme, toggleTheme } = useStore()
  const hydrated = useHydrated()
  const [showNew, setShowNew] = useState(false)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<'updated' | 'created' | 'title' | 'value'>('updated')

  if (!hydrated) return <div style={{ minHeight: '100vh', background: 'var(--bg)' }} />
  if (!user) { router.replace('/login'); return null }

  const today = new Date()
  const solAlerts = matters.filter(m => {
    const solStr = m.solDate ?? m.statute
    if (!solStr) return false
    const sol = new Date(solStr)
    const daysLeft = Math.ceil((sol.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return daysLeft >= 0 && daysLeft <= 90
  }).map(m => {
    const solStr = m.solDate ?? m.statute
    const sol = new Date(solStr!)
    const daysLeft = Math.ceil((sol.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return { ...m, daysLeft }
  }).sort((a, b) => a.daysLeft - b.daysLeft)

  const caseTypes = Array.from(new Set(matters.map(m => m.caseType)))

  const filtered = matters.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.client.toLowerCase().includes(search.toLowerCase()) ||
    m.defendant.toLowerCase().includes(search.toLowerCase())
  )

  const displayed = filtered
    .filter(m => filterType ? m.caseType === filterType : true)
    .sort((a, b) => {
      if (sortBy === 'updated') return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      if (sortBy === 'created') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      if (sortBy === 'title') return a.name.localeCompare(b.name)
      if (sortBy === 'value') return (b.estimatedValue?.[1] ?? 0) - (a.estimatedValue?.[1] ?? 0)
      return 0
    })

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      {/* Top Bar */}
      <header style={{
        height: '60px', background: 'var(--bg2)', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 28px', position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ fontSize: '20px', fontWeight: 900, letterSpacing: '-0.5px' }}>
          Case<span style={{ color: 'var(--gold)' }}>Atlas</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '14px', color: 'var(--muted)' }}>{user.firm}</span>
          <div style={{
            width: '32px', height: '32px', borderRadius: '50%',
            background: 'var(--gold-dim)', border: '1px solid rgba(201,168,76,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '13px', fontWeight: 700, color: 'var(--gold)',
          }}>
            {user.name.charAt(0)}
          </div>
          <button
            onClick={() => { logout(); router.replace('/login') }}
            style={{ fontSize: '13px', color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Sign out
          </button>
          <button
            onClick={toggleTheme}
            style={{ fontSize: '16px', background: 'none', border: 'none', cursor: 'pointer', padding: '4px', lineHeight: 1 }}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      <main style={{ flex: 1, padding: '40px 28px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        {/* Page header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.5px', marginBottom: '4px' }}>
              Your Matters
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--muted)' }}>
              {matters.length} active {matters.length === 1 ? 'matter' : 'matters'} · {user.firm}
            </p>
          </div>
          <button
            onClick={() => setShowNew(true)}
            style={{
              padding: '12px 24px', background: 'var(--gold)', color: '#000',
              fontWeight: 700, fontSize: '14px', border: 'none',
              borderRadius: '10px', cursor: 'pointer',
            }}
          >
            + New Matter
          </button>
        </div>

        {/* Search */}
        <div style={{ marginBottom: '24px' }}>
          <input
            placeholder="Search matters, clients, defendants…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', maxWidth: '400px',
              padding: '10px 14px', background: 'var(--bg2)',
              border: '1px solid var(--border)', borderRadius: '8px',
              color: 'var(--text)', fontSize: '14px', outline: 'none',
            }}
          />
        </div>

        {/* SOL Alerts */}
        {solAlerts.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 10 }}>SOL Alerts</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {solAlerts.map(m => (
                <div key={m.id} style={{
                  background: m.daysLeft <= 30 ? 'rgba(224,82,82,0.08)' : 'rgba(245,158,11,0.08)',
                  border: `1px solid ${m.daysLeft <= 30 ? 'rgba(224,82,82,0.3)' : 'rgba(245,158,11,0.3)'}`,
                  borderRadius: 10, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>{m.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>SOL: {m.solDate ?? m.statute}</div>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 16, color: m.daysLeft <= 30 ? 'var(--red)' : '#f59e0b' }}>
                    {m.daysLeft}d
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filter pills + sort */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          <button
            onClick={() => setFilterType(null)}
            style={{
              padding: '5px 12px', borderRadius: 100, border: '1px solid var(--border)', cursor: 'pointer', fontSize: 12, fontWeight: 600,
              background: filterType === null ? 'var(--gold)' : 'var(--bg2)',
              color: filterType === null ? '#000' : 'var(--muted)',
            }}
          >
            ALL
          </button>
          {caseTypes.map(ct => (
            <button
              key={ct}
              onClick={() => setFilterType(ct === filterType ? null : ct)}
              style={{
                padding: '5px 12px', borderRadius: 100, border: '1px solid var(--border)', cursor: 'pointer', fontSize: 12, fontWeight: 600,
                background: filterType === ct ? 'var(--gold)' : 'var(--bg2)',
                color: filterType === ct ? '#000' : 'var(--muted)',
                textTransform: 'uppercase',
              }}
            >
              {ct}
            </button>
          ))}
          <div style={{ marginLeft: 'auto' }}>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              style={{ padding: '6px 10px', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 13, cursor: 'pointer' }}
            >
              <option value="updated">Most Recent</option>
              <option value="created">Date Created</option>
              <option value="title">Title A–Z</option>
              <option value="value">Estimated Value</option>
            </select>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
          {[
            { label: 'Active Matters', value: matters.filter(m => m.status !== 'settled').length.toString() },
            { label: 'In Mediation', value: matters.filter(m => m.status === 'mediation').length.toString() },
            { label: 'Demand Stage', value: matters.filter(m => m.status === 'demand').length.toString() },
            { label: 'Total Portfolio', value: formatCurrency(matters.reduce((sum, m) => sum + m.estimatedValue[1], 0)) },
          ].map(stat => (
            <div key={stat.label} style={{
              background: 'var(--bg2)', border: '1px solid var(--border)',
              borderRadius: '12px', padding: '20px',
            }}>
              <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--gold)', marginBottom: '4px' }}>{stat.value}</div>
              <div style={{ fontSize: '13px', color: 'var(--muted)' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Matter cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
          {displayed.map(matter => (
            <MatterCard key={matter.id} matter={matter} onClick={() => router.push(`/matters/${matter.id}`)} />
          ))}
        </div>

        {displayed.length === 0 && (
          <div style={{ textAlign: 'center', padding: '80px', color: 'var(--muted)' }}>
            No matters found.
          </div>
        )}
      </main>

      {showNew && <NewMatterModal onClose={() => setShowNew(false)} onCreated={(id) => router.push(`/matters/${id}`)} />}
    </div>
  )
}

function MatterCard({ matter, onClick }: { matter: Matter; onClick: () => void }) {
  const daysUntilStatute = Math.ceil((new Date(matter.statute).getTime() - Date.now()) / 86400000)

  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--bg2)', border: '1px solid var(--border)',
        borderRadius: '14px', padding: '24px', cursor: 'pointer',
        transition: 'border-color 0.15s, transform 0.15s',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--muted2)'
        ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
        ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div style={{ flex: 1, marginRight: '12px' }}>
          <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '3px', lineHeight: 1.3 }}>{matter.name}</div>
          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{matter.client}</div>
        </div>
        <span style={{
          fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '100px',
          background: STATUS_COLORS[matter.status] + '22',
          color: STATUS_COLORS[matter.status],
          border: `1px solid ${STATUS_COLORS[matter.status]}44`,
          whiteSpace: 'nowrap',
        }}>
          {STATUS_LABELS[matter.status]}
        </span>
      </div>

      {/* Value */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '3px' }}>Est. Value Range</div>
        <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--gold)' }}>
          {formatCurrency(matter.estimatedValue[0])} – {formatCurrency(matter.estimatedValue[1])}
        </div>
      </div>

      {/* Confidence bar */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Confidence Score</span>
          <span style={{ fontSize: '11px', fontWeight: 700, color: matter.confidenceScore > 70 ? 'var(--green)' : 'var(--gold)' }}>
            {matter.confidenceScore}
          </span>
        </div>
        <div style={{ height: '3px', background: 'var(--border)', borderRadius: '2px' }}>
          <div style={{
            height: '100%', borderRadius: '2px',
            width: `${matter.confidenceScore}%`,
            background: matter.confidenceScore > 70 ? 'var(--green)' : 'var(--gold)',
          }} />
        </div>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--muted)' }}>
        <span>{matter.venue.split(',')[0]}</span>
        <span style={{ color: daysUntilStatute < 90 ? 'var(--red)' : 'var(--muted)' }}>
          SOL: {daysUntilStatute > 0 ? `${daysUntilStatute}d` : 'EXPIRED'}
        </span>
      </div>
    </div>
  )
}

function NewMatterModal({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const addMatter = useStore(s => s.addMatter)
  const [form, setForm] = useState({
    name: '', client: '', defendant: '', caseType: 'auto' as Matter['caseType'],
    status: 'intake' as Matter['status'], venue: '', statute: '', biLimits: '',
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const matter = addMatter({
      name: form.name,
      client: form.client,
      defendant: form.defendant,
      caseType: form.caseType,
      status: form.status,
      venue: form.venue,
      statute: form.statute,
      biLimits: parseFloat(form.biLimits) || 0,
    })
    onCreated(matter.id)
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 200, padding: '24px',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: 'var(--bg2)', border: '1px solid var(--border)',
        borderRadius: '16px', padding: '40px', width: '100%', maxWidth: '560px',
        maxHeight: '90vh', overflowY: 'auto',
      }}>
        <div style={{ fontSize: '22px', fontWeight: 800, marginBottom: '28px' }}>New Matter</div>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <Label>Matter Name</Label>
              <Input placeholder="Smith v. ABC Corp." value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} required />
            </div>
            <div>
              <Label>Client Name</Label>
              <Input placeholder="Jane Smith" value={form.client} onChange={v => setForm(f => ({ ...f, client: v }))} required />
            </div>
            <div>
              <Label>Defendant</Label>
              <Input placeholder="ABC Corporation" value={form.defendant} onChange={v => setForm(f => ({ ...f, defendant: v }))} required />
            </div>
            <div>
              <Label>Case Type</Label>
              <select value={form.caseType} onChange={e => setForm(f => ({ ...f, caseType: e.target.value as Matter['caseType'] }))}
                style={{ ...selectStyle }}>
                <option value="auto">Auto Accident</option>
                <option value="premises">Premises Liability</option>
                <option value="med-mal">Medical Malpractice</option>
                <option value="product">Product Liability</option>
                <option value="wrongful-death">Wrongful Death</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <Label>Status</Label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Matter['status'] }))}
                style={{ ...selectStyle }}>
                <option value="intake">Intake</option>
                <option value="pre-suit">Pre-Suit</option>
                <option value="demand">Demand</option>
                <option value="litigation">Litigation</option>
                <option value="mediation">Mediation</option>
                <option value="trial">Trial</option>
              </select>
            </div>
            <div>
              <Label>Venue</Label>
              <Input placeholder="Miami-Dade County, FL" value={form.venue} onChange={v => setForm(f => ({ ...f, venue: v }))} />
            </div>
            <div>
              <Label>Statute Deadline</Label>
              <input type="date" value={form.statute} onChange={e => setForm(f => ({ ...f, statute: e.target.value }))}
                style={{ ...inputStyle }} />
            </div>
            <div>
              <Label>BI Policy Limits</Label>
              <DollarInput value={form.biLimits} onChange={v => setForm(f => ({ ...f, biLimits: v }))} style={inputStyle} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', marginTop: '28px' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '13px', background: 'none', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--muted)', cursor: 'pointer', fontWeight: 600 }}>
              Cancel
            </button>
            <button type="submit" style={{ flex: 2, padding: '13px', background: 'var(--gold)', color: '#000', border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', fontSize: '15px' }}>
              Create Matter →
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', marginBottom: '6px' }}>{children}</label>
}
function Input({ value, onChange, placeholder, required }: { value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean }) {
  return <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} required={required} style={inputStyle} />
}
const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 12px', background: 'var(--bg3)',
  border: '1px solid var(--border)', borderRadius: '8px',
  color: 'var(--text)', fontSize: '14px', outline: 'none',
}
const selectStyle: React.CSSProperties = {
  width: '100%', padding: '10px 12px', background: 'var(--bg3)',
  border: '1px solid var(--border)', borderRadius: '8px',
  color: 'var(--text)', fontSize: '14px', outline: 'none',
}

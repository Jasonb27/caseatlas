'use client'
import { useState } from 'react'
import { Matter } from '@/lib/types'
import { useStore } from '@/lib/store'
import { formatCurrency } from '@/lib/valuation'

interface Props {
  matter: Matter
  onClose: () => void
}

const ECONOMIC_LABELS = ['Medical Bills', 'Future Medical', 'Lost Wages', 'Future Lost Wages', 'Property Damage', 'Out-of-Pocket Expenses']

export function DemandLetterModal({ matter, onClose }: Props) {
  const damages = useStore(s => s.damages[matter.id] ?? {})
  const canvasNodes = useStore(s => s.canvasNodes[matter.id] ?? [])
  const user = useStore(s => s.user)
  const [demandAmount, setDemandAmount] = useState('')

  const economicTotal = ECONOMIC_LABELS.reduce((sum, l) => {
    const v = parseFloat((damages[l] ?? '').replace(/[^0-9.]/g, ''))
    return sum + (isNaN(v) ? 0 : v)
  }, 0)

  const nonEconomicCards = canvasNodes
    .map(n => (n.data as { card?: { label?: string; value?: string } }).card)
    .filter(c => c && !ECONOMIC_LABELS.includes(c.label ?? '') && c.value)

  function generate() {
    const amount = parseFloat(demandAmount.replace(/[^0-9.]/g, ''))
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    const firmName = user?.firm ?? 'Plaintiff\'s Counsel'
    const attorneyName = user?.name ?? 'Attorney'

    const economicRows = ECONOMIC_LABELS
      .filter(l => damages[l])
      .map(l => {
        const v = parseFloat((damages[l] ?? '').replace(/[^0-9.]/g, ''))
        return `<tr><td style="padding:6px 12px;border-bottom:1px solid #eee">${l}</td><td style="padding:6px 12px;border-bottom:1px solid #eee;text-align:right">${formatCurrency(isNaN(v) ? 0 : v)}</td></tr>`
      }).join('')

    const nonEconRows = nonEconomicCards.map(c => {
      const v = parseFloat((c!.value ?? '').replace(/[^0-9.]/g, ''))
      return `<tr><td style="padding:6px 12px;border-bottom:1px solid #eee">${c!.label}</td><td style="padding:6px 12px;border-bottom:1px solid #eee;text-align:right">${formatCurrency(isNaN(v) ? 0 : v)}</td></tr>`
    }).join('')

    const html = `<!DOCTYPE html><html><head><title>Demand Letter — ${matter.title ?? matter.name}</title>
<style>body{font-family:Georgia,serif;max-width:750px;margin:40px auto;color:#111;line-height:1.7;font-size:15px}
h1{font-size:20px}table{width:100%;border-collapse:collapse;margin:16px 0}
th{background:#f5f5f5;padding:8px 12px;text-align:left;font-size:13px}
.demand{font-size:22px;font-weight:bold;color:#333;margin:20px 0}
@media print{button{display:none}}</style></head>
<body>
<div style="text-align:right;color:#666;font-size:13px">${today}</div>
<h1>SETTLEMENT DEMAND LETTER</h1>
<p><strong>Re:</strong> ${matter.title ?? matter.name}<br>
<strong>Matter:</strong> ${matter.caseNumber ?? 'N/A'}<br>
<strong>Venue:</strong> ${matter.venue ?? 'N/A'}</p>
<p>Dear Claims Representative:</p>
<p>This letter constitutes the formal demand of my client, the plaintiff, for full and fair compensation arising from the above-referenced matter. As outlined below, the damages sustained are substantial, and we respectfully demand settlement in the amount of:</p>
<div class="demand">${amount ? formatCurrency(amount) : '[DEMAND AMOUNT]'}</div>
<h2 style="font-size:16px;margin-top:28px">SUMMARY OF DAMAGES</h2>
${economicRows || nonEconRows ? `<table><thead><tr><th>Category</th><th style="text-align:right">Amount</th></tr></thead><tbody>
${economicRows}${nonEconRows}
<tr style="font-weight:bold"><td style="padding:8px 12px">Total Special Damages</td><td style="padding:8px 12px;text-align:right">${formatCurrency(economicTotal)}</td></tr>
</tbody></table>` : '<p><em>See attached medical records and billing statements.</em></p>'}
<p>In addition to the economic losses above, our client has endured significant pain and suffering, emotional distress, and loss of enjoyment of life as a result of this incident.</p>
<p>We trust that your company will give this demand serious consideration. Please respond within <strong>30 days</strong> of the date of this letter.</p>
<p>Sincerely,<br><br>${attorneyName}<br>${firmName}</p>
<button onclick="window.print()" style="margin-top:20px;padding:10px 20px;background:#333;color:#fff;border:none;cursor:pointer;font-size:14px">Print / Save PDF</button>
</body></html>`

    const w = window.open('', '_blank', 'width=850,height=900')
    if (w) { w.document.write(html); w.document.close() }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: 28, width: 460, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Generate Demand Letter</h2>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>
          A pre-filled demand letter will open in a new window. You can print or save it as a PDF.
        </p>
        <div>
          <label style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Demand Amount (optional)</label>
          <input
            type="text" placeholder="e.g. $250,000"
            value={demandAmount} onChange={e => setDemandAmount(e.target.value)}
            style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: '9px 12px', color: 'var(--text)', fontSize: 14, boxSizing: 'border-box' }}
          />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={generate} style={{ flex: 1, background: 'var(--gold)', color: '#000', border: 'none', borderRadius: 8, padding: '10px 0', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>Generate Letter</button>
          <button onClick={onClose} style={{ background: 'var(--bg3)', color: 'var(--muted)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 18px', cursor: 'pointer', fontSize: 14 }}>Cancel</button>
        </div>
      </div>
    </div>
  )
}

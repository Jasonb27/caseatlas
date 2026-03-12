'use client'
import { ValuationResult } from '@/lib/types'
import { formatCurrency } from '@/lib/valuation'

interface Props {
  valuation: ValuationResult
  biLimits: number
  cardCount: number
  cardTypes: string[]
}

export function ValuationSidebar({ valuation, biLimits, cardCount, cardTypes }: Props) {
  const { settlementLow, settlementHigh, verdictLow, verdictHigh, mediationZone,
    liabilityScore, damagesScore, venueScore, riskScore,
    policyPressure, drivers, suppressors, venueLabel } = valuation

  const pressureColors = { low: '#6b7594', medium: '#f59e0b', high: '#e05252', critical: '#e05252' }
  const pressureColor = pressureColors[policyPressure]

  return (
    <div style={{
      width: '260px', flexShrink: 0,
      background: 'var(--bg3)', borderLeft: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', height: '100%',
      overflowY: 'auto',
    }}>
      {/* Header */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', color: 'var(--muted)', textTransform: 'uppercase' }}>
          Live Valuation
        </div>
        <div style={{ fontSize: '11px', color: 'var(--muted2)', marginTop: '2px' }}>
          {cardCount} {cardCount === 1 ? 'element' : 'elements'} on board
        </div>
      </div>

      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Settlement range */}
        <div>
          <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px' }}>Settlement Range</div>
          <div style={{ fontSize: '22px', fontWeight: 900, color: 'var(--gold)', lineHeight: 1 }}>
            {formatCurrency(settlementLow)} – {formatCurrency(settlementHigh)}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '4px' }}>
            Mediation zone: {formatCurrency(mediationZone[0])} – {formatCurrency(mediationZone[1])}
          </div>
          {venueLabel && (
            <div style={{ fontSize: '10px', color: 'var(--muted2)', marginTop: '6px', lineHeight: 1.4 }}>
              {venueLabel}
            </div>
          )}
        </div>

        {/* Verdict potential */}
        <div>
          <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px' }}>Verdict Potential</div>
          <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--blue)', lineHeight: 1 }}>
            {formatCurrency(verdictLow)} – {formatCurrency(verdictHigh)}
          </div>
        </div>

        {/* Policy pressure */}
        {biLimits > 0 && (
          <div style={{
            background: pressureColor + '15', border: `1px solid ${pressureColor}44`,
            borderRadius: '8px', padding: '10px 12px',
          }}>
            <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '2px' }}>Policy Pressure</div>
            <div style={{ fontSize: '15px', fontWeight: 800, color: pressureColor, textTransform: 'capitalize' }}>
              {policyPressure}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>
              vs. {formatCurrency(biLimits)} limits
            </div>
          </div>
        )}

        {/* Score grid */}
        <div>
          <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.5px', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '10px' }}>
            Case Scores
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <ScoreCell label="Liability" value={liabilityScore} color={scoreColor(liabilityScore)} />
            <ScoreCell label="Damages" value={damagesScore} color={scoreColor(damagesScore)} />
            <ScoreCell label="Venue" value={venueScore} color={scoreColor(venueScore)} />
            <ScoreCell label="Risk" value={riskScore} color={scoreColor(riskScore)} />
          </div>
        </div>

        {/* Drivers */}
        {drivers.length > 0 && (
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.5px', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
              Value Drivers
            </div>
            {drivers.map(d => (
              <div key={d} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px', fontSize: '12px', color: 'var(--green)' }}>
                <span>↑</span>{d}
              </div>
            ))}
          </div>
        )}

        {/* Suppressors */}
        {suppressors.length > 0 && (
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.5px', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
              Risk Factors
            </div>
            {suppressors.map(s => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px', fontSize: '12px', color: 'var(--red)' }}>
                <span>↓</span>{s}
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {cardCount === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--muted2)', fontSize: '12px', padding: '20px 0', lineHeight: 1.6 }}>
            Drag cards onto the canvas to start building your case value.
          </div>
        )}

        {/* Gap Spotter */}
        {(() => {
          const HIGH_VALUE = ['Pain & Suffering', 'Future Medical', 'Permanent Impairment', 'Lost Wages', 'Loss of Consortium']
          const missing = HIGH_VALUE.filter(t => !cardTypes.includes(t))
          if (missing.length === 0) return null
          return (
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.5px', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                Gap Spotter
              </div>
              <div style={{ fontSize: '11px', color: 'var(--muted2)', marginBottom: 6 }}>Consider adding:</div>
              {missing.map(t => (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, fontSize: 12, color: 'var(--gold)' }}>
                  <span>+</span>{t}
                </div>
              ))}
            </div>
          )
        })()}
      </div>
    </div>
  )
}

function ScoreCell({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{
      background: 'var(--bg2)', border: '1px solid var(--border)',
      borderRadius: '8px', padding: '10px', textAlign: 'center',
    }}>
      <div style={{ fontSize: '24px', fontWeight: 900, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '3px' }}>{label}</div>
    </div>
  )
}

function scoreColor(score: number): string {
  if (score >= 75) return 'var(--green)'
  if (score >= 50) return 'var(--gold)'
  return 'var(--red)'
}

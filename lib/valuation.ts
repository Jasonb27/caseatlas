import { CanvasCard, ValuationResult } from './types'
import { CARD_LIBRARY } from './card-library'
import { parseVenueMultiplier } from './venue-factors'

export function computeValuation(cards: CanvasCard[], biLimits = 0, economicDamages = 0, venue = ''): ValuationResult {
  const venueData = parseVenueMultiplier(venue)
  let liabilityScore = 40 // base
  let damagesScore = 30 // base
  let venueScore = 60  // base
  let riskScore = 70   // base (higher = less risk)
  let multiplier = 1.0
  let specialsTotal = economicDamages  // seed from Damages Builder
  let hasSpecials = economicDamages > 0
  let hasSurgery = false
  let hasPermanency = false

  const drivers: string[] = []
  const suppressors: string[] = []

  for (const card of cards) {
    const def = CARD_LIBRARY.find(d => d.type === card.type)
    if (!def) continue

    const impact = def.valuationImpact

    if (impact.liability && impact.liability > 0) {
      liabilityScore = Math.min(100, liabilityScore + impact.liability)
      if (impact.liability >= 15) drivers.push(def.label)
    }
    if (impact.liability && impact.liability < 0) {
      liabilityScore = Math.max(0, liabilityScore + impact.liability)
      suppressors.push(def.label)
    }
    if (impact.damages && impact.damages > 0) {
      damagesScore = Math.min(100, damagesScore + impact.damages)
      if (impact.damages >= 15) drivers.push(def.label)
    }
    if (impact.damages && impact.damages < 0) {
      damagesScore = Math.max(0, damagesScore + impact.damages)
      suppressors.push(def.label)
    }
    if (impact.risk && impact.risk < 0) {
      riskScore = Math.max(0, riskScore + impact.risk)
      suppressors.push(def.label)
    }
    if (impact.multiplier) {
      multiplier *= impact.multiplier
    }

    // special tracking
    if (card.type === 'medical-bills' && card.value) {
      const v = parseFloat(card.value.replace(/[^0-9.]/g, ''))
      if (!isNaN(v)) { specialsTotal += v; hasSpecials = true }
    }
    if (['surgery-acdf','surgery-lumbar','surgery-knee','surgery-shoulder'].includes(card.type)) hasSurgery = true
    if (card.type === 'permanency') hasPermanency = true
    if (card.type === 'venue-favorable') venueScore = Math.min(100, venueScore + 20)
    if (card.type === 'sympathetic-plaintiff') drivers.push('Sympathetic plaintiff')
    if (card.type === 'bad-faith') drivers.push('Bad faith exposure')
    if (card.type === 'punitive-exposure') { drivers.push('Punitive exposure'); multiplier *= 1.3 }
  }

  // Compute base from specials multiplier
  const specialsBase = hasSpecials ? specialsTotal : 50000
  const liabilityFactor = liabilityScore / 100
  const damagesFactor = damagesScore / 100
  const riskFactor = riskScore / 100

  // Rough pain & suffering: 3-8x specials based on severity
  const psMultiplier = hasSurgery ? (hasPermanency ? 7 : 5) : 3
  const baseDamages = specialsBase * psMultiplier

  const vm = venueData.multiplier
  let settlementLow = Math.round(baseDamages * liabilityFactor * damagesFactor * riskFactor * multiplier * 0.6 * vm)
  let settlementHigh = Math.round(baseDamages * liabilityFactor * damagesFactor * riskFactor * multiplier * 1.1 * vm)
  let verdictLow = Math.round(settlementLow * 1.3)
  let verdictHigh = Math.round(settlementHigh * 1.6)

  // Cap by policy limits if set
  if (biLimits > 0 && settlementHigh > biLimits * 1.5) {
    // Excess exposure — can go over limits
  }

  // Ensure reasonable minimums
  settlementLow = Math.max(settlementLow, 15000)
  settlementHigh = Math.max(settlementHigh, settlementLow * 1.5)
  verdictLow = Math.max(verdictLow, settlementHigh)
  verdictHigh = Math.max(verdictHigh, verdictLow * 1.3)

  // Policy pressure
  let policyPressure: ValuationResult['policyPressure'] = 'low'
  if (biLimits > 0) {
    const ratio = settlementHigh / biLimits
    if (ratio > 1.5) policyPressure = 'critical'
    else if (ratio > 1.0) policyPressure = 'high'
    else if (ratio > 0.7) policyPressure = 'medium'
  }

  return {
    settlementLow,
    settlementHigh,
    verdictLow,
    verdictHigh,
    mediationZone: [Math.round(settlementHigh * 0.85), Math.round(verdictLow * 0.9)],
    liabilityScore: Math.round(liabilityScore),
    damagesScore: Math.round(damagesScore),
    venueScore: Math.round(venueScore),
    riskScore: Math.round(riskScore),
    policyPressure,
    drivers: [...new Set(drivers)].slice(0, 5),
    suppressors: [...new Set(suppressors)].slice(0, 4),
    venueLabel: venueData.label,
  }
}

export function formatCurrency(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `$${Math.round(n / 1000)}k`
  return `$${n.toLocaleString()}`
}

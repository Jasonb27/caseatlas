export type CaseStatus = 'intake' | 'pre-suit' | 'demand' | 'litigation' | 'mediation' | 'trial' | 'settled'
export type CaseType = 'auto' | 'premises' | 'med-mal' | 'product' | 'wrongful-death' | 'other'
export type CardCategory = 'liability' | 'medical' | 'insurance' | 'damages' | 'defense' | 'evidence' | 'timeline' | 'strategy'

export interface Matter {
  id: string
  name: string
  client: string
  defendant: string
  caseType: CaseType
  status: CaseStatus
  venue: string
  statute: string // deadline date
  biLimits: number
  estimatedValue: [number, number]
  confidenceScore: number
  createdAt: string
  updatedAt: string
  // Optional extended fields
  title?: string        // display title / case name alias
  caseNumber?: string
  solDate?: string      // ISO date for SOL (alternative to statute)
  description?: string
}

export interface CanvasCard {
  id: string
  type: string
  category: CardCategory
  label: string
  value?: string
  notes?: string
  severity?: number // 0-100
  position: { x: number; y: number }
  data?: Record<string, unknown>
}

export interface CanvasConnection {
  id: string
  source: string
  target: string
}

export interface TimelineEvent {
  id: string
  date: string
  label: string
  detail?: string
  category: 'incident' | 'medical' | 'legal' | 'evidence' | 'other'
}

export interface ValuationResult {
  settlementLow: number
  settlementHigh: number
  verdictLow: number
  verdictHigh: number
  mediationZone: [number, number]
  liabilityScore: number
  damagesScore: number
  venueScore: number
  riskScore: number
  policyPressure: 'low' | 'medium' | 'high' | 'critical'
  drivers: string[]
  suppressors: string[]
  venueLabel: string
}

export interface NegotiationEntry {
  id: string
  date: string        // ISO date
  party: 'plaintiff' | 'defendant'
  amount: number
  note: string
}

export interface CardDefinition {
  type: string
  category: CardCategory
  label: string
  description: string
  valuationImpact: {
    liability?: number
    damages?: number
    risk?: number
    multiplier?: number
  }
  prompts?: string[] // things to think about when this card is placed
}

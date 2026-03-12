import { CardDefinition } from './types'

export const CARD_LIBRARY: CardDefinition[] = [
  // ── LIABILITY ──
  { type: 'rear-end', category: 'liability', label: 'Rear-End Collision', description: 'Defendant struck plaintiff from behind', valuationImpact: { liability: 25 }, prompts: ['Police report obtained?', 'Skid marks documented?', 'Dash cam footage?'] },
  { type: 'premises-defect', category: 'liability', label: 'Premises Defect', description: 'Unsafe condition on defendant property', valuationImpact: { liability: 18 }, prompts: ['Notice documented?', 'Prior incidents?', 'Code violations?'] },
  { type: 'distracted-driver', category: 'liability', label: 'Distracted Driver', description: 'Phone use, inattention, or distraction', valuationImpact: { liability: 20, damages: 5 }, prompts: ['Phone records subpoenaed?', 'Witnesses?'] },
  { type: 'admitted-fault', category: 'liability', label: 'Admitted Fault', description: 'Defendant admitted liability at scene or after', valuationImpact: { liability: 30 }, prompts: ['Written or verbal?', 'Recorded?', 'Witnesses to admission?'] },
  { type: 'witness-confirms', category: 'liability', label: 'Witness Confirms Impact', description: 'Independent witness supports plaintiff version', valuationImpact: { liability: 15 } },
  { type: 'code-violation', category: 'liability', label: 'Code / Regulation Violation', description: 'Defendant violated applicable code or safety reg', valuationImpact: { liability: 22 }, prompts: ['Which code?', 'Citation issued?', 'Expert needed?'] },
  { type: 'no-warning', category: 'liability', label: 'No Warning Signs', description: 'Defendant failed to warn of known hazard', valuationImpact: { liability: 16 } },
  { type: 'spoliation', category: 'liability', label: 'Spoliation Issue', description: 'Evidence was destroyed or not preserved', valuationImpact: { liability: 18, damages: 8 }, prompts: ['Preservation letter sent?', 'When was evidence lost?'] },
  { type: 'unsafe-speed', category: 'liability', label: 'Unsafe Speed', description: 'Defendant traveling at unsafe speed for conditions', valuationImpact: { liability: 14 } },
  { type: 'red-light', category: 'liability', label: 'Red Light / Stop Sign', description: 'Traffic control device violation', valuationImpact: { liability: 22 } },
  { type: 'dram-shop', category: 'liability', label: 'Dram Shop / DUI', description: 'Impaired driver or third-party liability', valuationImpact: { liability: 28, damages: 15 }, prompts: ['BAC documented?', 'Bar or social host liability?', 'Punitive exposure?'] },

  // ── MEDICAL ──
  { type: 'er-visit', category: 'medical', label: 'Emergency Room Visit', description: 'Plaintiff treated at ER following incident', valuationImpact: { damages: 8 }, prompts: ['Chief complaint consistent?', 'Mechanism documented?'] },
  { type: 'mri-positive', category: 'medical', label: 'MRI — Positive Findings', description: 'Imaging confirms structural injury', valuationImpact: { damages: 18 }, prompts: ['Radiologist report obtained?', 'Pre-existing findings noted?'] },
  { type: 'ct-positive', category: 'medical', label: 'CT Scan — Positive', description: 'CT confirms fracture, bleed, or injury', valuationImpact: { damages: 16 } },
  { type: 'surgery-acdf', category: 'medical', label: 'Cervical Fusion (ACDF)', description: 'Anterior cervical discectomy and fusion', valuationImpact: { damages: 35, multiplier: 1.4 }, prompts: ['Adjacent segment risk?', 'Future hardware issues?', 'Life care plan needed?'] },
  { type: 'surgery-lumbar', category: 'medical', label: 'Lumbar Surgery', description: 'Lumbar fusion, discectomy, or laminectomy', valuationImpact: { damages: 30, multiplier: 1.3 } },
  { type: 'surgery-knee', category: 'medical', label: 'Knee Surgery', description: 'ACL, meniscus, or total knee replacement', valuationImpact: { damages: 22 } },
  { type: 'surgery-shoulder', category: 'medical', label: 'Shoulder Surgery', description: 'Rotator cuff repair or labrum surgery', valuationImpact: { damages: 20 } },
  { type: 'injection-series', category: 'medical', label: 'Injection Series', description: 'Epidural steroid injections or nerve blocks', valuationImpact: { damages: 12 } },
  { type: 'permanency', category: 'medical', label: 'Permanency Finding', description: 'Doctor documents permanent impairment', valuationImpact: { damages: 25, multiplier: 1.2 }, prompts: ['Percentage documented?', 'FCE completed?', 'Consistent with injury?'] },
  { type: 'tbi', category: 'medical', label: 'Traumatic Brain Injury', description: 'Concussion or TBI diagnosis', valuationImpact: { damages: 30, multiplier: 1.3 }, prompts: ['Neuropsych testing?', 'Imaging positive?', 'Work impact?'] },
  { type: 'disfigurement', category: 'medical', label: 'Disfigurement / Scarring', description: 'Visible permanent scarring or disfigurement', valuationImpact: { damages: 20 } },
  { type: 'future-surgery', category: 'medical', label: 'Future Surgery Recommended', description: 'Treating physician recommends future procedure', valuationImpact: { damages: 22, multiplier: 1.15 }, prompts: ['Life care plan needed?', 'Cost estimate obtained?'] },
  { type: 'chronic-pain', category: 'medical', label: 'Chronic Pain Diagnosis', description: 'Documented ongoing pain condition', valuationImpact: { damages: 18 } },
  { type: 'body-cervical', category: 'medical', label: 'Injury: Cervical Spine', description: 'Neck injury — disc, nerve, or fracture', valuationImpact: { damages: 15 } },
  { type: 'body-lumbar', category: 'medical', label: 'Injury: Lumbar Spine', description: 'Lower back injury', valuationImpact: { damages: 14 } },
  { type: 'body-shoulder', category: 'medical', label: 'Injury: Shoulder', description: 'Shoulder injury', valuationImpact: { damages: 12 } },
  { type: 'body-knee', category: 'medical', label: 'Injury: Knee', description: 'Knee injury', valuationImpact: { damages: 12 } },

  // ── DAMAGES / ECONOMIC ──
  { type: 'medical-bills', category: 'damages', label: 'Medical Bills (Specials)', description: 'Past medical expenses incurred', valuationImpact: { damages: 10 }, prompts: ['All bills obtained?', 'Liens identified?', 'Reduced amounts vs billed?'] },
  { type: 'future-medicals', category: 'damages', label: 'Future Medical Costs', description: 'Projected future treatment costs', valuationImpact: { damages: 20 }, prompts: ['Life care plan?', 'Expert needed?'] },
  { type: 'lost-wages', category: 'damages', label: 'Lost Wages', description: 'Past income lost due to injury', valuationImpact: { damages: 12 } },
  { type: 'loss-of-capacity', category: 'damages', label: 'Loss of Earning Capacity', description: 'Future diminished earning ability', valuationImpact: { damages: 18 }, prompts: ['Vocational expert needed?', 'Age and career trajectory?'] },
  { type: 'household-services', category: 'damages', label: 'Household Services', description: 'Cost of services plaintiff can no longer perform', valuationImpact: { damages: 8 } },
  { type: 'pain-suffering', category: 'damages', label: 'Pain & Suffering', description: 'Non-economic general damages', valuationImpact: { damages: 0 } },
  { type: 'loss-of-enjoyment', category: 'damages', label: 'Loss of Enjoyment of Life', description: 'Inability to engage in prior activities', valuationImpact: { damages: 10 }, prompts: ['Hobbies documented?', 'Witnesses to impact?'] },
  { type: 'mental-anguish', category: 'damages', label: 'Mental Anguish / PTSD', description: 'Psychological injury or anxiety', valuationImpact: { damages: 12 }, prompts: ['Mental health treatment?', 'Psych records available?'] },

  // ── INSURANCE ──
  { type: 'bi-limits', category: 'insurance', label: 'BI Policy Limits', description: "Defendant's bodily injury liability coverage", valuationImpact: {} },
  { type: 'um-uim', category: 'insurance', label: 'UM / UIM Coverage', description: "Plaintiff's underinsured motorist coverage", valuationImpact: {} },
  { type: 'umbrella', category: 'insurance', label: 'Umbrella Policy', description: 'Excess umbrella coverage available', valuationImpact: { damages: 5 }, prompts: ['Umbrella confirmed?', 'Same carrier?', 'Separate tender needed?'] },
  { type: 'excess-carrier', category: 'insurance', label: 'Excess Carrier', description: 'Separate excess layer above primary', valuationImpact: { damages: 5 } },
  { type: 'bad-faith', category: 'insurance', label: 'Bad Faith Exposure', description: 'Carrier exposure for bad faith refusal to settle', valuationImpact: { damages: 20, multiplier: 1.3 }, prompts: ['Tender demand sent?', 'Reservation of rights?', 'Settlement demand within limits?'] },
  { type: 'medpay', category: 'insurance', label: 'MedPay Coverage', description: 'Medical payments coverage available', valuationImpact: {} },
  { type: 'hospital-lien', category: 'insurance', label: 'Hospital / Medicare Lien', description: 'Lien on settlement proceeds', valuationImpact: { risk: -5 }, prompts: ['Lien amount verified?', 'Negotiation possible?'] },
  { type: 'premises-policy', category: 'insurance', label: 'Premises Liability Policy', description: 'Property owner liability coverage', valuationImpact: {} },

  // ── DEFENSE / RISK ──
  { type: 'treatment-gap', category: 'defense', label: 'Treatment Gap', description: 'Unexplained gap in treatment record', valuationImpact: { risk: -15 }, prompts: ['Can gap be explained?', 'Financial barrier?', 'Gap explanation letter?'] },
  { type: 'prior-injury', category: 'defense', label: 'Prior Injury / Complaints', description: 'Pre-existing condition in same area', valuationImpact: { risk: -12 }, prompts: ['Eggshell plaintiff argument?', 'Aggravation theory ready?'] },
  { type: 'low-property-damage', category: 'defense', label: 'Low Property Damage', description: 'Minimal vehicle damage photos', valuationImpact: { risk: -18 }, prompts: ['Biomechanical expert needed?', 'Hidden damage argument?', 'Speed documented?'] },
  { type: 'comparative-neg', category: 'defense', label: 'Comparative Negligence', description: 'Plaintiff shares some fault', valuationImpact: { liability: -15, risk: -10 }, prompts: ['Percentage estimate?', 'How to minimize?'] },
  { type: 'causation-dispute', category: 'defense', label: 'Causation Dispute', description: 'Defense challenges injury causation', valuationImpact: { risk: -14 }, prompts: ['Treating physician ready to testify?', 'Defense IME obtained?'] },
  { type: 'degenerative', category: 'defense', label: 'Degenerative Findings', description: 'Pre-existing degenerative changes on imaging', valuationImpact: { risk: -12 }, prompts: ['Exacerbation argument?', 'Before/after imaging?'] },
  { type: 'surveillance-risk', category: 'defense', label: 'Surveillance Risk', description: 'Defense may have surveillance footage', valuationImpact: { risk: -8 } },
  { type: 'defense-ime', category: 'defense', label: 'Defense IME Obtained', description: 'Defense independent medical exam done', valuationImpact: { risk: -10 }, prompts: ['IME report reviewed?', 'Impeachment prep needed?'] },

  // ── EVIDENCE / STRATEGY ──
  { type: 'trial-exhibit', category: 'evidence', label: 'Trial Exhibit', description: 'Demonstrative or documentary exhibit', valuationImpact: { damages: 3 } },
  { type: 'expert-witness', category: 'evidence', label: 'Expert Witness', description: 'Retained expert for liability or damages', valuationImpact: { liability: 10, damages: 10 } },
  { type: 'deposition-clip', category: 'evidence', label: 'Deposition Clip', description: 'Key deposition testimony identified', valuationImpact: { liability: 8 } },
  { type: 'video-evidence', category: 'evidence', label: 'Video Evidence', description: 'Dash cam, surveillance, or body cam footage', valuationImpact: { liability: 20 } },
  { type: 'police-report', category: 'evidence', label: 'Police / Incident Report', description: 'Official report supports liability', valuationImpact: { liability: 10 } },
  { type: 'punitive-exposure', category: 'strategy', label: 'Punitive Exposure', description: 'Facts support punitive damages claim', valuationImpact: { damages: 25, multiplier: 1.4 } },
  { type: 'policy-limit-demand', category: 'strategy', label: 'Policy Limit Demand', description: 'Formal tender demand at policy limits', valuationImpact: { damages: 10 } },
  { type: 'sympathetic-plaintiff', category: 'strategy', label: 'Sympathetic Plaintiff', description: 'Plaintiff presents well to jury', valuationImpact: { damages: 8 } },
  { type: 'venue-favorable', category: 'strategy', label: 'Favorable Venue', description: 'Plaintiff-friendly jurisdiction', valuationImpact: { liability: 8, damages: 8 } },

  // ── OTHER (one per category) ──
  { type: 'other-liability', category: 'liability', label: 'Other (Liability)', description: 'Custom liability factor', valuationImpact: { liability: 10 }, prompts: ['Describe the factor', 'How does it support liability?'] },
  { type: 'other-medical', category: 'medical', label: 'Other (Medical)', description: 'Custom medical item', valuationImpact: { damages: 8 }, prompts: ['Describe the injury or treatment'] },
  { type: 'other-damages', category: 'damages', label: 'Other (Damages)', description: 'Custom damage item', valuationImpact: { damages: 8 }, prompts: ['Describe the damage element'] },
  { type: 'other-insurance', category: 'insurance', label: 'Other (Insurance)', description: 'Custom coverage or lien', valuationImpact: {} },
  { type: 'other-defense', category: 'defense', label: 'Other (Defense / Risk)', description: 'Custom risk or defense factor', valuationImpact: { risk: -8 }, prompts: ['Describe the risk', 'How to address it?'] },
  { type: 'other-evidence', category: 'evidence', label: 'Other (Evidence)', description: 'Custom evidence item', valuationImpact: { liability: 5 } },
  { type: 'other-strategy', category: 'strategy', label: 'Other (Strategy)', description: 'Custom strategy note', valuationImpact: {} },
]

export const CATEGORIES: { id: CardDefinition['category']; label: string; color: string }[] = [
  { id: 'liability', label: 'Liability', color: '#e05252' },
  { id: 'medical', label: 'Medical', color: '#4f80ff' },
  { id: 'damages', label: 'Damages', color: '#3ecf8e' },
  { id: 'insurance', label: 'Insurance', color: '#c9a84c' },
  { id: 'defense', label: 'Defense / Risk', color: '#6b7594' },
  { id: 'evidence', label: 'Evidence', color: '#9b59b6' },
  { id: 'strategy', label: 'Strategy', color: '#f59e0b' },
]

export function getCategoryColor(category: CardDefinition['category']): string {
  return CATEGORIES.find(c => c.id === category)?.color ?? '#6b7594'
}

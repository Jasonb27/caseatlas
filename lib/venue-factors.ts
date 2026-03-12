export interface VenueEntry {
  base: number
  label: string
  counties?: Record<string, number>
}

export const VENUE_MULTIPLIERS: Record<string, VenueEntry> = {
  FL: {
    base: 1.10,
    label: 'Florida',
    counties: {
      'miami-dade': 1.55,
      'broward': 1.45,
      'palm beach': 1.35,
      'hillsborough': 1.15,
      'pinellas': 1.10,
      'orange': 1.05,
      'duval': 0.95,
      'leon': 0.90,
    },
  },
  CA: {
    base: 1.20,
    label: 'California',
    counties: {
      'los angeles': 1.55,
      'san francisco': 1.50,
      'alameda': 1.40,
      'santa clara': 1.30,
      'san mateo': 1.30,
      'orange': 1.10,
      'san diego': 1.10,
      'riverside': 0.95,
    },
  },
  NY: {
    base: 1.10,
    label: 'New York',
    counties: {
      'new york': 1.65,
      'bronx': 1.65,
      'kings': 1.55,
      'queens': 1.45,
      'richmond': 1.20,
      'nassau': 1.25,
      'suffolk': 1.20,
      'westchester': 1.20,
    },
  },
  IL: {
    base: 0.95,
    label: 'Illinois',
    counties: {
      'cook': 1.45,
      'st. clair': 1.20,
      'madison': 1.15,
    },
  },
  PA: {
    base: 0.90,
    label: 'Pennsylvania',
    counties: {
      'philadelphia': 1.45,
      'allegheny': 1.05,
    },
  },
  TX: {
    base: 0.85,
    label: 'Texas',
    counties: {
      'harris': 1.10,
      'travis': 1.00,
      'bexar': 0.95,
      'dallas': 0.95,
      'tarrant': 0.85,
    },
  },
  GA: {
    base: 0.95,
    label: 'Georgia',
    counties: {
      'fulton': 1.25,
      'dekalb': 1.15,
      'gwinnett': 1.00,
    },
  },
  NJ: {
    base: 1.10,
    label: 'New Jersey',
    counties: {
      'hudson': 1.25,
      'essex': 1.20,
      'middlesex': 1.10,
      'bergen': 1.05,
    },
  },
  LA: {
    base: 1.05,
    label: 'Louisiana',
    counties: {
      'orleans': 1.30,
      'jefferson': 1.10,
    },
  },
  MA: {
    base: 1.05,
    label: 'Massachusetts',
    counties: {
      'suffolk': 1.25,
      'middlesex': 1.10,
    },
  },
  WA: {
    base: 1.00,
    label: 'Washington',
    counties: {
      'king': 1.15,
      'pierce': 1.00,
    },
  },
  MD: {
    base: 1.00,
    label: 'Maryland',
    counties: {
      'baltimore city': 1.20,
      "prince george's": 1.10,
      'montgomery': 1.05,
    },
  },
  OH: {
    base: 0.88,
    label: 'Ohio',
    counties: {
      'cuyahoga': 1.05,
      'franklin': 0.95,
      'hamilton': 0.90,
    },
  },
  MI: {
    base: 0.88,
    label: 'Michigan',
    counties: {
      'wayne': 1.05,
      'oakland': 0.90,
      'macomb': 0.85,
    },
  },
  AZ: {
    base: 0.88,
    label: 'Arizona',
    counties: {
      'maricopa': 0.92,
      'pima': 0.90,
    },
  },
  MN: {
    base: 0.92,
    label: 'Minnesota',
    counties: {
      'hennepin': 1.05,
      'ramsey': 1.00,
    },
  },
  CO: {
    base: 0.95,
    label: 'Colorado',
    counties: {
      'denver': 1.10,
      'boulder': 1.00,
      'arapahoe': 0.95,
    },
  },
  NC: {
    base: 0.88,
    label: 'North Carolina',
    counties: {
      'mecklenburg': 0.95,
      'wake': 0.90,
      'durham': 0.92,
    },
  },
  VA: {
    base: 0.90,
    label: 'Virginia',
    counties: {
      'fairfax': 1.00,
      'arlington': 1.00,
      'richmond city': 0.92,
    },
  },
  IN: {
    base: 0.78,
    label: 'Indiana',
    counties: {
      'marion': 0.88,
    },
  },
  KY: {
    base: 0.78,
    label: 'Kentucky',
    counties: {
      'jefferson': 0.88,
      'fayette': 0.85,
    },
  },
  TN: {
    base: 0.82,
    label: 'Tennessee',
    counties: {
      'shelby': 0.92,
      'davidson': 0.88,
    },
  },
  MO: {
    base: 0.88,
    label: 'Missouri',
    counties: {
      'st. louis city': 1.10,
      'jackson': 0.95,
    },
  },
  SC: {
    base: 0.85,
    label: 'South Carolina',
    counties: {
      'richland': 0.90,
      'charleston': 0.90,
    },
  },
  AL: {
    base: 0.78,
    label: 'Alabama',
    counties: {
      'jefferson': 0.88,
      'mobile': 0.85,
    },
  },
  MS: {
    base: 0.82,
    label: 'Mississippi',
    counties: {
      'hinds': 0.95,
      'harrison': 0.85,
    },
  },
  NV: {
    base: 0.92,
    label: 'Nevada',
    counties: {
      'clark': 0.98,
      'washoe': 0.90,
    },
  },
  OR: {
    base: 0.98,
    label: 'Oregon',
    counties: {
      'multnomah': 1.10,
      'lane': 0.95,
    },
  },
  CT: {
    base: 1.00,
    label: 'Connecticut',
    counties: {
      'hartford': 1.05,
      'new haven': 1.05,
    },
  },
  WI: {
    base: 0.88,
    label: 'Wisconsin',
    counties: {
      'milwaukee': 1.00,
      'dane': 0.95,
    },
  },
  IA: { base: 0.82, label: 'Iowa' },
  KS: { base: 0.80, label: 'Kansas' },
  NE: { base: 0.80, label: 'Nebraska' },
  OK: { base: 0.80, label: 'Oklahoma' },
  AR: { base: 0.78, label: 'Arkansas' },
  UT: { base: 0.82, label: 'Utah' },
  ID: { base: 0.78, label: 'Idaho' },
  MT: { base: 0.82, label: 'Montana' },
  WY: { base: 0.78, label: 'Wyoming' },
  ND: { base: 0.80, label: 'North Dakota' },
  SD: { base: 0.80, label: 'South Dakota' },
  NM: { base: 0.85, label: 'New Mexico' },
  HI: { base: 1.00, label: 'Hawaii' },
  AK: { base: 0.88, label: 'Alaska' },
  NH: { base: 0.90, label: 'New Hampshire' },
  VT: { base: 0.88, label: 'Vermont' },
  ME: { base: 0.88, label: 'Maine' },
  RI: { base: 0.95, label: 'Rhode Island' },
  DE: { base: 0.92, label: 'Delaware' },
  WV: { base: 0.80, label: 'West Virginia' },
  DC: { base: 1.20, label: 'District of Columbia' },
}

function formatMultiplier(m: number): string {
  return m.toFixed(2) + '×'
}

function venueLabel(stateName: string, countyDisplay: string | null, multiplier: number, isCounty: boolean): string {
  const mult = formatMultiplier(multiplier)
  if (isCounty && countyDisplay) {
    if (multiplier >= 1.40) return `${countyDisplay} — High plaintiff verdicts (${mult})`
    if (multiplier >= 1.15) return `${countyDisplay} — Plaintiff-favorable venue (${mult})`
    if (multiplier >= 1.00) return `${countyDisplay} — Moderate plaintiff venue (${mult})`
    if (multiplier >= 0.88) return `${countyDisplay} — Moderate defense venue (${mult})`
    return `${countyDisplay} — Defense-favorable tort environment (${mult})`
  }
  if (multiplier >= 1.20) return `${stateName} — Strong plaintiff tort environment (${mult})`
  if (multiplier >= 1.05) return `${stateName} — Plaintiff-leaning tort environment (${mult})`
  if (multiplier >= 0.95) return `${stateName} — Neutral tort environment (${mult})`
  if (multiplier >= 0.85) return `${stateName} — Moderate defense-favorable environment (${mult})`
  return `${stateName} — Defense-favorable tort environment (${mult})`
}

export function parseVenueMultiplier(venue: string): { multiplier: number; label: string } {
  if (!venue || !venue.trim()) {
    return { multiplier: 1.0, label: 'No venue specified (1.00×)' }
  }

  // Extract state abbreviation — look for 2-letter uppercase code at end or after comma
  const stateMatch = venue.match(/\b([A-Z]{2})\s*$/)
  const stateAbbr = stateMatch ? stateMatch[1] : null

  const entry = stateAbbr ? VENUE_MULTIPLIERS[stateAbbr] : null

  if (!entry) {
    return { multiplier: 1.0, label: `${venue} — Venue not in database (1.00×)` }
  }

  // Extract county from the part before the comma
  const beforeComma = venue.includes(',') ? venue.split(',')[0].trim() : ''
  // Strip " county" / " parish" / " borough" suffix
  const countyRaw = beforeComma
    .replace(/\s+(county|parish|borough)\s*$/i, '')
    .toLowerCase()
    .trim()

  // Look up county override
  if (countyRaw && entry.counties) {
    const countyMultiplier = entry.counties[countyRaw]
    if (countyMultiplier !== undefined) {
      // Format display name: title-case the county, append County/Parish/Borough if applicable
      const suffixMatch = beforeComma.match(/\s+(county|parish|borough)\s*$/i)
      const suffix = suffixMatch ? ' ' + suffixMatch[1].charAt(0).toUpperCase() + suffixMatch[1].slice(1).toLowerCase() : ' County'
      const countyDisplay = countyRaw.replace(/\b\w/g, c => c.toUpperCase()) + suffix + ', ' + stateAbbr
      return {
        multiplier: countyMultiplier,
        label: venueLabel(entry.label, countyDisplay, countyMultiplier, true),
      }
    }
  }

  // Fall back to state base
  return {
    multiplier: entry.base,
    label: venueLabel(entry.label, null, entry.base, false),
  }
}

'use client'
import { useState } from 'react'

interface Props {
  value: string
  onChange: (raw: string) => void
  placeholder?: string
  style?: React.CSSProperties
}

function parseDollar(raw: string): number {
  const n = parseFloat(raw.replace(/[$,\s]/g, ''))
  return isNaN(n) ? 0 : n
}

function formatDollar(n: number): string {
  return '$' + n.toLocaleString('en-US')
}

export function DollarInput({ value, onChange, placeholder = '$0', style }: Props) {
  const [focused, setFocused] = useState(false)
  const num = parseDollar(value)
  const displayValue = focused ? value : (num > 0 ? formatDollar(num) : '')

  return (
    <input
      value={displayValue}
      placeholder={placeholder}
      onFocus={() => {
        setFocused(true)
        if (num > 0) onChange(num.toString())
      }}
      onChange={e => onChange(e.target.value)}
      onBlur={() => {
        setFocused(false)
        if (num > 0) onChange(num.toString())
      }}
      style={style}
    />
  )
}

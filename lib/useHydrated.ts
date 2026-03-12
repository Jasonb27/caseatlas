import { useEffect, useState } from 'react'
import { useStore } from './store'

export function useHydrated() {
  // useStore._hydrated flips to true after localStorage is loaded
  const storeHydrated = useStore(s => s._hydrated)
  // Also guard against SSR where window doesn't exist yet
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  return mounted && storeHydrated
}

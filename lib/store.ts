import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Matter, TimelineEvent, NegotiationEntry } from './types'
import { MOCK_MATTERS } from './mock-data'
import type { Node, Edge } from '@xyflow/react'

interface AppStore {
  _hydrated: boolean
  _setHydrated: () => void

  // Theme
  theme: 'dark' | 'light'
  toggleTheme: () => void

  // Auth (mock)
  user: { name: string; email: string; firm: string } | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void

  // Matters
  matters: Matter[]
  addMatter: (m: Omit<Matter, 'id' | 'createdAt' | 'updatedAt' | 'estimatedValue' | 'confidenceScore'>) => Matter
  updateMatter: (id: string, updates: Partial<Matter>) => void

  // Canvas state (per matter) — React Flow nodes + edges, serialized
  canvasNodes: Record<string, Node[]>
  canvasEdges: Record<string, Edge[]>
  setCanvasNodes: (matterId: string, nodes: Node[]) => void
  setCanvasEdges: (matterId: string, edges: Edge[]) => void
  updateCanvasCardValue: (matterId: string, cardId: string, value: string) => void

  // Damages values (per matter, keyed by category label)
  damages: Record<string, Record<string, string>>
  setDamageValue: (matterId: string, label: string, value: string) => void

  // Timeline (per matter)
  timelines: Record<string, TimelineEvent[]>
  addTimelineEvent: (matterId: string, event: TimelineEvent) => void
  removeTimelineEvent: (matterId: string, eventId: string) => void
  updateTimelineEvent: (matterId: string, eventId: string, updates: Partial<TimelineEvent>) => void

  // Negotiations (per matter)
  negotiations: Record<string, NegotiationEntry[]>
  addNegotiationEntry: (matterId: string, entry: NegotiationEntry) => void
  removeNegotiationEntry: (matterId: string, entryId: string) => void
}

export const useStore = create<AppStore>()(
  persist(
    (set) => ({
      _hydrated: false,
      _setHydrated: () => set({ _hydrated: true }),

      theme: 'dark',
      toggleTheme: () => set(s => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

      user: null,

      login: async (email, _password) => {
        await new Promise(r => setTimeout(r, 600))
        if (!email.includes('@')) return false
        set({
          user: {
            name: 'Jason Barrett',
            email,
            firm: 'Barrett Trial Law',
          }
        })
        return true
      },

      logout: () => set({ user: null }),

      matters: MOCK_MATTERS,

      addMatter: (m) => {
        const matter: Matter = {
          ...m,
          id: crypto.randomUUID(),
          estimatedValue: [0, 0],
          confidenceScore: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        set(s => ({ matters: [matter, ...s.matters] }))
        return matter
      },

      updateMatter: (id, updates) => set(s => ({
        matters: s.matters.map(m => m.id === id ? { ...m, ...updates, updatedAt: new Date().toISOString() } : m)
      })),

      canvasNodes: {},
      canvasEdges: {},

      damages: {},
      setDamageValue: (matterId, label, value) => set(s => ({
        damages: {
          ...s.damages,
          [matterId]: { ...(s.damages[matterId] ?? {}), [label]: value }
        }
      })),

      setCanvasNodes: (matterId, nodes) => set(s => ({
        canvasNodes: { ...s.canvasNodes, [matterId]: nodes }
      })),

      setCanvasEdges: (matterId, edges) => set(s => ({
        canvasEdges: { ...s.canvasEdges, [matterId]: edges }
      })),

      updateCanvasCardValue: (matterId, cardId, value) => set(s => ({
        canvasNodes: {
          ...s.canvasNodes,
          [matterId]: (s.canvasNodes[matterId] ?? []).map(n =>
            n.id === cardId
              ? { ...n, data: { ...(n.data as Record<string, unknown>), card: { ...(n.data as { card: Record<string, unknown> }).card, value } } }
              : n
          ),
        }
      })),

      timelines: {},

      addTimelineEvent: (matterId, event) => set(s => {
        const events = [...(s.timelines[matterId] ?? []), event]
        events.sort((a, b) => a.date.localeCompare(b.date))
        return { timelines: { ...s.timelines, [matterId]: events } }
      }),

      removeTimelineEvent: (matterId, eventId) => set(s => ({
        timelines: {
          ...s.timelines,
          [matterId]: (s.timelines[matterId] ?? []).filter(e => e.id !== eventId)
        }
      })),

      updateTimelineEvent: (matterId, eventId, updates) => set(s => {
        const events = (s.timelines[matterId] ?? []).map(e => e.id === eventId ? { ...e, ...updates } : e)
        events.sort((a, b) => a.date.localeCompare(b.date))
        return { timelines: { ...s.timelines, [matterId]: events } }
      }),

      negotiations: {},

      addNegotiationEntry: (matterId, entry) => set(s => ({
        negotiations: {
          ...s.negotiations,
          [matterId]: [entry, ...(s.negotiations[matterId] ?? [])],
        }
      })),

      removeNegotiationEntry: (matterId, entryId) => set(s => ({
        negotiations: {
          ...s.negotiations,
          [matterId]: (s.negotiations[matterId] ?? []).filter(e => e.id !== entryId),
        }
      })),
    }),
    {
      name: 'caseatlas-store',
      partialize: (state) => ({
        theme: state.theme,
        user: state.user,
        matters: state.matters,
        canvasNodes: state.canvasNodes,
        canvasEdges: state.canvasEdges,
        timelines: state.timelines,
        damages: state.damages,
        negotiations: state.negotiations,
      }),
      onRehydrateStorage: () => (state) => {
        state?._setHydrated()
      },
    }
  )
)

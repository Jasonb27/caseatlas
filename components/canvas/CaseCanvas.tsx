'use client'
import { useCallback, useRef, useState, useMemo, useEffect } from 'react'
import {
  ReactFlow, Background, Controls, MiniMap, BackgroundVariant,
  addEdge, useNodesState, useEdgesState, applyNodeChanges, applyEdgeChanges,
  type Node, type Edge, type Connection, type NodeChange, type EdgeChange,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { CardLibrary } from './CardLibrary'
import { ValuationSidebar } from './ValuationSidebar'
import { CaseNode, type CaseNodeData } from './CaseNode'
import { CardDefinition, CanvasCard } from '@/lib/types'
import { CARD_LIBRARY, getCategoryColor } from '@/lib/card-library'
import { computeValuation } from '@/lib/valuation'
import { useStore } from '@/lib/store'
import { DollarInput } from '@/components/ui/DollarInput'

const nodeTypes = { caseCard: CaseNode }

interface Props {
  matterId: string
  biLimits: number
  venue?: string
}

const ECONOMIC_LABELS = ['Past Medical Bills', 'Future Medical Costs', 'Lost Wages', 'Loss of Earning Capacity', 'Household Services', 'Out-of-Pocket Expenses']

export function CaseCanvas({ matterId, biLimits, venue = '' }: Props) {
  const { canvasNodes, canvasEdges, setCanvasNodes, setCanvasEdges, damages } = useStore()

  // Initialize from persisted store
  const [nodes, setNodes] = useNodesState<Node>(canvasNodes[matterId] ?? [])
  const [edges, setEdges] = useEdgesState<Edge>(canvasEdges[matterId] ?? [])

  const [editingCard, setEditingCard] = useState<CanvasCard | null>(null)
  const [draggingDef, setDraggingDef] = useState<CardDefinition | null>(null)
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const [rfInstance, setRfInstance] = useState<{ screenToFlowPosition: (p: { x: number; y: number }) => { x: number; y: number }; fitView: (opts?: { padding?: number; duration?: number }) => void } | null>(null)

  // Sync nodes to store whenever they change
  const onNodesChange = useCallback((changes: NodeChange[]) => {
    setNodes(nds => {
      const updated = applyNodeChanges(changes, nds)
      // Strip non-serializable callbacks before saving
      const serializable = updated.map(n => ({
        ...n,
        data: { card: (n.data as CaseNodeData).card },
      }))
      setCanvasNodes(matterId, serializable)
      return updated
    })
  }, [matterId, setNodes, setCanvasNodes])

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    setEdges(eds => {
      const updated = applyEdgeChanges(changes, eds)
      setCanvasEdges(matterId, updated)
      return updated
    })
  }, [matterId, setEdges, setCanvasEdges])

  // Re-attach callbacks when loading persisted nodes (callbacks can't be serialized)
  const removeCard = useCallback((id: string) => {
    setNodes(nds => {
      const updated = nds.filter(n => n.id !== id)
      setCanvasNodes(matterId, updated.map(n => ({ ...n, data: { card: (n.data as CaseNodeData).card } })))
      return updated
    })
    setEdges(eds => {
      const updated = eds.filter(e => e.source !== id && e.target !== id)
      setCanvasEdges(matterId, updated)
      return updated
    })
  }, [matterId, setNodes, setEdges, setCanvasNodes, setCanvasEdges])

  const editCard = useCallback((card: CanvasCard) => setEditingCard(card), [])

  // Re-attach callbacks to nodes loaded from store
  useEffect(() => {
    setNodes(nds => nds.map(n => ({
      ...n,
      data: {
        ...(n.data as CaseNodeData),
        onRemove: removeCard,
        onEdit: editCard,
      },
    })))
  // Only run once on mount to re-attach callbacks
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const updateCard = useCallback((updated: CanvasCard) => {
    setNodes(nds => {
      const next = nds.map(n => {
        if (n.id !== updated.id) return n
        return { ...n, data: { ...(n.data as CaseNodeData), card: updated } }
      })
      setCanvasNodes(matterId, next.map(n => ({ ...n, data: { card: (n.data as CaseNodeData).card } })))
      return next
    })
    setEditingCard(null)
  }, [matterId, setNodes, setCanvasNodes])

  const onConnect = useCallback((params: Connection) => {
    setEdges(eds => {
      const updated = addEdge({ ...params, animated: false }, eds)
      setCanvasEdges(matterId, updated)
      return updated
    })
  }, [matterId, setEdges, setCanvasEdges])

  function makeNode(def: CardDefinition, position: { x: number; y: number }): Node {
    const card: CanvasCard = {
      id: crypto.randomUUID(),
      type: def.type,
      category: def.category,
      label: def.label,
      position,
    }
    return {
      id: card.id,
      type: 'caseCard',
      position,
      data: { card, onRemove: removeCard, onEdit: editCard } as CaseNodeData,
    }
  }

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    if (!draggingDef || !reactFlowWrapper.current) return

    const bounds = reactFlowWrapper.current.getBoundingClientRect()
    const position = rfInstance
      ? rfInstance.screenToFlowPosition({ x: e.clientX - bounds.left, y: e.clientY - bounds.top })
      : { x: e.clientX - bounds.left, y: e.clientY - bounds.top }

    const newNode = makeNode(draggingDef, position)
    setNodes(nds => {
      const updated = [...nds, newNode]
      setCanvasNodes(matterId, updated.map(n => ({ ...n, data: { card: (n.data as CaseNodeData).card } })))
      return updated
    })
    setDraggingDef(null)
    setTimeout(() => rfInstance?.fitView({ padding: 0.18, duration: 350 }), 50)
  }

  // Derive cards for valuation
  const cards: CanvasCard[] = nodes.map(n => (n.data as CaseNodeData).card).filter(Boolean)
  const cardTypes = useMemo(() => cards.map(c => c.label), [cards])
  const economicTotal = useMemo(() => {
    const vals = damages[matterId] ?? {}
    return ECONOMIC_LABELS.reduce((sum, label) => {
      const n = parseFloat((vals[label] ?? '').replace(/[^0-9.]/g, ''))
      return sum + (isNaN(n) ? 0 : n)
    }, 0)
  }, [damages, matterId])
  const valuation = useMemo(() => computeValuation(cards, biLimits, economicTotal, venue), [cards, biLimits, economicTotal, venue])

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      <CardLibrary onDragStart={setDraggingDef} />

      <div
        ref={reactFlowWrapper}
        style={{ flex: 1, position: 'relative' }}
        onDragOver={e => e.preventDefault()}
        onDrop={onDrop}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          onInit={instance => setRfInstance(instance as unknown as typeof rfInstance)}
          fitView={nodes.length > 0}
          snapToGrid
          snapGrid={[20, 20]}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={28} size={1} color="rgba(255,255,255,0.04)" />
          <Controls showInteractive={false} />
          <MiniMap
            nodeColor={n => getCategoryColor((n.data as CaseNodeData)?.card?.category ?? 'liability')}
            maskColor="rgba(9,11,16,0.8)"
          />
        </ReactFlow>

        {nodes.length === 0 && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            pointerEvents: 'none',
          }}>
            <div style={{ textAlign: 'center', color: 'var(--muted2)' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>⚖</div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--muted)', marginBottom: '6px' }}>Your canvas is empty</div>
              <div style={{ fontSize: '14px' }}>Drag cards from the library on the left to start building your case</div>
            </div>
          </div>
        )}
      </div>

      <ValuationSidebar valuation={valuation} biLimits={biLimits} cardCount={nodes.length} cardTypes={cardTypes} />

      {editingCard && (
        <EditCardModal card={editingCard} onSave={updateCard} onClose={() => setEditingCard(null)} />
      )}
    </div>
  )
}

function EditCardModal({ card, onSave, onClose }: { card: CanvasCard; onSave: (c: CanvasCard) => void; onClose: () => void }) {
  const def = CARD_LIBRARY.find(d => d.type === card.type)
  const [value, setValue] = useState(card.value ?? '')
  const [notes, setNotes] = useState(card.notes ?? '')

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 300, padding: '24px',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: 'var(--bg2)', border: '1px solid var(--border)',
        borderRadius: '14px', padding: '32px', width: '100%', maxWidth: '460px',
      }}>
        <div style={{ fontSize: '18px', fontWeight: 800, marginBottom: '4px' }}>{card.label}</div>
        {def && <div style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '24px' }}>{def.description}</div>}

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', marginBottom: '6px' }}>
            Value / Amount (optional)
          </label>
          <DollarInput
            value={value}
            onChange={setValue}
            placeholder="e.g. $187,400 or C6-C7 Fusion"
            style={{ width: '100%', padding: '10px 12px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text)', fontSize: '14px', outline: 'none' }}
          />
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', marginBottom: '6px' }}>Notes</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Key facts, strategy notes, evidence status…"
            rows={4}
            style={{ width: '100%', padding: '10px 12px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text)', fontSize: '14px', outline: 'none', resize: 'vertical', fontFamily: 'inherit' }}
          />
        </div>

        {def?.prompts && def.prompts.length > 0 && (
          <div style={{ marginBottom: '24px', padding: '12px', background: 'var(--bg3)', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--gold)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Strategy Prompts
            </div>
            {def.prompts.map(p => (
              <div key={p} style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '4px', display: 'flex', gap: '6px' }}>
                <span>→</span>{p}
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={onClose} style={{ flex: 1, padding: '12px', background: 'none', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--muted)', cursor: 'pointer', fontWeight: 600 }}>
            Cancel
          </button>
          <button onClick={() => onSave({ ...card, value, notes })} style={{ flex: 2, padding: '12px', background: 'var(--gold)', color: '#000', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

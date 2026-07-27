import { Grid2X2, Network, Pencil, Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useKnowledgeData } from '../hooks/useKnowledgeData'
import { buildDomainGraph } from '../graph/graphData'
import { KnowledgeGraph } from '../components/KnowledgeGraph'
import { KnowledgeCard } from '../components/KnowledgeCard'
import { DomainForm } from '../components/DomainForm'
import { KnowledgeForm } from '../components/KnowledgeForm'
import { KnowledgeDetail } from '../components/KnowledgeDetail'

export function DomainPage() {
  const { domainId = '' } = useParams()
  const data = useKnowledgeData()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState<'cards' | 'graph'>('cards')
  const [viewportWidth, setViewportWidth] = useState(() => typeof window === 'undefined' ? 1440 : window.innerWidth)
  const [density, setDensity] = useState<'comfortable' | 'compact'>(() => localStorage.getItem('sixiang-knowledge-density') === 'compact' ? 'compact' : 'comfortable')
  const [domainForm, setDomainForm] = useState(false)
  const [knowledgeForm, setKnowledgeForm] = useState(false)
  const [newItemId, setNewItemId] = useState<string | null>(null)
  const [newEdgeId, setNewEdgeId] = useState<string | null>(null)
  const domain = data?.domains.find((value) => value.id === domainId)
  const items = data?.items.filter((value) => value.domainId === domainId) ?? []
  const selectedId = params.get('item')
  const locatePulse = params.get('locate') === '1'
  const graph = useMemo(() => domain && data ? buildDomainGraph(domain, data.items, data.links, { selectedId, domains: data.domains, supplements: data.supplements, viewportWidth }) : { nodes: [], edges: [], center: { x: 420, y: 320 } }, [domain, data, selectedId, viewportWidth])
  useEffect(() => {
    const updateViewport = () => setViewportWidth(window.innerWidth)
    window.addEventListener('resize', updateViewport)
    return () => window.removeEventListener('resize', updateViewport)
  }, [])
  useEffect(() => {
    if (view === 'cards' && selectedId) document.querySelector(`[data-knowledge-id="${selectedId}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [view, selectedId])
  useEffect(() => {
    if (!locatePulse || !selectedId) return
    const timer = window.setTimeout(() => setParams({ item: selectedId }, { replace: true }), 500)
    return () => window.clearTimeout(timer)
  }, [locatePulse, selectedId, setParams])
  useEffect(() => {
    if (!newItemId && !newEdgeId) return
    const timer = window.setTimeout(() => { setNewItemId(null); setNewEdgeId(null) }, 700)
    return () => window.clearTimeout(timer)
  }, [newItemId, newEdgeId])
  const chooseDensity = (value: 'comfortable' | 'compact') => { setDensity(value); localStorage.setItem('sixiang-knowledge-density', value) }
  if (!data) return <div className="page-loading">正在打开领域…</div>
  if (!domain) return <section className="not-found"><h1>没有找到这个领域</h1><button className="button primary" onClick={() => navigate('/')}>返回总览</button></section>
  const selected = data.items.find((item) => item.id === selectedId)
  return (
    <>
      <header className="domain-header" style={{ '--domain-color': domain.color } as React.CSSProperties}>
        <div className="domain-symbol">{domain.icon}</div>
        <div className="domain-identity"><span className="domain-title-row"><h1>{domain.name}</h1><span className="domain-description">{domain.description || '暂无介绍'}</span><button className="icon-button" onClick={() => setDomainForm(true)} aria-label="编辑领域"><Pencil /></button></span></div>
        <div className="domain-actions"><span className="domain-count">{items.length} 个知识点</span><button className="button primary" onClick={() => setKnowledgeForm(true)}><Plus />新建知识</button></div>
      </header>
      <div className="domain-toolbar">
        <div className="segmented"><button className={view === 'cards' ? 'active' : ''} onClick={() => setView('cards')}><Grid2X2 />普通视图</button><button className={view === 'graph' ? 'active' : ''} onClick={() => setView('graph')}><Network />图谱视图</button></div>
        {view === 'cards' && items.length > 0 && <div className="text-segmented" aria-label="阅读密度"><button className={density === 'comfortable' ? 'active' : ''} onClick={() => chooseDensity('comfortable')}>舒展</button><button className={density === 'compact' ? 'active' : ''} onClick={() => chooseDensity('compact')}>紧凑</button></div>}
      </div>
      {view === 'graph' ? <div className="view-content-enter graph-view"><KnowledgeGraph {...graph} label={`${domain.name}知识图`} selectedId={selectedId} newNodeId={newItemId} newEdgeId={newEdgeId} locatePulse={locatePulse} onNodeClick={(id, kind) => kind === 'knowledge' && setParams({ item: id })} onCanvasClick={() => setParams({})} /></div> : !items.length ? <section className="domain-empty"><span style={{ color: domain.color }}>{domain.icon}</span><h2>还没有知识点</h2><p>记录第一个知识点。</p><button className="button primary" onClick={() => setKnowledgeForm(true)}><Plus />新建知识</button></section> : (
        <div className={`knowledge-grid domain-grid density-${density} view-content-enter`}>{items.map((item) => <KnowledgeCard key={item.id} item={item} domain={domain} showDomain={false} selected={selectedId === item.id} entering={newItemId === item.id} located={locatePulse && selectedId === item.id} supplementCount={data.supplements.filter((value) => value.knowledgeItemId === item.id).length} relationCount={data.links.filter((value) => value.sourceId === item.id || value.targetId === item.id).length} onClick={() => setParams({ item: item.id })} />)}</div>
      )}
      {domainForm && <DomainForm domain={domain} onClose={() => setDomainForm(false)} onDeleted={() => navigate('/')} />}
      {knowledgeForm && <KnowledgeForm domains={data.domains} defaultDomainId={domain.id} onClose={() => setKnowledgeForm(false)} onSaved={(item) => setNewItemId(item.id)} />}
      {selected && <KnowledgeDetail item={selected} domains={data.domains} items={data.items} supplements={data.supplements.filter((value) => value.knowledgeItemId === selected.id)} links={data.links} onRelationCreated={(id) => setNewEdgeId(id)} onClose={() => setParams({})} />}
    </>
  )
}

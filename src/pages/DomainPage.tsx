import { Grid2X2, Network, Pencil, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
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
  const [domainForm, setDomainForm] = useState(false)
  const [knowledgeForm, setKnowledgeForm] = useState(false)
  const domain = data?.domains.find((value) => value.id === domainId)
  const items = data?.items.filter((value) => value.domainId === domainId) ?? []
  const graph = useMemo(() => domain && data ? buildDomainGraph(domain, data.items, data.links) : { nodes: [], edges: [] }, [domain, data])
  if (!data) return <div className="page-loading">正在打开领域…</div>
  if (!domain) return <section className="not-found"><h1>没有找到这个领域</h1><button className="button primary" onClick={() => navigate('/')}>返回总览</button></section>
  const selected = data.items.find((item) => item.id === params.get('item'))
  return (
    <>
      <header className="domain-header" style={{ '--domain-color': domain.color } as React.CSSProperties}>
        <div className="domain-symbol">{domain.icon}</div>
        <div><p className="eyebrow">知识领域</p><h1>{domain.name}</h1><p>{domain.description || '为这个领域写下一句长期说明。'}</p></div>
        <button className="icon-button" onClick={() => setDomainForm(true)} aria-label="编辑领域"><Pencil /></button>
      </header>
      <div className="domain-toolbar">
        <div className="segmented"><button className={view === 'cards' ? 'active' : ''} onClick={() => setView('cards')}><Grid2X2 />普通视图</button><button className={view === 'graph' ? 'active' : ''} onClick={() => setView('graph')}><Network />网状图</button></div>
        <span>{items.length} 个知识点</span>
        <button className="button primary" onClick={() => setKnowledgeForm(true)}><Plus />添加知识</button>
      </div>
      {!items.length ? <section className="domain-empty"><span style={{ color: domain.color }}>{domain.icon}</span><h2>这个领域还很安静</h2><p>先写下一个你已经能够用自己语言解释的概念。</p><button className="button primary" onClick={() => setKnowledgeForm(true)}><Plus />添加第一个知识点</button></section> : view === 'cards' ? (
        <div className="knowledge-grid domain-grid">{items.map((item) => <KnowledgeCard key={item.id} item={item} domain={domain} onClick={() => setParams({ item: item.id })} />)}</div>
      ) : <KnowledgeGraph {...graph} label={`${domain.name}知识图`} onNodeClick={(id) => setParams({ item: id })} />}
      {domainForm && <DomainForm domain={domain} onClose={() => setDomainForm(false)} />}
      {knowledgeForm && <KnowledgeForm domains={data.domains} defaultDomainId={domain.id} onClose={() => setKnowledgeForm(false)} />}
      {selected && <KnowledgeDetail item={selected} domains={data.domains} items={data.items} supplements={data.supplements.filter((value) => value.knowledgeItemId === selected.id)} links={data.links} onClose={() => setParams({})} />}
    </>
  )
}

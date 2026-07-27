import { Plus, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useKnowledgeData } from '../hooks/useKnowledgeData'
import { getStatistics } from '../services/statisticsService'
import { buildGlobalGraph } from '../graph/graphData'
import { KnowledgeGraph } from '../components/KnowledgeGraph'
import { DomainForm } from '../components/DomainForm'
import { KnowledgeDetail } from '../components/KnowledgeDetail'
import { KnowledgeForm } from '../components/KnowledgeForm'
import { shouldPlaySessionEntrance } from '../motion/motionState'

export function HomePage() {
  const data = useKnowledgeData()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [domainForm, setDomainForm] = useState(false)
  const [knowledgeForm, setKnowledgeForm] = useState(false)
  const [playEntrance] = useState(() => shouldPlaySessionEntrance())
  const stats = data ? getStatistics(data) : null
  const selectedId = params.get('item')
  const graph = useMemo(() => data ? buildGlobalGraph(data.domains, data.items, data.links, { selectedId }) : { nodes: [], edges: [] }, [data, selectedId])
  if (!data) return <div className="page-loading">正在整理知识图…</div>
  const selected = data.items.find((item) => item.id === selectedId)
  const recent = [...data.items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4)
  return (
    <>
      <div className={playEntrance ? 'home-entrance' : ''}>
      <section className="home-hero">
        <div className="home-identity">
          <h1>你好，{data.profile?.name}</h1>
          <p>{data.profile?.bio || '把自己的理解放在这里，慢慢看见它们互相照亮。'}</p>
        </div>
        {Boolean((stats?.knowledgeItems ?? 0) + (stats?.domains ?? 0) + (stats?.links ?? 0)) && <div className="home-actions"><button className="button primary" onClick={() => setKnowledgeForm(true)}><Plus />记下一条理解</button><p className="home-stats" aria-label="知识统计"><span>{stats?.knowledgeItems ?? 0} 知识点</span><i>·</i><span>{stats?.domains ?? 0} 领域</span><i>·</i><span>{stats?.links ?? 0} 关联</span></p></div>}
      </section>
      {!data.domains.length ? <section className="first-domain"><span><Sparkles /></span><h2>还没有领域</h2><p>先创建一个领域，再记录知识点。</p><button className="button primary" onClick={() => setDomainForm(true)}><Plus />创建领域</button></section> : (
        <>
          <section className="global-graph-section">
            <div className="section-heading graph-heading"><h2>我的知识世界</h2><span>点击知识点查看 · 拖动空白处平移</span></div>
            <KnowledgeGraph {...graph} label="全局知识图" selectedId={selectedId} onNodeClick={(id, kind, domainId) => kind === 'domain' ? navigate(`/domain/${domainId ?? id.replace('domain:', '')}`) : setParams({ item: id })} onCanvasClick={() => setParams({})} />
          </section>
          <section>
            <div className="section-heading"><h2>最近生长</h2></div>
            <div className="recent-growth">{recent.map((item) => { const domain = data.domains.find((value) => value.id === item.domainId); return domain ? <button key={item.id} onClick={() => setParams({ item: item.id })}><span>{item.title}</span><small><i className="domain-dot" style={{ background: domain.color }} />{domain.name} · {new Date(item.updatedAt).toLocaleDateString('zh-CN')}</small></button> : null })}</div>
          </section>
        </>
      )}
      </div>
      {domainForm && <DomainForm onClose={() => setDomainForm(false)} onSaved={(domain) => navigate(`/domain/${domain.id}`)} />}
      {knowledgeForm && <KnowledgeForm domains={data.domains} onClose={() => setKnowledgeForm(false)} onSaved={(item) => navigate(`/domain/${item.domainId}?item=${item.id}`)} />}
      {selected && <KnowledgeDetail item={selected} domains={data.domains} items={data.items} supplements={data.supplements.filter((value) => value.knowledgeItemId === selected.id)} links={data.links} onClose={() => setParams({})} />}
    </>
  )
}

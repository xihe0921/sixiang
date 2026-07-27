import { ArrowRight, Plus, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useKnowledgeData } from '../hooks/useKnowledgeData'
import { getStatistics } from '../services/statisticsService'
import { buildGlobalGraph } from '../graph/graphData'
import { KnowledgeGraph } from '../components/KnowledgeGraph'
import { DomainForm } from '../components/DomainForm'
import { KnowledgeCard } from '../components/KnowledgeCard'
import { KnowledgeDetail } from '../components/KnowledgeDetail'

export function HomePage() {
  const data = useKnowledgeData()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [domainForm, setDomainForm] = useState(false)
  const stats = data ? getStatistics(data) : null
  const graph = useMemo(() => data ? buildGlobalGraph(data.domains, data.items, data.links) : { nodes: [], edges: [] }, [data])
  if (!data) return <div className="page-loading">正在整理知识图…</div>
  const selected = data.items.find((item) => item.id === params.get('item'))
  const recent = [...data.items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4)
  return (
    <>
      <section className="home-hero">
        <div>
          <p className="eyebrow">你好，{data.profile?.name}</p>
          <h1>你正在形成的知识，<br />已经有了这些连接。</h1>
          <p>{data.profile?.bio || '把自己的理解放在这里，慢慢看见它们互相照亮。'}</p>
        </div>
        <div className="home-stats" aria-label="知识统计">
          <div><strong>{stats?.knowledgeItems ?? 0}</strong><span>知识点</span></div>
          <div><strong>{stats?.domains ?? 0}</strong><span>领域</span></div>
          <div><strong>{stats?.links ?? 0}</strong><span>关联</span></div>
        </div>
      </section>
      {!data.domains.length ? <section className="first-domain"><span><Sparkles /></span><h2>从第一个领域开始</h2><p>领域不是文件夹，而是你愿意长期追问的一类问题。</p><button className="button primary" onClick={() => setDomainForm(true)}><Plus />创建领域</button></section> : (
        <>
          <section className="global-graph-section">
            <div className="section-heading"><div><p className="eyebrow">知识版图</p><h2>领域之间，正出现怎样的联系？</h2></div><span>拖动和缩放以观察</span></div>
            <KnowledgeGraph {...graph} label="全局知识图" onNodeClick={(id) => navigate(`/domain/${id}`)} />
          </section>
          <section>
            <div className="section-heading"><div><p className="eyebrow">最近更新</p><h2>继续上次的思考</h2></div></div>
            <div className="knowledge-grid">{recent.map((item) => { const domain = data.domains.find((value) => value.id === item.domainId); return domain ? <KnowledgeCard key={item.id} item={item} domain={domain} onClick={() => setParams({ item: item.id })} /> : null })}</div>
          </section>
          <section className="domain-index">
            <div className="section-heading"><div><p className="eyebrow">全部领域</p><h2>你的长期问题</h2></div><button className="button secondary" onClick={() => setDomainForm(true)}><Plus />新建领域</button></div>
            <div>{data.domains.map((domain) => <button key={domain.id} onClick={() => navigate(`/domain/${domain.id}`)}><span style={{ color: domain.color }}>{domain.icon}</span><div><strong>{domain.name}</strong><p>{domain.description || '还没有写领域说明'}</p></div><em>{data.items.filter((item) => item.domainId === domain.id).length} 个知识点</em><ArrowRight /></button>)}</div>
          </section>
        </>
      )}
      {domainForm && <DomainForm onClose={() => setDomainForm(false)} onSaved={(domain) => navigate(`/domain/${domain.id}`)} />}
      {selected && <KnowledgeDetail item={selected} domains={data.domains} items={data.items} supplements={data.supplements.filter((value) => value.knowledgeItemId === selected.id)} links={data.links} onClose={() => setParams({})} />}
    </>
  )
}

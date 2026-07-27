import { Inbox } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useKnowledgeData } from '../hooks/useKnowledgeData'
import { KnowledgeCard } from '../components/KnowledgeCard'
import { KnowledgeDetail } from '../components/KnowledgeDetail'
import type { Domain } from '../types'

const INBOX_VISUAL: Domain = {
  id: 'inbox', name: '待归类', description: '先记录下来，稍后再决定归属', color: '#6B746C', icon: '◌',
  order: 0, createdAt: '1970-01-01T00:00:00.000Z', updatedAt: '1970-01-01T00:00:00.000Z',
}

export function InboxPage() {
  const data = useKnowledgeData()
  const [params, setParams] = useSearchParams()
  if (!data) return <div className="page-loading">正在打开待归类知识…</div>
  const items = data.items.filter((item) => item.domainId === null)
  const selectedId = params.get('item')
  const selected = items.find((item) => item.id === selectedId)
  return (
    <>
      <header className="inbox-header">
        <span><Inbox /></span>
        <div><h1>待归类</h1><p>先把理解留下，稍后再归入领域。</p></div>
        <strong>{items.length} 个知识点</strong>
      </header>
      {!items.length ? <section className="domain-empty"><h2>没有待归类知识</h2><p>从顶部“新建知识”开始记录。</p></section> : (
        <div className="knowledge-grid domain-grid">{items.map((item) => <KnowledgeCard key={item.id} item={item} domain={INBOX_VISUAL} selected={selectedId === item.id} supplementCount={data.supplements.filter((value) => value.knowledgeItemId === item.id).length} relationCount={data.links.filter((value) => value.sourceId === item.id || value.targetId === item.id).length} onClick={() => setParams({ item: item.id })} />)}</div>
      )}
      {selected && <KnowledgeDetail item={selected} domains={data.domains} items={data.items} supplements={data.supplements.filter((value) => value.knowledgeItemId === selected.id)} links={data.links} onClose={() => setParams({})} />}
    </>
  )
}

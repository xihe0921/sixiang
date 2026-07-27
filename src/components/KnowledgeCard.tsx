import type { Domain, KnowledgeItem } from '../types'

export function KnowledgeCard({ item, domain, onClick }: { item: KnowledgeItem; domain: Domain; onClick: () => void }) {
  return (
    <button className="knowledge-card" onClick={onClick} style={{ '--domain-color': domain.color } as React.CSSProperties}>
      <span className="card-domain">{domain.icon} {domain.name}</span>
      <strong>{item.title}</strong>
      <p>{item.understanding || item.explanation || '还没有写下你的理解。'}</p>
      <span className="card-date">更新于 {new Date(item.updatedAt).toLocaleDateString('zh-CN')}</span>
    </button>
  )
}

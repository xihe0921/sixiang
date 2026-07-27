import type { Domain, KnowledgeItem } from '../types'

export function KnowledgeCard({ item, domain, onClick, selected = false, entering = false, located = false, supplementCount = 0, relationCount = 0, showDomain = true }: { item: KnowledgeItem; domain: Domain; onClick: () => void; selected?: boolean; entering?: boolean; located?: boolean; supplementCount?: number; relationCount?: number; showDomain?: boolean }) {
  return (
    <button className={`knowledge-card ${selected ? 'selected' : ''} ${entering ? 'knowledge-entering' : ''} ${located ? 'knowledge-located' : ''}`} data-knowledge-id={item.id} onClick={onClick} style={{ '--domain-color': domain.color } as React.CSSProperties}>
      {showDomain && <span className="card-domain">{domain.icon} {domain.name}</span>}
      <strong>{item.title}</strong>
      <p>{item.understanding || item.explanation || '暂无理解'}</p>
      <span className="card-date">{[supplementCount > 0 ? `${supplementCount} 次补充` : '', relationCount > 0 ? `${relationCount} 条关联` : '', new Date(item.updatedAt).toLocaleDateString('zh-CN')].filter(Boolean).join(' · ')}</span>
    </button>
  )
}

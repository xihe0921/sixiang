import type { Domain, KnowledgeItem } from '../types'

export function KnowledgeCard({ item, domain, onClick, selected = false, supplementCount = 0, relationCount = 0 }: { item: KnowledgeItem; domain: Domain; onClick: () => void; selected?: boolean; supplementCount?: number; relationCount?: number }) {
  return (
    <button className={`knowledge-card ${selected ? 'selected' : ''}`} data-knowledge-id={item.id} onClick={onClick} style={{ '--domain-color': domain.color } as React.CSSProperties}>
      <span className="card-domain">{domain.icon} {domain.name}</span>
      <strong>{item.title}</strong>
      <p>{item.understanding || item.explanation || '暂无理解'}</p>
      <span className="card-date">{[supplementCount > 0 ? `${supplementCount} 次补充` : '', relationCount > 0 ? `${relationCount} 条关联` : '', new Date(item.updatedAt).toLocaleDateString('zh-CN')].filter(Boolean).join(' · ')}</span>
    </button>
  )
}

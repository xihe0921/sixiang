import type { KnowledgeItem } from '../types'

export function knowledgeItemPath(item: Pick<KnowledgeItem, 'id' | 'domainId'>, locate = false) {
  const base = item.domainId ? `/domain/${item.domainId}` : '/inbox'
  return `${base}?item=${item.id}${locate ? '&locate=1' : ''}`
}

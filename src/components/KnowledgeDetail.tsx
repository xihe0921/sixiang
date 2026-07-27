import * as Dialog from '@radix-ui/react-dialog'
import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { ArrowRight, Edit3, Link2, Plus, Trash2, X } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { knowledgeService } from '../services/knowledgeService'
import type { Domain, KnowledgeItem, KnowledgeLink, RelationType, Supplement } from '../types'
import { RELATION_TYPES } from '../types'
import { KnowledgeForm, type KnowledgeFocusField } from './KnowledgeForm'
import { getRelationCandidates } from '../services/relationCandidates'

export function KnowledgeDetail({ item, domains, items, supplements, links, onClose, onRelationCreated }: {
  item: KnowledgeItem
  domains: Domain[]
  items: KnowledgeItem[]
  supplements: Supplement[]
  links: KnowledgeLink[]
  onClose: () => void
  onRelationCreated?: (id: string) => void
}) {
  const [editField, setEditField] = useState<KnowledgeFocusField | 'default' | null>(null)
  const [supplementText, setSupplementText] = useState('')
  const [relationTarget, setRelationTarget] = useState('')
  const [relationType, setRelationType] = useState<RelationType>('相关')
  const [relationQuery, setRelationQuery] = useState('')
  const [relationNote, setRelationNote] = useState('')
  const [error, setError] = useState('')
  const [newSupplementId, setNewSupplementId] = useState<string | null>(null)
  const navigate = useNavigate()
  const domain = domains.find((value) => value.id === item.domainId)
  const relatedLinks = links.filter((link) => link.sourceId === item.id || link.targetId === item.id)
  const relationCandidates = useMemo(() => getRelationCandidates(relationQuery, item, items, domains, links), [relationQuery, item, items, domains, links])
  const hasUnsavedInput = Boolean(supplementText.trim() || relationQuery.trim() || relationTarget || relationNote.trim())

  const addSupplement = async (event: FormEvent) => {
    event.preventDefault()
    try { const supplement = await knowledgeService.addSupplement(item.id, supplementText); setNewSupplementId(supplement.id); setSupplementText('') }
    catch (reason) { setError(reason instanceof Error ? reason.message : '保存失败。') }
  }
  const addRelation = async (event: FormEvent) => {
    event.preventDefault()
    try { const link = await knowledgeService.addLink(item.id, relationTarget, relationType, relationNote); onRelationCreated?.(link.id); setRelationTarget(''); setRelationQuery(''); setRelationNote('') }
    catch (reason) { setError(reason instanceof Error ? reason.message : '保存失败。') }
  }

  return (
    <>
      <Dialog.Root open modal={false} onOpenChange={(open) => !open && onClose()}>
        <Dialog.Portal>
          <div className="sheet-overlay" onClick={() => !editField && !hasUnsavedInput && onClose()} aria-hidden="true" />
          <Dialog.Content className="detail-sheet" onInteractOutside={(event) => {
            if (window.innerWidth > 560 || editField || hasUnsavedInput) event.preventDefault()
          }}>
            <div className="sheet-topline">
              <span style={{ color: domain?.color }}>{domain?.icon} {domain?.name}<b> · {item.title}</b></span>
              <div><button className="icon-button" onClick={() => setEditField('default')} aria-label="编辑知识"><Edit3 /></button><Dialog.Close className="icon-button" aria-label="关闭详情"><X /></Dialog.Close></div>
            </div>
            <Dialog.Title>{item.title}</Dialog.Title>
            <Dialog.Description className="sr-only">知识详情</Dialog.Description>
            <article className="reading-view detail-content-enter" key={item.id}>
              <Section title="我的理解" value={item.understanding} featured onAdd={() => setEditField('understanding')} />
              <Section title="基本解释" value={item.explanation} onAdd={() => setEditField('explanation')} />
              <Section title="个人例子" value={item.example} onAdd={() => setEditField('example')} />
              <section>
                <h3>补充记录 <small>{supplements.length}</small></h3>
                <div className="timeline">
                  {[...supplements].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((supplement) => <div className={supplement.id === newSupplementId ? 'supplement-entering' : ''} key={supplement.id}><time>{supplement.id === newSupplementId ? '刚刚' : new Date(supplement.createdAt).toLocaleDateString('zh-CN')}</time><p>{supplement.content}</p><ConfirmDelete title="删除这条补充？" description="只会删除这条补充记录，不会影响知识点。" onConfirm={() => knowledgeService.deleteSupplement(supplement.id)} trigger={<button className="text-button danger">删除</button>} /></div>)}
                  {!supplements.length && <p className="muted">暂无补充</p>}
                </div>
                <form className="inline-form" onSubmit={addSupplement}><textarea value={supplementText} onChange={(event) => setSupplementText(event.target.value)} placeholder="添加补充…" required /><button className="button secondary"><Plus />添加补充</button></form>
              </section>
              <section>
                <h3>知识关联 <small>{relatedLinks.length}</small></h3>
                <div className="relation-list">
                  {relatedLinks.map((link) => {
                    const otherId = link.sourceId === item.id ? link.targetId : link.sourceId
                    const other = items.find((value) => value.id === otherId)
                    return <div key={link.id}><button onClick={() => other && navigate(other.domainId ? `/domain/${other.domainId}?item=${other.id}` : `/inbox?item=${other.id}`)}><span>{link.type}</span><span>{other?.title}{link.note && <small>{link.note}</small>}</span><ArrowRight /></button><ConfirmDelete title="删除这条关联？" description="只会解除两个知识点之间的关联，知识内容会保留。" onConfirm={() => knowledgeService.deleteLink(link.id)} trigger={<button className="icon-button danger" aria-label="删除关联"><Trash2 /></button>} /></div>
                  })}
                </div>
                <form className="relation-form" onSubmit={addRelation}>
                  <label className="relation-search">搜索知识<input value={relationQuery} onChange={(event) => { setRelationQuery(event.target.value); setRelationTarget('') }} placeholder="输入名称、理解或领域" /></label>
                  {relationQuery && !relationTarget && <div className="relation-candidates">{relationCandidates.map((candidate) => <button type="button" key={candidate.item.id} onClick={() => { setRelationTarget(candidate.item.id); setRelationQuery(candidate.item.title) }}><strong>{candidate.item.title}</strong><small>{candidate.domainName}</small></button>)}</div>}
                  <select value={relationType} onChange={(event) => setRelationType(event.target.value as RelationType)}>{RELATION_TYPES.map((type) => <option key={type}>{type}</option>)}</select>
                  <input value={relationNote} onChange={(event) => setRelationNote(event.target.value)} maxLength={300} placeholder="关联理由（选填）" />
                  <small>当前知识 → 目标知识</small>
                  <button className="button secondary"><Link2 />建立关联</button>
                </form>
              </section>
              {error && <p className="form-error" role="alert">{error}</p>}
              <footer className="archive-meta"><span>来源</span><p>{item.source || '暂无来源'}</p><time>最后更新于 {new Date(item.updatedAt).toLocaleDateString('zh-CN')}</time></footer>
              <DeleteItem item={item} onDeleted={onClose} />
            </article>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      {editField && <KnowledgeForm item={item} domains={domains} initialFocusField={editField === 'default' ? undefined : editField} onClose={() => setEditField(null)} />}
    </>
  )
}

function Section({ title, value, featured, onAdd }: { title: string; value: string; featured?: boolean; onAdd: () => void }) {
  if (!value) return <button className="empty-section-action" type="button" onClick={onAdd}>＋ 补一个{title.replace('个人', '')}</button>
  return <section className={featured ? 'featured-section' : ''}><h3>{title}</h3><p>{value}</p></section>
}

function ConfirmDelete({ title, description, onConfirm, trigger }: { title: string; description: string; onConfirm: () => Promise<unknown>; trigger: React.ReactElement }) {
  return <AlertDialog.Root><AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger><AlertDialog.Portal><AlertDialog.Overlay className="dialog-overlay" /><AlertDialog.Content className="alert-content"><AlertDialog.Title>{title}</AlertDialog.Title><AlertDialog.Description>{description}</AlertDialog.Description><div className="form-actions"><AlertDialog.Cancel className="button ghost">取消</AlertDialog.Cancel><AlertDialog.Action className="button danger-fill" onClick={onConfirm}>确认删除</AlertDialog.Action></div></AlertDialog.Content></AlertDialog.Portal></AlertDialog.Root>
}

function DeleteItem({ item, onDeleted }: { item: KnowledgeItem; onDeleted: () => void }) {
  return <AlertDialog.Root><AlertDialog.Trigger className="text-button danger"><Trash2 />删除这个知识点</AlertDialog.Trigger><AlertDialog.Portal><AlertDialog.Overlay className="dialog-overlay" /><AlertDialog.Content className="alert-content"><AlertDialog.Title>删除“{item.title}”？</AlertDialog.Title><AlertDialog.Description>补充记录和关联会一起删除，且无法撤销。</AlertDialog.Description><div className="form-actions"><AlertDialog.Cancel className="button ghost">取消</AlertDialog.Cancel><AlertDialog.Action className="button danger-fill" onClick={async () => { await knowledgeService.deleteItem(item.id); onDeleted() }}>确认删除</AlertDialog.Action></div></AlertDialog.Content></AlertDialog.Portal></AlertDialog.Root>
}

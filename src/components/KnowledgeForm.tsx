import * as Dialog from '@radix-ui/react-dialog'
import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { knowledgeService } from '../services/knowledgeService'
import type { Domain, KnowledgeItem } from '../types'

export function KnowledgeForm({ domains, item, defaultDomainId, onClose, onSaved }: { domains: Domain[]; item?: KnowledgeItem; defaultDomainId?: string; onClose: () => void; onSaved?: (item: KnowledgeItem) => void }) {
  const [domainId, setDomainId] = useState(item?.domainId ?? defaultDomainId ?? domains[0]?.id ?? '')
  const [title, setTitle] = useState(item?.title ?? '')
  const [explanation, setExplanation] = useState(item?.explanation ?? '')
  const [understanding, setUnderstanding] = useState(item?.understanding ?? '')
  const [example, setExample] = useState(item?.example ?? '')
  const [source, setSource] = useState(item?.source ?? '')
  const [expanded, setExpanded] = useState(Boolean(item))
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    try {
      const saved = await knowledgeService.saveItem({ domainId, title, explanation, understanding, example, source }, item?.id)
      onSaved?.(saved)
      onClose()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '保存失败，原有数据没有被修改。')
    }
  }
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content knowledge-dialog">
          <Dialog.Title>{item ? '编辑知识' : '新建知识'}</Dialog.Title>
          <Dialog.Description className="sr-only">{item ? '修改知识内容' : '创建知识点'}</Dialog.Description>
          <Dialog.Close className="icon-button dialog-close"><X /></Dialog.Close>
          <form onSubmit={submit} className="form-stack">
            <div className="two-columns">
              <label>所属领域 <b className="required-mark">*</b><select value={domainId} onChange={(event) => setDomainId(event.target.value)} required>{domains.map((domain) => <option value={domain.id} key={domain.id}>{domain.name}</option>)}</select></label>
              <label>知识点名称 <b className="required-mark">*</b><input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} maxLength={80} required /></label>
            </div>
            <label>我的理解 <small>选填</small><textarea value={understanding} onChange={(event) => setUnderstanding(event.target.value)} maxLength={4000} rows={5} placeholder="写下你对它的理解" /></label>
            {!expanded && <button type="button" className="disclosure-button" onClick={() => setExpanded(true)}>继续补充</button>}
            {expanded && <div className="form-supplemental">
              <label>基本解释<textarea value={explanation} onChange={(event) => setExplanation(event.target.value)} maxLength={2000} rows={3} placeholder="简要解释" /></label>
              <div className="two-columns">
                <label>个人例子<textarea value={example} onChange={(event) => setExample(event.target.value)} maxLength={2000} rows={3} /></label>
                <label>来源<textarea value={source} onChange={(event) => setSource(event.target.value)} maxLength={500} rows={3} placeholder="书、论文、课程或对话" /></label>
              </div>
            </div>}
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="form-actions"><button type="button" className="button ghost" onClick={onClose}>取消</button><button className="button primary">保存知识</button></div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

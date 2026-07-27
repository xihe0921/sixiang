import * as Dialog from '@radix-ui/react-dialog'
import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { useState, type FormEvent } from 'react'
import { Trash2, X } from 'lucide-react'
import { knowledgeService } from '../services/knowledgeService'
import type { Domain } from '../types'

const colors = ['#B85C48', '#3F7468', '#8A6B3D', '#5577A5', '#7A5B86', '#667052']
const icons = ['◇', '◎', '✦', '△', '○', '□']

export function DomainForm({ domain, onClose, onSaved, onDeleted }: { domain?: Domain; onClose: () => void; onSaved?: (domain: Domain) => void; onDeleted?: () => void }) {
  const [name, setName] = useState(domain?.name ?? '')
  const [description, setDescription] = useState(domain?.description ?? '')
  const [color, setColor] = useState(domain?.color ?? colors[0])
  const [icon, setIcon] = useState(domain?.icon ?? icons[0])
  const [error, setError] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    try {
      const saved = domain
        ? await knowledgeService.updateDomain(domain.id, { name, description, color, icon })
        : await knowledgeService.createDomain({ name, description, color, icon })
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
        <Dialog.Content className="dialog-content">
          <Dialog.Title>{domain ? '编辑领域' : '新建知识领域'}</Dialog.Title>
          <Dialog.Description className="sr-only">{domain ? '修改领域信息' : '创建领域'}</Dialog.Description>
          <Dialog.Close className="icon-button dialog-close"><X /></Dialog.Close>
          <form onSubmit={submit} className="form-stack">
            <div className="domain-preview" style={{ '--preview-color': color } as React.CSSProperties}><span>{icon}</span><strong>{name.trim() || '领域名称'}</strong></div>
            <label>领域名称 <b className="required-mark">*</b><input autoFocus value={name} onChange={(event) => setName(event.target.value)} maxLength={30} placeholder="例如：行为经济学" required /></label>
            <label>一句话描述<textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={160} rows={3} placeholder="这个领域帮助你理解什么？" /></label>
            <fieldset><legend>识别颜色</legend><div className="swatches">{colors.map((value) => <button type="button" aria-label={`选择颜色 ${value}`} className={color === value ? 'selected' : ''} style={{ background: value }} onClick={() => setColor(value)} key={value} />)}</div></fieldset>
            <fieldset><legend>领域符号</legend><div className="icon-options">{icons.map((value) => <button type="button" className={icon === value ? 'selected' : ''} onClick={() => setIcon(value)} key={value}>{value}</button>)}</div></fieldset>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className={`form-actions ${domain ? 'form-actions-split' : ''}`}>
              {domain && <AlertDialog.Root>
                <AlertDialog.Trigger type="button" className="text-button danger"><Trash2 />删除这个领域</AlertDialog.Trigger>
                <AlertDialog.Portal>
                  <AlertDialog.Overlay className="dialog-overlay" />
                  <AlertDialog.Content className="alert-content">
                    <AlertDialog.Title>删除“{domain.name}”？</AlertDialog.Title>
                    <AlertDialog.Description>领域内的知识点、补充记录和关联会一起删除，且无法撤销。</AlertDialog.Description>
                    <div className="form-actions"><AlertDialog.Cancel className="button ghost">取消</AlertDialog.Cancel><AlertDialog.Action className="button danger-fill" onClick={async () => { await knowledgeService.deleteDomain(domain.id); onDeleted?.(); onClose() }}>确认删除</AlertDialog.Action></div>
                  </AlertDialog.Content>
                </AlertDialog.Portal>
              </AlertDialog.Root>}
              <span className="form-actions-end"><button type="button" className="button ghost" onClick={onClose}>取消</button><button className="button primary">保存领域</button></span>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

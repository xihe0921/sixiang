import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { Database, Download, HardDrive, RefreshCcw, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { db } from '../db/database'
import { loadDemoData } from '../db/seed'
import { useKnowledgeData } from '../hooks/useKnowledgeData'
import { createBackup, downloadBackup, parseBackup, restoreBackup } from '../services/backupService'
import { getStorageStatus, requestPersistentStorage, type StorageStatus } from '../services/storageService'
import type { ZhiyuBackup } from '../types'

export function SettingsPage() {
  const data = useKnowledgeData()
  const [storage, setStorage] = useState<StorageStatus>({ usage: null, quota: null, persisted: null })
  const [pending, setPending] = useState<ZhiyuBackup | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  useEffect(() => { getStorageStatus().then(setStorage).catch(() => undefined) }, [])
  if (!data) return <div className="page-loading">正在检查数据…</div>

  const exportData = async () => {
    const backup = await createBackup()
    downloadBackup(backup)
    if (data.profile) await db.profiles.put({ ...data.profile, lastBackupAt: new Date().toISOString(), changesSinceBackup: 0 })
    setMessage('完整备份已导出，请把文件保存在可靠的位置。')
  }
  const chooseBackup = async (file?: File) => {
    if (!file) return
    try { setError(''); setPending(parseBackup(await file.text())) }
    catch (reason) { setPending(null); setError(reason instanceof Error ? reason.message : '无法读取这个备份文件。') }
  }
  const restore = async () => {
    if (!pending) return
    try { await restoreBackup(pending); setPending(null); setMessage('备份已完整恢复。') }
    catch { setError('恢复失败，原有数据没有被修改。') }
  }
  return (
    <div className="settings-page">
      <header className="page-title"><h1>数据与备份</h1><p>数据仅保存在当前浏览器，请定期导出备份。</p></header>
      <section className="settings-section">
        <div className="settings-heading"><HardDrive /><div><h2>本地保存</h2><p>查看当前设备上的保存状态与数据安全。</p></div></div>
        <dl className="status-grid">
          <div><dt>知识点</dt><dd>{data.items.length}</dd></div>
          <div><dt>浏览器可能在空间不足时清理数据</dt><dd>{storage.persisted === null ? '正在检测' : storage.persisted ? '已保护' : '未保护'}</dd></div>
          <div className={!data.profile?.lastBackupAt ? 'backup-warning' : ''}><dt>上次备份</dt><dd>{data.profile?.lastBackupAt ? new Date(data.profile.lastBackupAt).toLocaleString('zh-CN') : '从未备份'}</dd>{!data.profile?.lastBackupAt && <button className="text-button" onClick={exportData}>立即备份</button>}</div>
        </dl>
        {!storage.persisted && <button className="button secondary" onClick={async () => { const persisted = await requestPersistentStorage(); setStorage((value) => ({ ...value, persisted })); setMessage(persisted ? '已加强本地保存。' : '浏览器暂未开启此功能，请定期备份。') }}><Database />加强本地保存</button>}
      </section>
      <section className="settings-section backup-grid">
        <div><div className="settings-heading"><Download /><div><h2>导出备份</h2><p>保存全部领域、知识和关联。更换设备或清除浏览器数据前，请先导出。</p></div></div><button className="button primary" onClick={exportData}>导出备份</button>{(message || error) && <p role="alert" className={error ? 'form-error section-feedback' : 'success-message section-feedback'}>{error || message}</p>}</div>
        <div><div className="settings-heading"><Upload /><div><h2>恢复备份</h2><p>确认后将替换当前数据。</p></div></div><input ref={fileInput} className="sr-only" type="file" accept="application/json,.json" onChange={(event) => chooseBackup(event.target.files?.[0])} /><button className="button secondary" onClick={() => fileInput.current?.click()}>选择备份文件</button></div>
      </section>
      {pending && <section className="restore-summary"><h2>确认恢复这个备份？</h2><p>包含 {pending.domains.length} 个领域、{pending.knowledgeItems.length} 个知识点、{pending.supplements.length} 条补充和 {pending.links.length} 条关联。</p><strong>恢复将替换当前浏览器中的全部知识数据。</strong><div className="form-actions"><button className="button ghost" onClick={() => setPending(null)}>取消</button><button className="button primary" onClick={restore}>确认恢复</button></div></section>}
      <section className="settings-section danger-zone">
        <div className="settings-heading"><RefreshCcw /><div><h2>重新开始</h2><p>可清空全部知识，或重新载入可编辑演示数据。</p></div></div>
        <div className="danger-actions"><ResetAction label="清空所有数据" onConfirm={async () => { await Promise.all([db.domains.clear(), db.knowledgeItems.clear(), db.supplements.clear(), db.links.clear()]); setMessage('知识数据已清空，个人资料仍保留。') }} /><ResetAction label="重新载入演示数据" onConfirm={async () => { await loadDemoData(); setMessage('演示数据已重新载入。') }} /></div>
      </section>
    </div>
  )
}

function ResetAction({ label, onConfirm }: { label: string; onConfirm: () => Promise<void> }) {
  const [typed, setTyped] = useState('')
  return <AlertDialog.Root onOpenChange={(open) => !open && setTyped('')}><AlertDialog.Trigger className="button ghost danger">{label}</AlertDialog.Trigger><AlertDialog.Portal><AlertDialog.Overlay className="dialog-overlay" /><AlertDialog.Content className="alert-content"><AlertDialog.Title>{label}？</AlertDialog.Title><AlertDialog.Description>此操作无法撤销。建议先导出备份。请输入“确认”继续。</AlertDialog.Description><input value={typed} onChange={(event) => setTyped(event.target.value)} placeholder="输入：确认" /><div className="form-actions"><AlertDialog.Cancel className="button ghost">取消</AlertDialog.Cancel><AlertDialog.Action className="button danger-fill" disabled={typed !== '确认'} onClick={onConfirm}>确认执行</AlertDialog.Action></div></AlertDialog.Content></AlertDialog.Portal></AlertDialog.Root>
}

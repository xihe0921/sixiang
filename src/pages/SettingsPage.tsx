import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { Database, Download, HardDrive, RefreshCcw, ShieldCheck, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { db } from '../db/database'
import { loadDemoData } from '../db/seed'
import { useKnowledgeData } from '../hooks/useKnowledgeData'
import { createBackup, downloadBackup, parseBackup, restoreBackup } from '../services/backupService'
import { getStorageStatus, requestPersistentStorage, type StorageStatus } from '../services/storageService'
import type { ZhiyuBackup } from '../types'

const formatBytes = (value: number | null) => value === null ? '浏览器未提供' : value < 1024 * 1024 ? `${Math.round(value / 1024)} KB` : `${(value / 1024 / 1024).toFixed(1)} MB`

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
      <header className="page-title"><p className="eyebrow">数据与设置</p><h1>把知识握在自己手里</h1><p>没有账号，也没有云端副本。备份是长期使用最重要的习惯。</p></header>
      <div className="local-notice"><ShieldCheck /><div><strong>当前知识库保存在这台设备的当前浏览器中</strong><p>更换设备、清除网站数据或重装浏览器前，请先导出备份。</p></div></div>
      {(message || error) && <p role="alert" className={error ? 'form-error settings-alert' : 'success-message'}>{error || message}</p>}
      <section className="settings-section">
        <div className="settings-heading"><HardDrive /><div><h2>存储状态</h2><p>浏览器本地数据库，不产生服务器费用。</p></div></div>
        <dl className="status-grid">
          <div><dt>数据库版本</dt><dd>1</dd></div><div><dt>知识点</dt><dd>{data.items.length}</dd></div>
          <div><dt>已用空间（估算）</dt><dd>{formatBytes(storage.usage)}</dd></div><div><dt>可用配额（估算）</dt><dd>{formatBytes(storage.quota)}</dd></div>
          <div><dt>持久化存储</dt><dd>{storage.persisted === null ? '未检测' : storage.persisted ? '已获得' : '尚未获得'}</dd></div><div><dt>上次备份</dt><dd>{data.profile?.lastBackupAt ? new Date(data.profile.lastBackupAt).toLocaleString('zh-CN') : '从未备份'}</dd></div>
        </dl>
        {!storage.persisted && <button className="button secondary" onClick={async () => { const persisted = await requestPersistentStorage(); setStorage((value) => ({ ...value, persisted })); setMessage(persisted ? '浏览器已授予持久化存储。' : '浏览器暂未授予；数据仍会正常保存，请定期备份。') }}><Database />请求持久化存储</button>}
      </section>
      <section className="settings-section backup-grid">
        <div><div className="settings-heading"><Download /><div><h2>导出完整备份</h2><p>生成 UTF-8 JSON，包含资料、领域、知识、补充和关联。</p></div></div><button className="button primary" onClick={exportData}>导出 JSON 备份</button></div>
        <div><div className="settings-heading"><Upload /><div><h2>从备份恢复</h2><p>先完整校验并显示摘要；确认后才会替换当前数据。</p></div></div><input ref={fileInput} className="sr-only" type="file" accept="application/json,.json" onChange={(event) => chooseBackup(event.target.files?.[0])} /><button className="button secondary" onClick={() => fileInput.current?.click()}>选择备份文件</button></div>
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

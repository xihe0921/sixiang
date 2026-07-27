import { useState, type FormEvent } from 'react'
import { ArrowRight, Database, Feather, Network } from 'lucide-react'
import { initializeProfile } from '../db/seed'

export function OnboardingPage() {
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const finish = async (withExamples: boolean) => {
    try { await initializeProfile(name, bio, withExamples) }
    catch { setError('初始化失败，请确认浏览器允许使用本地存储。') }
  }
  const submit = (event: FormEvent) => { event.preventDefault(); if (name.trim()) setStep(1) }
  return (
    <main className="onboarding">
      <div className="onboarding-wordmark"><span>思</span>思享 <small>WHAT HAVE YOU LEARNED?</small></div>
      <section className="onboarding-panel">
        {step === 0 ? <>
          <p className="eyebrow">一处属于你的认知空间</p>
          <h1>让理解留下来，<br />也让它继续生长。</h1>
          <p className="lead">保存的不是链接，而是你已经形成、仍会继续补充的理解。</p>
          <form className="onboarding-form" onSubmit={submit}>
            <label>怎么称呼你？<input autoFocus value={name} onChange={(event) => setName(event.target.value)} maxLength={30} placeholder="你的名字" required /></label>
            <label>一句话介绍自己 <small>选填</small><input value={bio} onChange={(event) => setBio(event.target.value)} maxLength={120} placeholder="例如：正在学习经济学，也喜欢做小工具" /></label>
            <button className="button primary large">继续 <ArrowRight /></button>
          </form>
        </> : <>
          <p className="eyebrow">选择开始方式</p>
          <h1>从一张白纸，<br />或一座小花园开始。</h1>
          <div className="start-options">
            <button onClick={() => finish(true)}><span><Network /></span><strong>载入可编辑示例</strong><p>用三个领域和五个知识点，立即看懂思享如何工作。</p><em>推荐第一次使用</em></button>
            <button onClick={() => finish(false)}><span><Feather /></span><strong>从空白开始</strong><p>只创建你的资料，随后亲手建立第一个领域。</p></button>
          </div>
          <button className="text-button" onClick={() => setStep(0)}>返回修改资料</button>
        </>}
        {error && <p className="form-error" role="alert">{error}</p>}
      </section>
      <footer className="onboarding-note"><Database />数据仅保存在这台设备的当前浏览器中。你可以随时导出完整备份。</footer>
    </main>
  )
}

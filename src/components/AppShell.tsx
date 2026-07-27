import { BookOpen, Home, Menu, Plus, Search, Settings, X } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useKnowledgeData } from '../hooks/useKnowledgeData'
import { searchKnowledge } from '../services/searchService'
import { KnowledgeForm } from './KnowledgeForm'

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const data = useKnowledgeData()
  const location = useLocation()

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => setMobileOpen(false), [location.pathname])

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="brand-row">
          <Link to="/" className="brand"><span className="brand-mark">思</span><span>思享<small>WHAT HAVE YOU LEARNED?</small></span></Link>
          <button className="icon-button mobile-only" onClick={() => setMobileOpen(false)} aria-label="关闭导航"><X /></button>
        </div>
        <nav aria-label="主导航">
          <NavLink to="/" end><Home />总览</NavLink>
          <div className="nav-heading">知识领域</div>
          {data?.domains.map((domain) => (
            <NavLink to={`/domain/${domain.id}`} key={domain.id}>
              <span className="domain-dot" style={{ background: domain.color }} />{domain.name}
            </NavLink>
          ))}
          {!data?.domains.length && <p className="nav-empty">还没有领域</p>}
        </nav>
        <div className="sidebar-bottom">
          <NavLink to="/settings"><Settings />数据与设置</NavLink>
          <p>知识保存在当前浏览器</p>
        </div>
      </aside>
      <main className="main-column">
        <header className="topbar">
          <button className="icon-button mobile-only" onClick={() => setMobileOpen(true)} aria-label="打开导航"><Menu /></button>
          <button className="search-trigger" onClick={() => setSearchOpen(true)}><Search />搜索知识 <kbd>Ctrl K</kbd></button>
          <button className="button primary" onClick={() => setCreateOpen(true)} disabled={!data?.domains.length}><Plus />新建知识</button>
        </header>
        <div className="page-frame">{children}</div>
      </main>
      {searchOpen && data && <SearchOverlay onClose={() => setSearchOpen(false)} data={data} />}
      {createOpen && data?.domains.length ? <KnowledgeForm domains={data.domains} onClose={() => setCreateOpen(false)} /> : null}
    </div>
  )
}

function SearchOverlay({ onClose, data }: { onClose: () => void; data: NonNullable<ReturnType<typeof useKnowledgeData>> }) {
  const [query, setQuery] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const results = searchKnowledge(query, data.items, data.domains)
  useEffect(() => input.current?.focus(), [])
  return (
    <div className="overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="search-dialog" role="dialog" aria-modal="true" aria-label="搜索知识">
        <div className="search-input"><Search /><input ref={input} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索名称、理解、例子或来源…" /><button className="icon-button" onClick={onClose} aria-label="关闭"><X /></button></div>
        <div className="search-results">
          {!query && <div className="search-hint">输入一个词，找回你曾经形成的理解。</div>}
          {query && !results.length && <div className="search-hint"><BookOpen />没有找到“{query}”<small>试试更短的关键词</small></div>}
          {results.map((result) => <button key={result.item.id} onClick={() => { navigate(`/domain/${result.item.domainId}?item=${result.item.id}`); onClose() }}>
            <span>{result.item.title}<small>{result.domain?.name}</small></span><em>{result.excerpt}</em>
          </button>)}
        </div>
      </section>
    </div>
  )
}

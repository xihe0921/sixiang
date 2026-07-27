import * as Dialog from '@radix-ui/react-dialog'
import { BookOpen, ChevronLeft, ChevronRight, Home, Menu, Plus, Search, Settings, X } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useKnowledgeData } from '../hooks/useKnowledgeData'
import { searchKnowledge } from '../services/searchService'
import { DomainForm } from './DomainForm'
import { KnowledgeForm } from './KnowledgeForm'

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [domainOpen, setDomainOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sixiang-sidebar-collapsed') === 'true')
  const data = useKnowledgeData()
  const location = useLocation()
  const navigate = useNavigate()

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
  const toggleCollapsed = () => {
    const next = !collapsed
    setCollapsed(next)
    localStorage.setItem('sixiang-sidebar-collapsed', String(next))
  }

  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="brand-row">
          <Link to="/" className="brand" aria-label="思享首页"><span className="brand-mark"><i /><i /></span><span>思享</span></Link>
          <button className="icon-button mobile-only" onClick={() => setMobileOpen(false)} aria-label="关闭导航"><X /></button>
          <button className="icon-button collapse-button" onClick={toggleCollapsed} aria-label={collapsed ? '展开导航' : '折叠导航'} title={collapsed ? '展开导航' : '折叠导航'}>{collapsed ? <ChevronRight /> : <ChevronLeft />}</button>
        </div>
        <nav aria-label="主导航">
          <NavLink to="/" end aria-label="总览" title="总览"><Home /><span>总览</span></NavLink>
          <div className="nav-heading">领域</div>
          {data?.domains.map((domain) => (
            <NavLink to={`/domain/${domain.id}`} key={domain.id} aria-label={domain.name} title={domain.name}>
              <span className="domain-dot" style={{ background: domain.color }} /><span>{domain.name}</span>
            </NavLink>
          ))}
          {!data?.domains.length && <p className="nav-empty">还没有领域</p>}
        </nav>
        <div className="sidebar-bottom">
          <NavLink to="/settings" aria-label="数据与设置" title="数据与设置"><Settings /><span>数据与设置</span></NavLink>
        </div>
      </aside>
      <main className="main-column">
        <header className="topbar">
          <button className="icon-button mobile-only" onClick={() => setMobileOpen(true)} aria-label="打开导航"><Menu /></button>
          <button className="search-trigger" onClick={() => setSearchOpen(true)}><Search />搜索知识 <kbd>Ctrl K</kbd></button>
          <button className="button secondary topbar-domain-button" onClick={() => setDomainOpen(true)}><Plus />新建领域</button>
          <button className="button primary" onClick={() => setCreateOpen(true)} disabled={!data?.domains.length}><Plus />新建知识</button>
        </header>
        <div className="page-frame">{children}</div>
      </main>
      {searchOpen && data && <SearchOverlay onClose={() => setSearchOpen(false)} data={data} />}
      {domainOpen && <DomainForm onClose={() => setDomainOpen(false)} onSaved={(domain) => navigate(`/domain/${domain.id}`)} />}
      {createOpen && data?.domains.length ? <KnowledgeForm domains={data.domains} onClose={() => setCreateOpen(false)} onSaved={(item) => navigate(`/domain/${item.domainId}?item=${item.id}`)} /> : null}
    </div>
  )
}

function SearchOverlay({ onClose, data }: { onClose: () => void; data: NonNullable<ReturnType<typeof useKnowledgeData>> }) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const results = searchKnowledge(query, data.items, data.domains)
  useEffect(() => input.current?.focus(), [])
  useEffect(() => setActiveIndex(0), [query])
  const openResult = (index: number) => {
    const result = results[index]
    if (!result) return
    navigate(`/domain/${result.item.domainId}?item=${result.item.id}&locate=1`)
    onClose()
  }
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="search-dialog" aria-label="搜索知识" onOpenAutoFocus={(event) => { event.preventDefault(); input.current?.focus() }} onKeyDown={(event) => {
          if (event.key === 'ArrowDown') { event.preventDefault(); setActiveIndex((value) => Math.min(results.length - 1, value + 1)) }
          if (event.key === 'ArrowUp') { event.preventDefault(); setActiveIndex((value) => Math.max(0, value - 1)) }
          if (event.key === 'Enter' && results.length) { event.preventDefault(); openResult(activeIndex) }
        }}>
          <Dialog.Title className="sr-only">搜索知识</Dialog.Title>
          <Dialog.Description className="sr-only">输入关键词，在全部领域中查找知识点。</Dialog.Description>
          <div className="search-input"><Search /><input ref={input} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索知识…" /><Dialog.Close className="icon-button" aria-label="关闭"><X /></Dialog.Close></div>
          <div className="search-results">
            {!query && <div className="search-hint">输入关键词</div>}
            {query && !results.length && <div className="search-hint"><BookOpen />没有找到“{query}”<small>试试更短的关键词</small></div>}
            {results.map((result, index) => <button className={index === activeIndex ? 'active' : ''} aria-selected={index === activeIndex} key={result.item.id} onMouseEnter={() => setActiveIndex(index)} onClick={() => openResult(index)}>
              <span>{result.item.title}<small>{result.domain?.name}</small></span><em>{result.excerpt}</em>
            </button>)}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

import * as Dialog from '@radix-ui/react-dialog'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { BookOpen, ChevronDown, ChevronLeft, ChevronRight, Home, Inbox, Menu, Plus, Search, Settings, X } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useKnowledgeData } from '../hooks/useKnowledgeData'
import { isDomainRoute } from '../routing/pageRoutes'
import { searchKnowledge } from '../services/searchService'
import { DomainForm } from './DomainForm'
import { KnowledgeForm } from './KnowledgeForm'
import { knowledgeItemPath } from '../routing/knowledgeRoutes'

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [domainOpen, setDomainOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sixiang-sidebar-collapsed') === 'true')
  const sidebarRef = useRef<HTMLElement>(null)
  const data = useKnowledgeData()
  const location = useLocation()
  const navigate = useNavigate()
  const domainPage = isDomainRoute(location.pathname)
  const inboxCount = data?.items.filter((item) => item.domainId === null).length ?? 0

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
  useEffect(() => {
    if (!mobileOpen) return
    const drawer = sidebarRef.current
    const focusable = () => [...(drawer?.querySelectorAll<HTMLElement>('a, button:not([disabled])') ?? [])]
    focusable()[0]?.focus()
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMobileOpen(false); return }
      if (event.key !== 'Tab') return
      const controls = focusable()
      if (!controls.length) return
      const first = controls[0]
      const last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [mobileOpen])
  const toggleCollapsed = () => {
    const next = !collapsed
    setCollapsed(next)
    localStorage.setItem('sixiang-sidebar-collapsed', String(next))
  }

  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <aside ref={sidebarRef} className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`} role={mobileOpen ? 'dialog' : undefined} aria-modal={mobileOpen || undefined} aria-label={mobileOpen ? '主导航' : undefined}>
        <div className="brand-row">
          <Link to="/" className="brand" aria-label="思享首页"><span className="brand-logo-frame"><img className="brand-logo" src="/sixiang-logo.png" alt="思享" /></span></Link>
          <button className="icon-button mobile-only" onClick={() => setMobileOpen(false)} aria-label="关闭导航"><X /></button>
          <button className="icon-button collapse-button" onClick={toggleCollapsed} aria-label={collapsed ? '展开导航' : '折叠导航'} title={collapsed ? '展开导航' : '折叠导航'}>{collapsed ? <ChevronRight /> : <ChevronLeft />}</button>
        </div>
        <nav aria-label="主导航">
          <NavLink to="/" end aria-label="总览" title="总览"><Home /><span>总览</span></NavLink>
          {inboxCount > 0 && <NavLink to="/inbox" aria-label={`待归类 ${inboxCount}`} title="待归类"><Inbox /><span>待归类 <small>{inboxCount}</small></span></NavLink>}
          <div className="nav-heading">领域</div>
          {data?.domains.map((domain) => (
            <NavLink to={`/domain/${domain.id}`} key={domain.id} aria-label={domain.name} title={domain.name}>
              <span className="domain-dot" style={{ background: domain.color }} /><span>{domain.name}</span>
            </NavLink>
          ))}
          <button className="nav-add-domain" onClick={() => setDomainOpen(true)}><Plus /><span>{data?.domains.length ? '添加领域' : '创建第一个领域'}</span></button>
        </nav>
        <div className="sidebar-bottom">
          <NavLink to="/settings" aria-label="数据与设置" title="数据与设置"><Settings /><span>数据与设置</span></NavLink>
        </div>
      </aside>
      {mobileOpen && <button className="drawer-scrim" aria-label="关闭导航" onClick={() => setMobileOpen(false)} />}
      <main className="main-column">
        <header className={`topbar${domainPage ? ' domain-page-topbar' : ''}`}>
          <button className="icon-button mobile-only" onClick={() => setMobileOpen(true)} aria-label="打开导航"><Menu /></button>
          {!domainPage && <>
            <button className="search-trigger" onClick={() => setSearchOpen(true)}><Search />搜索知识 <kbd>Ctrl K</kbd></button>
            <button className="button secondary topbar-domain-button" onClick={() => setDomainOpen(true)}><Plus />新建领域</button>
            <span className="topbar-create-desktop"><button className="button primary" onClick={() => setCreateOpen(true)}><Plus />新建知识</button></span>
            <DropdownMenu.Root>
              <DropdownMenu.Trigger className="button primary topbar-create-mobile" aria-label="新建"><Plus /><span>新建</span><ChevronDown /></DropdownMenu.Trigger>
              <DropdownMenu.Portal><DropdownMenu.Content className="create-menu" align="end">
                <DropdownMenu.Item onSelect={() => setCreateOpen(true)}>新建知识</DropdownMenu.Item>
                <DropdownMenu.Item onSelect={() => setDomainOpen(true)}>新建领域</DropdownMenu.Item>
              </DropdownMenu.Content></DropdownMenu.Portal>
            </DropdownMenu.Root>
          </>}
        </header>
        <div className="page-frame">{children}</div>
      </main>
      {searchOpen && data && <SearchOverlay onClose={() => setSearchOpen(false)} data={data} />}
      {domainOpen && <DomainForm onClose={() => setDomainOpen(false)} onSaved={(domain) => navigate(`/domain/${domain.id}`)} />}
      {createOpen && data ? <KnowledgeForm domains={data.domains} defaultDomainId={null} onClose={() => setCreateOpen(false)} onSaved={(item) => navigate(knowledgeItemPath(item))} /> : null}
    </div>
  )
}

function SearchOverlay({ onClose, data }: { onClose: () => void; data: NonNullable<ReturnType<typeof useKnowledgeData>> }) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const results = searchKnowledge(query, data.items, data.domains)
  const recent = [...data.items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5)
  useEffect(() => input.current?.focus(), [])
  useEffect(() => setActiveIndex(0), [query])
  const openResult = (index: number) => {
    const result = results[index]
    if (!result) return
    navigate(knowledgeItemPath(result.item, true))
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
          <div className="search-input"><Search /><Dialog.Close className="icon-button" aria-label="关闭"><X /></Dialog.Close><input ref={input} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索知识…" /></div>
          <div className="search-results">
            {!query && <div className="search-recent"><h2>最近更新</h2>{recent.map((item) => <button key={item.id} onClick={() => { navigate(knowledgeItemPath(item)); onClose() }}><span>{item.title}</span><small>{data.domains.find((domain) => domain.id === item.domainId)?.name ?? '待归类'}</small></button>)}</div>}
            {query && !results.length && <div className="search-hint"><BookOpen />没有找到“{query}”<small>试试更短的关键词</small></div>}
            {results.map((result, index) => <button className={index === activeIndex ? 'active' : ''} aria-selected={index === activeIndex} key={result.item.id} onMouseEnter={() => setActiveIndex(index)} onClick={() => openResult(index)}>
              <span>{result.item.title}<small>{result.domain?.name}</small></span><em>{result.excerpt}</em>
            </button>)}
          </div>
          <footer className="search-keys"><span>↑↓ 选择</span><span>Enter 打开</span><span>Esc 关闭</span></footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

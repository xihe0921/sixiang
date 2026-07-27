import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db/database'
import { AppShell } from './components/AppShell'
import { OnboardingPage } from './pages/OnboardingPage'
import { HomePage } from './pages/HomePage'
import { DomainPage } from './pages/DomainPage'
import { SettingsPage } from './pages/SettingsPage'
import { InboxPage } from './pages/InboxPage'

export default function App() {
  const profile = useLiveQuery(async () => (await db.profiles.get('local')) ?? null)
  if (profile === undefined) return <div className="boot">正在打开你的知识空间…</div>

  return (
    <BrowserRouter>
      {!profile ? <OnboardingPage /> : (
        <AppShell>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/domain/:domainId" element={<DomainPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/inbox" element={<InboxPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      )}
    </BrowserRouter>
  )
}

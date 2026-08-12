import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/app-shell'
import { AppStateProvider } from './state/app-state'
import { HomePage, LearnPage, ParentPage, ReviewPage, StickersPage } from './pages'

export default function App() {
  return (
    <AppStateProvider>
      <HashRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/learn/:week/:day" element={<LearnPage />} />
            <Route path="/review/:week" element={<ReviewPage />} />
            <Route path="/stickers" element={<StickersPage />} />
            <Route path="/parent" element={<ParentPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </HashRouter>
    </AppStateProvider>
  )
}

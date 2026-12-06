import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { BrandTransitionProvider } from './context/BrandTransitionProvider'
import { AuthProvider } from './context/AuthProvider'
import { WeatherProvider } from './context/WeatherProvider'
import { useAuth } from './context/auth'
import { AppShell } from './components/AppShell'
import { CursorMotion } from './components/CursorMotion'
import { SmoothScroll } from './components/SmoothScroll'
import { AuthPage } from './pages/AuthPage'
import { HomePage } from './pages/HomePage'
import { PracticePage } from './pages/PracticePage'
import { PracticeSessionPage } from './pages/PracticeSessionPage'
import { HistoryPage } from './pages/HistoryPage'
import { AskPage } from './pages/AskPage'
import { QiblahPage } from './pages/QiblahPage'

function RequireAuth({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <BrandTransitionProvider>
      <WeatherProvider>
        <AuthProvider>
          <BrowserRouter>
            <CursorMotion />
            <SmoothScroll />
            <Routes>
              <Route path="/login" element={<AuthPage />} />
              <Route
                element={
                  <RequireAuth>
                    <AppShell />
                  </RequireAuth>
                }
              >
                <Route index element={<HomePage />} />
                <Route path="practice" element={<PracticePage />} />
                <Route path="practice/:prayerId" element={<PracticeSessionPage />} />
                <Route path="history" element={<HistoryPage />} />
                <Route path="ask" element={<AskPage />} />
                <Route path="qiblah" element={<QiblahPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </WeatherProvider>
    </BrandTransitionProvider>
  )
}

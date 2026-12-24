import type { ReactNode } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { AuthProvider } from './context/AuthContext'
import { Navbar } from './components/layout/Navbar'
import { Footer } from './components/layout/Footer'
import { FeltBackground } from './components/brand/Brand'
import { EventGate } from './components/layout/EventGate'
import { OrganiserRoute, ProtectedRoute } from './components/layout/ProtectedRoute'
import { LandingPage } from './pages/LandingPage'
import { AuthPage } from './pages/AuthPage'
import { RegisterPage } from './pages/RegisterPage'
import { PaymentPage } from './pages/PaymentPage'
import { AssessmentPage } from './pages/AssessmentPage'
import { ResultsPage } from './pages/ResultsPage'
import { DashboardPage } from './pages/DashboardPage'
import { FeedbackPage } from './pages/FeedbackPage'
import { PrivacyCodePage } from './pages/PrivacyCodePage'
import { AdminLayout } from './pages/admin/AdminLayout'
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage'
import { AdminParticipantsPage } from './pages/admin/AdminParticipantsPage'
import { AdminMatchingPage } from './pages/admin/AdminMatchingPage'
import { AdminPrintPage } from './pages/admin/AdminPrintPage'
import { AdminAuditFeedbackPage } from './pages/admin/AdminAuditFeedbackPage'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <EventGate>
          <div className="min-h-screen flex flex-col text-ink">
            <FeltBackground />
            <div className="w-full max-w-[1240px] mx-auto px-2 sm:px-5 lg:px-8 pt-2 sm:pt-5 flex-1 flex flex-col">
              <Navbar />
              <PageSheet>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/privacy" element={<PrivacyCodePage />} />
                <Route
                  path="/register"
                  element={
                    <ProtectedRoute>
                      <RegisterPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/payment"
                  element={
                    <ProtectedRoute step="assessed">
                      <PaymentPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/assessment"
                  element={
                    <ProtectedRoute step="answering">
                      <AssessmentPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/results"
                  element={
                    <ProtectedRoute step="paid">
                      <ResultsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute step="paid">
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/feedback"
                  element={
                    <ProtectedRoute step="paid">
                      <FeedbackPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <OrganiserRoute>
                      <AdminLayout />
                    </OrganiserRoute>
                  }
                >
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="participants" element={<AdminParticipantsPage />} />
                  <Route path="matching" element={<AdminMatchingPage />} />
                  <Route path="print" element={<AdminPrintPage />} />
                  <Route path="audit-feedback" element={<AdminAuditFeedbackPage />} />
                </Route>
              </Routes>
              </PageSheet>
            </div>
            <Footer />
          </div>
          </EventGate>
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  )
}

/** Every page but the landing page sits on one pale sheet; the landing page lays out its own panels over the felt. */
function PageSheet({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  if (pathname === '/') return <main className="flex-1">{children}</main>
  return (
    <main className="sheet frame border-t-0 flex-1 mb-2 sm:mb-5">
      {children}
    </main>
  )
}

export default App

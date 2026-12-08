import { Link, Outlet, useLocation } from 'react-router-dom'
import { BarChart3, ClipboardList, Printer, Sliders, Users } from 'lucide-react'
import { EVENT_NAME } from '../../components/brand/Brand'

const ADMIN_TABS = [
  { to: '/admin', label: 'Overview & Config', icon: BarChart3 },
  { to: '/admin/participants', label: 'Participants & Exclusions', icon: Users },
  { to: '/admin/matching', label: 'Matching Control', icon: Sliders },
  { to: '/admin/print', label: 'Print Cards & Tables', icon: Printer },
  { to: '/admin/audit-feedback', label: 'Feedback & Audit', icon: ClipboardList },
]

export function AdminLayout() {
  const location = useLocation()
  return (
    <div>
      <div className="no-print border-b border-line px-4 sm:px-8 pt-8 pb-0">
        <h1 className="font-display text-3xl font-medium text-ink">{EVENT_NAME} · Organiser</h1>
        <p className="text-sm text-ink/65 mt-1">Registrations, seating, print cards and feedback for the night.</p>
        <nav className="flex gap-1 overflow-x-auto mt-6 -mb-px" aria-label="Admin sections">
          {ADMIN_TABS.map((tab) => {
            const active = location.pathname === tab.to
            return (
              <Link
                key={tab.to}
                to={tab.to}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-[13px] whitespace-nowrap border-b-2 transition-colors ${
                  active
                    ? 'border-ink text-ink font-medium'
                    : 'border-transparent text-ink/60 hover:text-ink hover:border-line'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </Link>
            )
          })}
        </nav>
      </div>
      <div className="px-4 sm:px-8 py-8 space-y-6">
        <Outlet />
      </div>
    </div>
  )
}

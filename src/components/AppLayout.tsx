import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { cn } from '@/lib/utils'
import { Brain, LayoutDashboard, Utensils, Lightbulb, ChartBar as BarChart3, MessageCircle, Bell, User, Moon, Sun } from 'lucide-react'

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/food', icon: Utensils, label: 'Food' },
  { to: '/insights', icon: Lightbulb, label: 'Insights' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/chat', icon: MessageCircle, label: 'Chat' },
  { to: '/notifications', icon: Bell, label: 'Alerts' },
  { to: '/profile', icon: User, label: 'Profile' },
]

export default function AppLayout() {
  const { user } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()

  if (!user) return null

  return (
    <div className={cn('min-h-screen', theme === 'dark' ? 'bg-surface-950' : 'bg-surface-50')}>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 bg-surface-900/80 backdrop-blur-xl border-r border-surface-700/50 flex-col z-30">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center shadow-lg shadow-primary-600/30">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">NeuroMet</h1>
            <p className="text-surface-400 text-xs">AI Health</p>
          </div>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {NAV_ITEMS.map(item => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => cn('flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all', isActive ? 'bg-primary-600/10 text-primary-400 border border-primary-500/20' : 'text-surface-400 hover:bg-surface-800/50 hover:text-surface-200')}>
              <item.icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-surface-700/50">
          <button onClick={toggleTheme} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-surface-400 hover:bg-surface-800/50 hover:text-surface-200 transition-all">
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="md:ml-64 min-h-screen pb-20 md:pb-0">
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface-900/90 backdrop-blur-xl border-t border-surface-700/50 z-30">
        <div className="flex items-center justify-around py-2">
          {NAV_ITEMS.slice(0, 5).map(item => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => cn('flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-xs transition-all', isActive ? 'text-primary-400' : 'text-surface-500')}>
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

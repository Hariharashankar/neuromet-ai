import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import type { AppNotification } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Bell, Check, TriangleAlert as AlertTriangle, Info, Lightbulb, BellOff } from 'lucide-react'

const TYPE_STYLES = {
  alert: { icon: AlertTriangle, color: 'text-warning-500', bg: 'bg-warning-500/10' },
  info: { icon: Info, color: 'text-primary-400', bg: 'bg-primary-600/10' },
  suggestion: { icon: Lightbulb, color: 'text-accent-400', bg: 'bg-accent-600/10' },
}

export default function NotificationsPage() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [loading, setLoading] = useState(true)

  const fetchNotifications = useCallback(async () => {
    if (!user) return
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30)
    if (data) setNotifications(data)
    setLoading(false)
  }, [user])

  useEffect(() => { fetchNotifications() }, [fetchNotifications])

  const markAsRead = async (id: string) => {
    await supabase.from('notifications').update({ read: true }).eq('id', id)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }

  const markAllRead = async () => {
    if (!user) return
    await supabase.from('notifications').update({ read: true }).eq('user_id', user.id).eq('read', false)
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Notifications</h1>
          <p className="text-surface-400 text-sm">{unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="px-4 py-2 bg-surface-700/50 text-surface-300 rounded-xl font-medium flex items-center gap-2 hover:bg-surface-700 transition-all text-sm">
            <Check className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-surface-800/50 backdrop-blur-sm rounded-2xl p-8 border border-surface-700/50 text-center">
          <BellOff className="w-12 h-12 text-surface-600 mx-auto mb-3" />
          <p className="text-surface-400">No notifications yet</p>
          <p className="text-surface-500 text-sm">Alerts and suggestions will appear here</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(notif => {
            const style = TYPE_STYLES[notif.type as keyof typeof TYPE_STYLES] || TYPE_STYLES.info
            return (
              <div key={notif.id} onClick={() => !notif.read && markAsRead(notif.id)} className={cn('bg-surface-800/50 backdrop-blur-sm rounded-2xl p-4 border transition-all cursor-pointer', notif.read ? 'border-surface-700/30 opacity-70' : 'border-surface-700/50 hover:border-surface-600/50')}>
                <div className="flex items-start gap-3">
                  <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', style.bg)}>
                    <style.icon className={cn('w-5 h-5', style.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className={cn('font-medium text-sm', notif.read ? 'text-surface-300' : 'text-white')}>{notif.title}</p>
                      {!notif.read && <span className="w-2 h-2 bg-primary-400 rounded-full" />}
                    </div>
                    <p className="text-surface-400 text-sm">{notif.message}</p>
                    <p className="text-surface-500 text-xs mt-1">{new Date(notif.created_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

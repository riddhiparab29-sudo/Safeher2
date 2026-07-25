import { Bell, Menu, Moon, Sun, LogOut, Search } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/context/ToastContext';
import type { AppNotification } from '@/lib/supabase';
import { useEffect } from 'react';

export function Navbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { theme, toggleTheme } = useTheme();
  const { profile, signOut, session } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    if (!session?.user) return;
    supabase
      .from('notifications')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })
      .limit(10)
      .then(({ data }) => setNotifications((data as AppNotification[]) ?? []));
  }, [session?.user]);

  const unread = notifications.filter((n) => !n.read).length;

  const markAllRead = async () => {
    if (!session?.user) return;
    await supabase.from('notifications').update({ read: true }).eq('user_id', session.user.id).eq('read', false);
    setNotifications((n) => n.map((x) => ({ ...x, read: true })));
  };

  const handleSignOut = async () => {
    await signOut();
    toast('Signed out', 'info');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-slate-200/70 bg-white/70 px-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/60 md:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden">
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden items-center gap-2 rounded-2xl bg-slate-100/70 px-3 py-2 dark:bg-slate-800/60 md:flex">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            placeholder="Search SafeHer..."
            className="w-48 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="rounded-xl p-2.5 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Toggle theme"
        >
          <AnimatePresence mode="wait">
            {theme === 'light' ? (
              <motion.div key="moon" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                <Moon className="h-5 w-5" />
              </motion.div>
            ) : (
              <motion.div key="sun" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
                <Sun className="h-5 w-5" />
              </motion.div>
            )}
          </AnimatePresence>
        </button>

        <div className="relative">
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative rounded-xl p-2.5 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </button>
          <AnimatePresence>
            {notifOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="glass-card absolute right-0 top-12 z-50 w-80 p-3"
                >
                  <div className="mb-2 flex items-center justify-between px-2">
                    <p className="text-sm font-bold">Notifications</p>
                    <button onClick={markAllRead} className="text-xs text-violet-600 hover:underline">
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 space-y-1 overflow-y-auto">
                    {notifications.length === 0 && (
                      <p className="px-2 py-6 text-center text-sm text-slate-400">No notifications yet</p>
                    )}
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-xl p-3 ${n.read ? '' : 'bg-violet-50 dark:bg-violet-500/10'}`}
                      >
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{n.title}</p>
                        {n.message && <p className="text-xs text-slate-500 dark:text-slate-400">{n.message}</p>}
                      </div>
                    ))}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-slate-100/70 py-1.5 pl-1.5 pr-3 dark:bg-slate-800/60">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-sm font-bold text-white">
            {(profile?.full_name?.[0] ?? 'U').toUpperCase()}
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold leading-tight text-slate-800 dark:text-slate-100">
              {profile?.full_name ?? 'User'}
            </p>
            <p className="text-[10px] text-slate-400">{profile?.role === 'admin' ? 'Administrator' : 'Member'}</p>
          </div>
        </div>

        <button
          onClick={handleSignOut}
          className="rounded-xl p-2.5 text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-rose-500/10"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}

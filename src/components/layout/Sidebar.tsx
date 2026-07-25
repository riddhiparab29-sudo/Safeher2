import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Siren,
  Bot,
  Map,
  FilePlus,
  MapPin,
  Phone,
  BarChart3,
  User,
  ShieldCheck,
  Shield,
  Home,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const navItems = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/sos', label: 'Smart SOS', icon: Siren },
  { to: '/app/assistant', label: 'AI Assistant', icon: Bot },
  { to: '/app/safe-route', label: 'Safe Route', icon: Map },
  { to: '/app/report', label: 'Report Incident', icon: FilePlus },
  { to: '/app/community-map', label: 'Safety Map', icon: MapPin },
  { to: '/app/contacts', label: 'Emergency Contacts', icon: Phone },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/app/profile', label: 'Profile', icon: User },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { profile } = useAuth();
  const location = useLocation();
  const items = profile?.role === 'admin' ? [...navItems, { to: '/app/admin', label: 'Admin Panel', icon: Shield }] : navItems;

  return (
    <aside className="flex h-full w-64 flex-col gap-2 border-r border-slate-200/70 bg-white/60 p-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/60">
      <div className="mb-6 flex items-center gap-2 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 shadow-lg shadow-violet-500/30">
          <ShieldCheck className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">SafeHer</p>
          <p className="text-[10px] uppercase tracking-widest text-violet-500">Safety First</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        <NavLink to="/" onClick={onNavigate} className="mb-1">
          <div className="nav-link flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-violet-50 dark:hover:bg-violet-500/10">
            <Home className="h-5 w-5" /> <span>Home</span>
          </div>
        </NavLink>
        {items.map((item) => {
          const active = location.pathname === item.to;
          return (
            <NavLink key={item.to} to={item.to} onClick={onNavigate} className="block">
              <div
                className={`relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'text-violet-700 dark:text-violet-300'
                    : 'text-slate-600 hover:bg-violet-50 dark:text-slate-300 dark:hover:bg-violet-500/10'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-2xl bg-violet-100 dark:bg-violet-500/15"
                  />
                )}
                <item.icon className="relative h-5 w-5" />
                <span className="relative">{item.label}</span>
              </div>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-2 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 p-4 text-white">
        <p className="text-xs font-semibold">Emergency Helpline</p>
        <p className="mt-1 text-2xl font-bold">112</p>
        <p className="text-[10px] opacity-80">24/7 all-in-one emergency</p>
      </div>
    </aside>
  );
}

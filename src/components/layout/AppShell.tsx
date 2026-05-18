import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Home, Map, BookOpen, Headphones, Radio, Mic2, PenLine, Mail, Settings } from 'lucide-react';
import { useUserStore } from '../../store/userStore';
import { ToastProvider } from '../ui/Toast';
import UserAvatar from '../ui/UserAvatar';
import { cn } from '../../lib/utils';

const NAV_ITEMS = [
  { to: '/', icon: Home, label: 'Ana Sayfa' },
  { to: '/niveles', icon: Map, label: 'Seviyeler' },
  { to: '/escucha-pasiva', icon: Radio, label: 'Pasif Dinle' },
  { to: '/dictado', icon: BookOpen, label: 'Dikta' },
  { to: '/escritura', icon: PenLine, label: 'Yaz' },
  { to: '/cartas', icon: Mail, label: 'Mektuplar' },
];

export default function AppShell() {
  const { activeUserId, profiles, setActiveUser } = useUserStore();
  const navigate = useNavigate();
  const partner = activeUserId === 'ozgur' ? 'ozge' : 'ozgur';

  function switchUser() {
    setActiveUser(partner);
  }

  return (
    <ToastProvider>
      <div className="min-h-screen flex flex-col bg-cream-100">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-cream-100/95 backdrop-blur border-b border-cream-200 px-4 py-3">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="font-display text-xl font-bold text-terracotta-600 tracking-tight"
            >
              Esperanza
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={switchUser}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-cream-200 hover:bg-cream-300 transition-colors"
                title={`${profiles[partner].displayName}'e geç`}
              >
                <UserAvatar userId={activeUserId} size="sm" />
                <span className="text-sm font-medium text-ink">{profiles[activeUserId].displayName}</span>
                <span className="text-xs text-ink-soft">↔</span>
                <UserAvatar userId={partner} size="sm" />
              </button>

              <NavLink
                to="/configuracion"
                className={({ isActive }) =>
                  cn('p-2 rounded-full hover:bg-cream-200 transition-colors', isActive && 'bg-terracotta-50 text-terracotta-600')
                }
              >
                <Settings size={18} className="text-ink-soft" />
              </NavLink>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
          <Outlet />
        </main>

        {/* Bottom nav (mobile) */}
        <nav className="sticky bottom-0 z-30 bg-cream-100/95 backdrop-blur border-t border-cream-200 md:hidden">
          <div className="flex items-center justify-around px-2 py-2">
            {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn('nav-link', isActive && 'active')
                }
              >
                <Icon size={20} />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Sidebar nav (desktop) */}
        <aside className="hidden md:flex fixed left-0 top-0 h-full w-48 flex-col bg-cream-50 border-r border-cream-200 pt-20 pb-6 px-3 z-20">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-terracotta-50 text-terracotta-700'
                      : 'text-ink-soft hover:text-ink hover:bg-cream-100'
                  )
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </div>
        </aside>
      </div>
    </ToastProvider>
  );
}

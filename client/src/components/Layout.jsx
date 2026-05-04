import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, ArrowLeftRight, Landmark, PiggyBank, 
  Receipt, CreditCard, Shield, LogOut, Menu, X, Coins,
  Bell, Settings, TrendingUp, RefreshCw, User
} from 'lucide-react';
import { useState } from 'react';

export default function Layout({ user, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Головна', color: 'text-blue-400' },
    { to: '/transfers', icon: ArrowLeftRight, label: 'Перекази', color: 'text-indigo-400' },
    { to: '/exchange', icon: RefreshCw, label: 'Обмін валют', color: 'text-cyan-400' },
    { to: '/loans', icon: Landmark, label: 'Кредити', color: 'text-orange-400' },
    { to: '/deposits', icon: PiggyBank, label: 'Депозити', color: 'text-emerald-400' },
    { to: '/analytics', icon: TrendingUp, label: 'Аналітика', color: 'text-purple-400' },
    { to: '/transactions', icon: Receipt, label: 'Історія', color: 'text-gray-400' },
    { to: '/cards', icon: CreditCard, label: 'Картки', color: 'text-pink-400' },
  ];

  if (user.is_admin) {
    navItems.push({ to: '/admin', icon: Shield, label: 'Адмін', color: 'text-amber-400' });
  }

  const getPageTitle = () => {
    const item = navItems.find(n => n.to === location.pathname);
    return item?.label || '';
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0e1a]">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-[280px] bg-[#0d1220]/95 backdrop-blur-2xl border-r border-gray-800/30
        transform transition-all duration-300 ease-out
        lg:relative lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 p-6 pb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Coins className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold text-white">VBank</span>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Virtual Banking</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="px-3 space-y-1 flex-1">
          <p className="px-4 pb-2 text-[11px] font-medium text-gray-500 uppercase tracking-wider">Меню</p>
          {navItems.map(({ to, icon: Icon, label, color }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `
                group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200
                ${isActive 
                  ? 'bg-gradient-to-r from-blue-600/20 to-indigo-600/10 text-white shadow-sm border border-blue-500/20' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'}
              `}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                location.pathname === to ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/20' : 'bg-gray-800/50 group-hover:bg-gray-700/50'
              }`}>
                <Icon className="w-4 h-4" />
              </div>
              <span className="font-medium text-sm">{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User Section */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800/30">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/30 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-purple-500/20">
              {user.full_name?.[0]?.toUpperCase() || user.username[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate text-white">{user.full_name}</p>
              <p className="text-xs text-gray-500">@{user.username}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => navigate('/settings')} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all text-sm">
              <Settings className="w-4 h-4" />
              <span>Профіль</span>
            </button>
            <button onClick={handleLogout} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-red-400/80 hover:text-red-300 hover:bg-red-900/10 rounded-lg transition-all text-sm">
              <LogOut className="w-4 h-4" />
              <span>Вийти</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-[#0a0e1a]/80 backdrop-blur-xl border-b border-gray-800/30">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-400 hover:text-white p-2 rounded-lg hover:bg-white/5">
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h2 className="text-lg font-semibold text-white">{getPageTitle()}</h2>
                <p className="text-xs text-gray-500">{new Date().toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Notifications */}
              <button 
                onClick={() => setNotifOpen(!notifOpen)} 
                className="relative p-2.5 rounded-xl bg-gray-800/40 hover:bg-gray-700/50 border border-gray-700/30 transition-all"
              >
                <Bell className="w-5 h-5 text-gray-400" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
              </button>
              
              {/* Profile Quick */}
              <div className="hidden md:flex items-center gap-3 pl-3 border-l border-gray-800/50">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
                  {user.full_name?.[0]?.toUpperCase() || 'U'}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6 lg:p-8 max-w-7xl mx-auto animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, History, BarChart3, Plus, Home, Award, Search, Bell, LogOut, Globe, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from './AuthProvider';
import { Language } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'dashboard' | 'history' | 'stats' | 'new' | 'achievements';
  onTabChange: (tab: 'dashboard' | 'history' | 'stats' | 'new' | 'achievements') => void;
  lang: Language;
  setLang: (lang: Language) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const TRANSLATIONS = {
  en: {
    title: 'BoardGame Era',
    dashboard: 'Home',
    history: 'Play History',
    analytics: 'Analytics',
    achievements: 'Achievements',
    record: 'New Record',
    account: 'Account',
    search: 'Search games, notes, players...',
    activePlayer: 'Active Player',
    home: 'Home',
    historyMobile: 'History',
    statsMobile: 'Stats',
    achieMobile: 'Awards',
    notifications: 'Notifications',
    logout: 'Log Out',
    welcome: 'Welcome back!',
    noNotifications: 'No new notifications'
  },
  zh: {
    title: '桌遊紀元',
    dashboard: '首頁',
    history: '對戰紀錄',
    analytics: '數據統計',
    achievements: '成就獎杯',
    record: '新增戰報',
    account: '個人主頁',
    search: '搜尋遊戲、心得、玩家...',
    activePlayer: '活躍玩家',
    home: '首頁',
    historyMobile: '紀錄',
    statsMobile: '統計',
    achieMobile: '成就',
    notifications: '系統通知',
    logout: '登出帳號',
    welcome: '歡迎回來！',
    noNotifications: '目前沒有新消息'
  }
};

export function Layout({ children, activeTab, onTabChange, lang, setLang, searchQuery, setSearchQuery }: LayoutProps) {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const t = TRANSLATIONS[lang];

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val && activeTab !== 'history' && activeTab !== 'new') {
      onTabChange('history');
    }
  };

  const dummyNotifications = [
    { id: 1, text: lang === 'zh' ? '歡迎來到桌遊紀元！開始記錄你的第一場對戰吧。' : 'Welcome to MeepleLog! Start recording your first session.', time: '1m ago' },
    { id: 2, text: lang === 'zh' ? '成就解鎖提示：多上傳幾張照片可以獲得特殊勳章。' : 'Achievement Tip: Uploading more photos unlocks special medals.', time: '2h ago' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans overflow-hidden text-slate-800">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex w-64 bg-[#0F172A] text-white flex-col shrink-0">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-emerald-500/20">M</div>
            <h1 className="text-xl font-bold tracking-tight">{t.title}</h1>
          </div>
          <nav className="space-y-2">
            <SidebarNavButton 
              active={activeTab === 'dashboard'} 
              onClick={() => onTabChange('dashboard')}
              icon={<Home size={20} />}
              label={t.dashboard}
            />
            <SidebarNavButton 
              active={activeTab === 'history'} 
              onClick={() => onTabChange('history')}
              icon={<History size={20} />}
              label={t.history}
            />
            <SidebarNavButton 
              active={activeTab === 'stats'} 
              onClick={() => onTabChange('stats')}
              icon={<BarChart3 size={20} />}
              label={t.analytics}
            />
            <SidebarNavButton 
              active={activeTab === 'achievements'} 
              onClick={() => onTabChange('achievements')}
              icon={<Award size={20} />}
              label={t.achievements}
            />
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-800">
           <button 
             onClick={() => onTabChange('new')}
             className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 mb-6 active:scale-95"
           >
             <Plus size={20} />
             {t.record}
           </button>
           
           <div className="bg-slate-800/50 rounded-xl p-4 relative group">
              <div className="flex justify-between items-center mb-2">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Account</p>
                <button 
                  onClick={() => logout()}
                  className="text-slate-500 hover:text-rose-400 transition-colors"
                  title="Logout"
                >
                  <LogOut size={14} />
                </button>
              </div>
              <div className="flex items-center gap-3">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="User" className="w-8 h-8 rounded-lg" />
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center font-bold text-xs">
                    {user?.displayName?.charAt(0) || user?.email?.charAt(0) || 'U'}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">{user?.displayName || 'Gamer'}</p>
                  <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
                </div>
              </div>
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-8 shrink-0 relative z-30">
          <div className="flex items-center gap-4 bg-slate-100 px-4 py-2 rounded-lg w-full max-w-sm group focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/10 transition-all border border-transparent focus-within:border-emerald-500/20">
            <Search size={16} className="text-slate-400 group-focus-within:text-emerald-500" />
            <input 
              type="text" 
              placeholder={t.search} 
              className="bg-transparent border-none focus:ring-0 text-sm w-full outline-none" 
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>
          <div className="flex items-center gap-2 sm:gap-3 ml-4">
            {/* Language Switcher */}
            <div className="relative group">
              <button className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors text-xs font-bold">
                <Globe size={14} />
                <span className="hidden xs:inline">{lang === 'zh' ? '繁中' : 'EN'}</span>
                <ChevronDown size={12} />
              </button>
              <div className="absolute right-0 top-full mt-1 w-28 bg-white border border-slate-200 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden py-1">
                <button 
                  onClick={() => setLang('zh')}
                  className={cn("w-full px-4 py-2 text-left text-xs font-bold hover:bg-slate-50 transition-colors", lang === 'zh' ? 'text-emerald-600 bg-emerald-50/50' : 'text-slate-600')}
                >
                  繁體中文
                </button>
                <button 
                  onClick={() => setLang('en')}
                  className={cn("w-full px-4 py-2 text-left text-xs font-bold hover:bg-slate-50 transition-colors", lang === 'en' ? 'text-emerald-600 bg-emerald-50/50' : 'text-slate-600')}
                >
                  English
                </button>
              </div>
            </div>

            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={cn(
                  "p-2 rounded-lg transition-colors relative",
                  showNotifications ? "bg-emerald-50 text-emerald-600" : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                )}
              >
                 <Bell size={20} />
                 <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <>
                    <div className="fixed inset-0" onClick={() => setShowNotifications(false)} />
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden"
                    >
                      <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                         <h4 className="font-bold text-sm text-slate-800">{t.notifications}</h4>
                         <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Live</span>
                      </div>
                      <div className="max-h-80 overflow-y-auto">
                        {dummyNotifications.length > 0 ? (
                          dummyNotifications.map(notification => (
                            <div key={notification.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer group">
                              <p className="text-xs text-slate-700 leading-relaxed font-medium mb-1 group-hover:text-emerald-600 transition-colors">{notification.text}</p>
                              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{notification.time}</span>
                            </div>
                          ))
                        ) : (
                          <div className="p-8 text-center">
                            <p className="text-xs text-slate-400 font-medium">{t.noNotifications}</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <div className="relative">
              <button 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 pl-1 pr-1 sm:pr-0 sm:pl-0 sm:ml-2 rounded-xl hover:bg-slate-100 transition-colors group"
              >
                <div className="hidden sm:block text-right pr-2">
                  <p className="text-sm font-bold text-slate-700 group-hover:text-emerald-600 transition-colors">{user?.displayName || '桌遊愛好者'}</p>
                  <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{t.activePlayer}</p>
                </div>
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="Avatar" className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border-2 border-white shadow-sm ring-1 ring-slate-200 group-hover:ring-emerald-500 transition-all" />
                ) : (
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-500 border-2 border-white shadow-sm flex items-center justify-center text-white font-bold group-hover:scale-105 transition-transform">
                    {user?.displayName?.charAt(0) || 'G'}
                  </div>
                )}
              </button>

              <AnimatePresence>
                {showUserMenu && (
                  <>
                    <div className="fixed inset-0" onClick={() => setShowUserMenu(false)} />
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden py-2"
                    >
                      <div className="px-4 py-3 border-b border-slate-100 mb-2">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.welcome}</p>
                        <p className="text-sm font-bold text-slate-800 truncate">{user?.displayName || '玩家'}</p>
                      </div>
                      <button className="w-full px-4 py-2.5 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-3">
                        <Award size={14} className="text-slate-400" />
                        {t.account}
                      </button>
                      <button 
                        onClick={logout}
                        className="w-full px-4 py-2.5 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-3 mt-2"
                      >
                        <LogOut size={14} />
                        {t.logout}
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden relative p-4 sm:p-8">
          <div className="max-w-5xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Mobile Navigation (Fixed Bottom) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 flex justify-around items-center z-40">
        <MobileNavButton 
          active={activeTab === 'dashboard'} 
          onClick={() => onTabChange('dashboard')}
          icon={<Home size={22} />}
          label={t.home}
        />
        <MobileNavButton 
          active={activeTab === 'history'} 
          onClick={() => onTabChange('history')}
          icon={<History size={22} />}
          label={t.historyMobile}
        />
        
        {/* Mobile FAB */}
        <button
          onClick={() => onTabChange('new')}
          className="relative -top-8 w-14 h-14 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 transition-all active:scale-90"
        >
          <Plus size={28} />
        </button>

        <MobileNavButton 
          active={activeTab === 'stats'} 
          onClick={() => onTabChange('stats')}
          icon={<BarChart3 size={22} />}
          label={t.statsMobile}
        />
        <MobileNavButton 
          active={activeTab === 'achievements'} 
          onClick={() => onTabChange('achievements')}
          icon={<Award size={22} />}
          label={t.achieMobile}
        />
      </nav>
    </div>
  );
}

function SidebarNavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 font-medium text-sm",
        active 
          ? "bg-emerald-500/10 text-emerald-400" 
          : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function MobileNavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-all duration-200",
        active ? "text-emerald-500" : "text-slate-400"
      )}
    >
      <div className={cn("p-1 transition-transform", active && "scale-110")}>
        {icon}
      </div>
      <span className={cn("text-[9px] font-bold uppercase tracking-widest", active && "text-emerald-500")}>
        {label}
      </span>
    </button>
  );
}

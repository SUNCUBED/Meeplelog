import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Users, BarChart3, Clock, TrendingUp, Award, ChevronRight, Gamepad2 } from 'lucide-react';
import { GameSession, PlayerStats, Language } from '../types';
import { cn } from '../lib/utils';
import { Plus } from 'lucide-react';

interface DashboardProps {
  sessions: GameSession[];
  stats: PlayerStats[];
  lang: Language;
  onViewAll: () => void;
  onViewStats: () => void;
  onNewPlay: () => void;
  onViewSession: (id: string) => void;
}

const DASHBOARD_T = {
  en: {
    welcome: 'Welcome Back',
    ready: 'Ready for another epic board game session?',
    recordNew: 'Record New Play',
    totalSessions: 'Sessions Total',
    avgDuration: 'Avg. Duration',
    strongest: 'Strongest Gamer',
    recent: 'Recent Play Sessions',
    viewAll: 'View All',
    min: 'min',
    historyActive: 'Active History',
    pace: 'Consistent Pace',
    leader: 'Leader of the Pack',
    rank: 'Rank',
    leaderboard: 'Leaderboard',
    allStats: 'View Comprehensive Analytics',
    pro: 'Upgrade to Pro',
    proDesc: 'Deeply integrate your play history to unlock advanced win-rate models and personalized strategy analysis. Gain the critical edge to dominate your next game night.',
    learnMore: 'Learn More',
    noHistory: 'No Recent History Recorded',
    playMore: 'Play more to rank up.',
    winner: 'Winner',
    devModalTitle: 'Feature in Development',
    devModalDesc: 'We are working hard to build the Pro features. Stay tuned!',
    devModalClose: 'Got it'
  },
  zh: {
    welcome: '歡迎回來',
    ready: '準備好開始下一場史詩般的桌友聚會了嗎？',
    recordNew: '新增對戰戰報',
    totalSessions: '總對戰場數',
    avgDuration: '平均遊玩場時',
    strongest: '最強桌遊神',
    recent: '近期對戰紀錄',
    viewAll: '查看全部',
    min: '分鐘',
    historyActive: '活躍紀錄中',
    pace: '節奏穩定',
    leader: '積分領先者',
    rank: '排名',
    leaderboard: '群組排行榜',
    allStats: '查看完整數據統計分析',
    pro: '升級專業版',
    proDesc: '深度整合歷史對戰數據，解鎖進階勝率模型與個人化開局策略分析。我們致力於為重度桌遊玩家提供最專業的復盤工具，助你在下次聚會中洞悉致勝關鍵，稱霸全場！',
    learnMore: '了解更多',
    noHistory: '目前尚無對戰紀錄',
    playMore: '多玩幾場來提升排名吧！',
    winner: '獲勝者',
    devModalTitle: '功能開發中',
    devModalDesc: '專業版的高階博弈分析模型與多人錦標賽功能正在銳意開發中，敬請期待後續更新！',
    devModalClose: '我知道了'
  }
};

export function Dashboard({ sessions, stats, lang, onViewAll, onViewStats, onNewPlay, onViewSession }: DashboardProps) {
  const t = DASHBOARD_T[lang];
  const totalPlays = sessions.length;
  const recentPlays = sessions.slice(0, 3);
  const topPlayer = stats[0];
  const [showDevModal, setShowDevModal] = React.useState(false);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">{t.welcome}</h2>
          <p className="text-slate-500 font-medium tracking-tight">{t.ready}</p>
        </div>
        <button 
          onClick={onNewPlay}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-emerald-500/20 active:scale-95 flex items-center justify-center gap-2"
        >
          <Plus size={20} />
          {t.recordNew}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3">{t.totalSessions}</h3>
          <p className="text-3xl font-bold text-slate-800">{totalPlays}</p>
          <div className="flex items-center gap-1.5 mt-2 text-emerald-600 font-bold text-xs uppercase tracking-tighter">
            <TrendingUp size={14} />
            <span>{t.historyActive}</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3">{t.avgDuration}</h3>
          <p className="text-3xl font-bold text-slate-800">
            {totalPlays ? Math.round(sessions.reduce((acc, s) => acc + s.durationMinutes, 0) / totalPlays) : 0} <span className="text-sm font-medium text-slate-400">{t.min}</span>
          </p>
          <div className="flex items-center gap-1.5 mt-2 text-indigo-600 font-bold text-xs uppercase tracking-tighter">
            <Clock size={14} />
            <span>{t.pace}</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3">{t.strongest}</h3>
          <p className="text-3xl font-bold text-slate-800 truncate">{topPlayer?.playerName || '--'}</p>
          <div className="flex items-center gap-1.5 mt-2 text-[#D4AF37] font-bold text-xs uppercase tracking-tighter">
            <Trophy size={14} />
            <span>{t.leader}</span>
          </div>
        </div>
      </div>

      {/* Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Plays */}
        <div className="lg:col-span-8 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800 border-l-4 border-emerald-500 pl-3">{t.recent}</h2>
            <button onClick={onViewAll} className="text-sm text-indigo-600 font-bold hover:underline">{t.viewAll}</button>
          </div>

          <div className="space-y-4">
            {recentPlays.length > 0 ? (
              recentPlays.map((session) => (
                <div 
                  key={session.id} 
                  onClick={() => onViewSession(session.id)}
                  className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center gap-6 group hover:border-indigo-200 transition-all cursor-pointer"
                >
                  <div className="w-20 h-20 bg-slate-100 rounded-xl overflow-hidden shrink-0">
                    {session.photos[0] ? (
                      <img src={session.photos[0]} alt={session.gameTitle} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl uppercase font-mono">
                        {session.gameTitle.substring(0, 2)}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-bold text-lg leading-tight truncate pr-4 text-slate-800 group-hover:text-indigo-600 transition-colors uppercase tracking-tight font-sans">{session.gameTitle}</h3>
                      <span className="shrink-0 px-2.5 py-1 bg-slate-100 text-[9px] font-black text-slate-500 rounded border border-slate-200 uppercase tracking-widest">{session.playerScores.length}P</span>
                    </div>
                    <p className="text-xs text-slate-400 mb-3 font-bold uppercase tracking-widest">{session.date} • {session.durationMinutes} {t.min}</p>
                    <div className="flex flex-wrap gap-2">
                       {session.playerScores.find(p => p.isWinner) && (
                         <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-widest rounded border border-emerald-100">{t.winner}: {session.playerScores.find(p => p.isWinner)?.playerName}</span>
                       )}
                       {session.expansions.length > 0 && (
                         <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-widest rounded border border-indigo-100 truncate max-w-[150px]">Mod: {session.expansions[0]}</span>
                       )}
                    </div>
                  </div>
                  <ChevronRight size={24} className="text-slate-200 group-hover:text-indigo-500 transition-colors shrink-0" />
                </div>
              ))
            ) : (
              <div className="py-20 bg-white rounded-3xl border border-dashed border-slate-200 text-center flex flex-col items-center gap-4">
                 <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-300">
                    <Gamepad2 size={32} />
                 </div>
                 <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">{t.noHistory}</p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar / Leaderboard Preview */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm overflow-hidden relative">
             <div className="relative z-10">
               <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                 <Award size={20} className="text-[#D4AF37]" />
                 {t.leaderboard}
               </h3>
               <div className="space-y-5">
                 {stats.slice(0, 5).map((p, idx) => (
                    <div key={p.playerName} className="flex items-center justify-between">
                       <div className="flex items-center gap-3">
                          <span className={cn(
                            "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black outline outline-2 outline-offset-2",
                            idx === 0 ? "bg-[#D4AF37] text-white outline-[#D4AF37]/30" : "bg-slate-100 text-slate-400 outline-transparent"
                          )}>
                            {idx + 1}
                          </span>
                          <span className="text-sm font-bold text-slate-700">{p.playerName}</span>
                       </div>
                       <span className="text-sm font-black text-slate-800">{p.winRate.toFixed(0)}%</span>
                    </div>
                 ))}
                 {!stats.length && <p className="text-xs text-slate-400 font-medium text-center">{t.playMore}</p>}
               </div>
               <button 
                 onClick={onViewStats}
                 className="w-full mt-8 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 border border-slate-100 rounded-xl hover:bg-slate-50 hover:text-slate-600 transition-all font-sans"
               >
                 {t.allStats}
               </button>
             </div>
             <Trophy className="absolute -bottom-8 -right-8 w-40 h-40 text-slate-50/50 -rotate-12" />
          </div>

          <div 
            onClick={() => setShowDevModal(true)}
            className="bg-emerald-600 rounded-3xl p-8 text-white relative overflow-hidden group hover:scale-[1.02] transition-transform cursor-pointer"
          >
             <div className="relative z-10">
               <h4 className="text-lg font-bold mb-2">{t.pro}</h4>
               <p className="text-emerald-50 text-xs leading-relaxed font-medium">
                 {t.proDesc}
               </p>
             </div>
             <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-white/10 to-transparent"></div>
             <div className="mt-6 inline-flex items-center gap-2 bg-white text-emerald-600 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-emerald-900/20">
               {t.learnMore}
             </div>
          </div>
        </div>
      </div>

      {/* Under Development Modal */}
      {showDevModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white p-8 rounded-3xl shadow-2xl max-w-sm w-full relative flex flex-col items-center text-center"
          >
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
              <Gamepad2 size={32} className="text-emerald-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-3">{t.devModalTitle}</h3>
            <p className="text-sm text-slate-500 font-medium mb-8 leading-relaxed">
              {t.devModalDesc}
            </p>
            <button
              onClick={() => setShowDevModal(false)}
              className="w-full bg-black hover:bg-slate-800 text-white font-bold py-3 px-6 rounded-xl transition-colors uppercase tracking-widest text-xs"
            >
              {t.devModalClose}
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function Plus({ size }: { size: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
}

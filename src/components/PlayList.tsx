import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Calendar, Clock, Trophy, ChevronRight, Trash2, History, Users, Search, Filter, X, Award, ChevronDown } from 'lucide-react';
import { GameSession, Language } from '../types';
import { cn } from '../lib/utils';

interface PlayListProps {
  sessions: GameSession[];
  lang: Language;
  searchQuery: string;
  onDelete: (id: string) => void;
  onViewSession: (id: string) => void;
}

const PLAYLIST_T = {
  en: {
    title: 'Archive',
    subtitle: 'Browse your complete history of {count} sessions.',
    empty: 'Archive is Empty',
    emptyDesc: 'Start recording your board game sessions to build your history.',
    filters: 'Quick Filters',
    clear: 'Clear All',
    allPlayers: 'All Players',
    allGames: 'All Games',
    allYears: 'All Years',
    allMonths: 'All Months',
    noMatches: 'No matches for current filters',
    winner: 'Winner',
    duration: 'duration',
    confirmDelete: 'Are you sure you want to delete this record?',
    playersLogged: '{count} Players logged',
    record: 'Record',
    yearUnit: '',
    monthUnit: '',
    searchPlace: 'Search games, notes, players...'
  },
  zh: {
    title: '對戰檔案庫',
    subtitle: '瀏覽你參與過的 {count} 場桌遊對抗紀錄。',
    empty: '戰報庫空空如也',
    emptyDesc: '趕快紀錄你的第一場桌遊對戰，開啟你的桌遊紀元吧！',
    filters: '快速篩選',
    clear: '清除全部',
    allPlayers: '所有玩家',
    allGames: '所有遊戲',
    allYears: '所有年份',
    allMonths: '所有月份',
    noMatches: '找不到符合條件的戰報',
    winner: '勝利者',
    duration: '遊玩時長',
    confirmDelete: '確定要刪除這筆對戰紀錄嗎？此動作無法復原。',
    playersLogged: '{count} 名玩家參與',
    record: '戰報',
    yearUnit: ' 年',
    monthUnit: ' 月',
    searchPlace: '搜尋遊戲、心得、玩家...'
  }
};

export function PlayList({ sessions, lang, searchQuery, onDelete, onViewSession }: PlayListProps) {
  const t = PLAYLIST_T[lang];
  const [playerFilter, setPlayerFilter] = useState<string>('');
  const [gameFilter, setGameFilter] = useState<string>('');
  const [monthFilter, setMonthFilter] = useState<string>('');
  const [yearFilter, setYearFilter] = useState<string>('');

  const allPlayers = useMemo(() => {
    const players = new Set<string>();
    sessions.forEach(s => s.playerScores.forEach(p => players.add(p.playerName)));
    return Array.from(players).sort();
  }, [sessions]);

  const allGames = useMemo(() => {
    const games = new Set<string>();
    sessions.forEach(s => games.add(s.gameTitle));
    return Array.from(games).sort();
  }, [sessions]);

  const allMonths = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  }, []);

  const allYears = useMemo(() => {
    const yearsSet = new Set<string>();
    sessions.forEach(s => {
      const d = new Date(s.date);
      if (!isNaN(d.getTime())) {
        yearsSet.add(d.getFullYear().toString());
      }
    });

    const yearsArray = Array.from(yearsSet).sort();
    if (yearsArray.length === 0) return [new Date().getFullYear().toString()];
    
    // Fill in gaps and ensure current year is included if needed
    const min = parseInt(yearsArray[0]);
    const max = Math.max(parseInt(yearsArray[yearsArray.length - 1]), new Date().getFullYear());
    
    const result = [];
    for (let y = min; y <= max; y++) {
      result.push(y.toString());
    }
    return result;
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    return sessions.filter(session => {
      const sessionDate = new Date(session.date);
      const matchesPlayer = playerFilter === '' || session.playerScores.some(p => p.playerName === playerFilter);
      const matchesGame = gameFilter === '' || session.gameTitle === gameFilter;
      const matchesMonth = monthFilter === '' || (sessionDate.getMonth() + 1).toString().padStart(2, '0') === monthFilter;
      const matchesYear = yearFilter === '' || sessionDate.getFullYear().toString() === yearFilter;
      
      const query = (searchQuery || '').toLowerCase();
      const matchesSearch = query === '' || 
        session.gameTitle.toLowerCase().includes(query) ||
        (session.notes || '').toLowerCase().includes(query) ||
        session.playerScores.some(p => p.playerName.toLowerCase().includes(query) || (p.role || '').toLowerCase().includes(query)) ||
        (session.expansions || []).some(e => e.toLowerCase().includes(query));

      return matchesPlayer && matchesGame && matchesMonth && matchesYear && matchesSearch;
    });
  }, [sessions, playerFilter, gameFilter, monthFilter, yearFilter, searchQuery]);

  if (sessions.length === 0) {
    return (
      <div className="text-center py-24 flex flex-col items-center gap-6 text-slate-300">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
          <History size={40} className="text-slate-200" />
        </div>
        <div className="max-w-xs">
          <p className="text-xl font-bold text-slate-400">{t.empty}</p>
          <p className="text-sm font-medium text-slate-400/60 mt-1">{t.emptyDesc}</p>
        </div>
      </div>
    );
  }

  const clearFilters = () => {
    setPlayerFilter('');
    setGameFilter('');
    setMonthFilter('');
    setYearFilter('');
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pl-1">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800">{t.title}</h2>
          <p className="text-sm font-medium text-slate-400 tracking-tight">{t.subtitle.replace('{count}', sessions.length.toString())}</p>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
            <Filter size={14} className="text-indigo-500" />
            {t.filters}
          </div>
          {(playerFilter || gameFilter || monthFilter || yearFilter) && (
            <button 
              onClick={clearFilters}
              className="text-[10px] font-black uppercase tracking-widest text-indigo-500 hover:text-indigo-700 transition-colors"
            >
              {t.clear}
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <select
              value={playerFilter}
              onChange={(e) => setPlayerFilter(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            >
              <option value="">{t.allPlayers}</option>
              {allPlayers.map(name => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
            <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={14} />
          </div>

          <div className="relative">
            <select
              value={gameFilter}
              onChange={(e) => setGameFilter(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            >
              <option value="">{t.allGames}</option>
              {allGames.map(title => (
                <option key={title} value={title}>{title}</option>
              ))}
            </select>
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={14} />
          </div>

          <div className="relative">
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            >
              <option value="">{t.allYears}</option>
              {allYears.map(year => (
                <option key={year} value={year}>{year}{t.yearUnit}</option>
              ))}
            </select>
            <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={14} />
          </div>

          <div className="relative">
            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            >
              <option value="">{t.allMonths}</option>
              {allMonths.map(month => (
                <option key={month} value={month}>{month}{t.monthUnit}</option>
              ))}
            </select>
            <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={14} />
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredSessions.length > 0 ? (
          filteredSessions.map((session, index) => (
            <PlayCard 
              key={session.id} 
              session={session} 
              index={index} 
              onDelete={() => onDelete(session.id)} 
              onClick={() => onViewSession(session.id)}
              t={t}
              lang={lang}
            />
          ))
        ) : (
          <div className="py-20 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <p className="text-slate-400 font-bold text-sm">{t.noMatches}</p>
            <button 
              onClick={clearFilters}
              className="mt-4 text-xs font-black uppercase tracking-widest text-indigo-500 hover:underline"
            >
              {t.clear}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface PlayCardProps {
  session: GameSession;
  index: number;
  onDelete: () => void;
  onClick: () => void;
  t: any;
  lang: Language;
}

function PlayCard({ session, index, onDelete, onClick, t, lang }: PlayCardProps) {
  const winner = session.playerScores.find(p => p.isWinner);
  const [isConfirming, setIsConfirming] = useState(false);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={onClick}
      className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:shadow-indigo-500/5 hover:border-indigo-100 transition-all cursor-pointer relative"
    >
      <div className="p-5 flex gap-6">
        {/* Thumbnail First Photo */}
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-100">
          {session.photos.length > 0 ? (
            <img 
              src={session.photos[0]} 
              alt={session.gameTitle} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              referrerPolicy="no-referrer"
            />
          ) : (
             <div className="w-full h-full flex flex-col items-center justify-center text-indigo-500/20 font-bold text-2xl uppercase">
               {session.gameTitle.substring(0, 2)}
             </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex justify-between items-start mb-1">
              <h3 className="font-bold text-lg leading-tight truncate pr-4 text-slate-800 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{session.gameTitle}</h3>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-slate-100 text-[9px] font-black text-slate-500 rounded border border-slate-200 uppercase tracking-widest leading-none">{t.record}</span>
                {isConfirming ? (
                  <div className="flex items-center gap-1.5">
                    <button 
                      onClick={async (e) => { 
                        e.stopPropagation(); 
                        await onDelete(); 
                      }}
                      className="px-2 py-1 bg-rose-100 text-rose-600 text-[10px] font-black uppercase tracking-widest rounded border border-rose-200 hover:bg-rose-200"
                    >
                      {lang === 'zh' ? '確認' : 'Confirm'}
                    </button>
                    <button 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        setIsConfirming(false); 
                      }}
                      className="px-2 py-1 bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-widest rounded border border-slate-200 hover:bg-slate-200"
                    >
                      {lang === 'zh' ? '取消' : 'Cancel'}
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      setIsConfirming(true);
                    }}
                    className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
            
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <Calendar size={12} className="text-emerald-500" />
                {session.date}
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <Clock size={12} className="text-emerald-500" />
                {session.durationMinutes}m {t.duration}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            {winner ? (
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-widest rounded border border-emerald-100">
                <Award size={12} className="shrink-0" />
                <span className="truncate max-w-[120px]">{t.winner}: {winner.playerName}</span>
              </div>
            ) : (
              <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
                {t.playersLogged.replace('{count}', session.playerScores.length.toString())}
              </div>
            )}
            
            <ChevronRight className="text-slate-100 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" size={24} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

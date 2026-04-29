import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LineChart, Line } from 'recharts';
import { GameSession, PlayerStats, Language } from '../types';
import { Trophy, TrendingUp, Gamepad2, Award, Zap, Calendar, Users, Activity } from 'lucide-react';

interface StatsViewProps {
  sessions: GameSession[];
  stats: PlayerStats[];
  lang: Language;
}

const STATS_T = {
  en: {
    title: 'Analytics Dashboard',
    subtitle: 'Integrate your play sessions and unlock your multidimensional analytics dashboard.',
    noData: 'No Analytics Data',
    noDataDesc: 'Play and record sessions to generate deep strategy insights.',
    winRate: 'Global Win Rate Performance (%)',
    monthly: 'Monthly Session Activity',
    meta: 'Meta Popularity (Plays)',
    topPerformers: 'Top Performers Status',
    sessions: 'Sessions',
    wins: 'Wins',
    efficiency: 'EFF',
    dominance: 'Meta Dominance',
    dominanceDesc: 'This title currently holds the highest table presence in your group.',
    peak: 'Peak Performance',
    points: 'Points',
    analyzing: 'Analyzing trends...',
    winner: 'Winner',
    strategy: 'Strategy Deep Dive',
    strategyDesc: 'Analyze your win rates by Role/Clan/Faction for specific games.',
    selectGame: 'Select a Game to Analyze',
    role: 'Role / Faction',
    performance: 'Performance',
    winRateCol: 'Win Rate'
  },
  zh: {
    title: '對戰數據模型',
    subtitle: '整合你的遊玩紀錄，解鎖專屬的多維度戰績分析面板',
    noData: '分析庫數據量不足',
    noDataDesc: '記錄更多對戰戰報，即可解鎖桌遊大數據趨勢分析。',
    winRate: '群組勝率排行 (%)',
    monthly: '月度開團次數趨勢',
    meta: '遊戲熱度排行 (次數)',
    topPerformers: '頂尖玩家戰力',
    sessions: '場次',
    wins: '勝場',
    efficiency: '戰力值',
    dominance: '統治級遊戲',
    dominanceDesc: '此部作品是你們群組中目前最受歡迎、開團頻率最高的遊戲。',
    peak: '歷史最高分紀錄',
    points: '分',
    analyzing: '深度模型分析中...',
    winner: '勝者',
    strategy: '桌遊策略深度分析',
    strategyDesc: '針對特定遊戲，分析你在使用不同開局、種族或角色時的勝率表現。',
    selectGame: '選擇要分析的遊戲...',
    role: '角色 / 種族 / 派系',
    performance: '對戰表現',
    winRateCol: '勝率'
  }
};

export function StatsView({ sessions, stats, lang }: StatsViewProps) {
  const t = STATS_T[lang];
  const [selectedGame, setSelectedGame] = React.useState<string>('');

  // Intelligent clustering of games
  const clusteredGames = useMemo(() => {
    interface GameCluster {
      id: string; // The ID of the cluster (bggId or internal ID)
      name: string; // Display name
      bggId?: string;
      sessions: GameSession[]; // All sessions that fall into this cluster
      normalizedNames: Set<string>;
    }

    const clusters: GameCluster[] = [];
    const getNormalized = (name: string) => name.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]/ig, '');

    sessions.forEach(s => {
      const normalized = getNormalized(s.gameTitle);
      
      let matchedCluster = clusters.find(c => {
        if (s.bggId && c.bggId === s.bggId) return true;
        if (c.normalizedNames.has(normalized)) return true;

        const minLen = /^[a-z0-9]+$/.test(normalized) ? 4 : 2;
        if (normalized.length >= minLen) {
           for (const existing of Array.from(c.normalizedNames)) {
              const existingMinLen = /^[a-z0-9]+$/.test(existing) ? 4 : 2;
              if (existing.length >= existingMinLen) {
                 if (normalized.includes(existing) || existing.includes(normalized)) {
                    return true;
                 }
              }
           }
        }
        return false;
      });

      if (matchedCluster) {
        matchedCluster.sessions.push(s);
        matchedCluster.normalizedNames.add(normalized);
        
        if (s.bggId && !matchedCluster.bggId) {
            matchedCluster.bggId = s.bggId;
            matchedCluster.id = s.bggId;
            matchedCluster.name = s.gameTitle; 
        } else if (!matchedCluster.bggId) {
            const hasCJK = /[\u4e00-\u9fa5]/.test(s.gameTitle);
            const clusterHasCJK = /[\u4e00-\u9fa5]/.test(matchedCluster.name);
            if (hasCJK && !clusterHasCJK) {
                matchedCluster.name = s.gameTitle;
            }
        }
      } else {
        clusters.push({
          id: s.bggId || `local_${normalized}`,
          name: s.gameTitle,
          bggId: s.bggId || undefined,
          sessions: [s],
          normalizedNames: new Set([normalized])
        });
      }
    });

    return clusters;
  }, [sessions]);

  const gamesList = useMemo(() => {
    return clusteredGames.map(c => ({ id: c.id, title: c.name }));
  }, [clusteredGames]);

  // Strategy Stats for selected game
  const strategyStats = useMemo(() => {
    if (!selectedGame) return [];
    
    const roleMap: { [role: string]: { total: number, wins: number } } = {};
    const cluster = clusteredGames.find(c => c.id === selectedGame);
    
    if (cluster) {
      cluster.sessions.forEach(s => {
        s.playerScores.forEach(p => {
          const role = p.role?.trim() || (lang === 'zh' ? '標準開局/無特定角色' : 'Standard / No Role');
          if (!roleMap[role]) roleMap[role] = { total: 0, wins: 0 };
          roleMap[role].total += 1;
          if (p.isWinner) roleMap[role].wins += 1;
        });
      });
    }

    return Object.entries(roleMap)
      .map(([role, data]) => ({
        role,
        total: data.total,
        wins: data.wins,
        winRate: (data.wins / data.total) * 100
      }))
      .sort((a, b) => b.winRate - a.winRate);
  }, [clusteredGames, selectedGame, lang]);

  // Calculate Monthly Trends
  const monthlyData = useMemo(() => {
    const months: { [key: string]: number } = {};
    sessions.forEach(s => {
      const date = new Date(s.date);
      if (!isNaN(date.getTime())) {
        const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        months[monthKey] = (months[monthKey] || 0) + 1;
      }
    });

    return Object.entries(months)
      .map(([month, count]) => ({ month, count }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-12);
  }, [sessions]);

  // Calculate Game Popularity with intelligent clustering
  const gamePopularity = useMemo(() => {
    return clusteredGames
      .map(c => ({ name: c.name, count: c.sessions.length }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); 
  }, [clusteredGames]);

  if (stats.length === 0) {
    return (
      <div className="text-center py-24 flex flex-col items-center gap-6 text-slate-300">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
          <TrendingUp size={40} className="text-slate-200" />
        </div>
        <div className="max-w-xs">
          <p className="text-xl font-bold text-slate-400">{t.noData}</p>
          <p className="text-sm font-medium text-slate-400/60 mt-1">{t.noDataDesc}</p>
        </div>
      </div>
    );
  }

  // Color palette
  const COLORS = ['#10B981', '#6366F1', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-1 px-1">
        <h2 className="text-2xl font-bold tracking-tight text-slate-800">{t.title}</h2>
        <p className="text-sm text-slate-500 font-medium tracking-tight">{t.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Win Rate Bar Chart */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center gap-2 mb-8 relative z-10">
            <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center">
               <Trophy size={16} className="text-emerald-600" />
            </div>
            <h3 className="font-bold text-slate-700 uppercase text-xs tracking-widest font-sans">{t.winRate}</h3>
          </div>
          <div className="h-64 w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.slice(0, 5)} layout="vertical" margin={{ left: 10, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="playerName" 
                  type="category" 
                  tick={{ fontSize: 11, fontWeight: 700, fill: '#64748b' }} 
                  width={80}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)', padding: '12px' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                />
                <Bar dataKey="winRate" fill="#10B981" radius={[0, 8, 8, 0]} barSize={24}>
                  {stats.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Session Activity Line Chart */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-indigo-500/10 rounded-lg flex items-center justify-center">
               <Calendar size={16} className="text-indigo-600" />
            </div>
            <h3 className="font-bold text-slate-700 uppercase text-xs tracking-widest font-sans">{t.monthly}</h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="month" 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => lang === 'zh' ? val.split('-')[1] + '月' : val.split('-')[1]}
                />
                <YAxis 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  label={{ 
                    value: lang === 'zh' ? '次數' : 'Plays', 
                    angle: -90, 
                    position: 'insideLeft', 
                    style: { fontSize: 10, fontWeight: 700, fill: '#94a3b8' } 
                  }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)', padding: '12px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#6366F1" 
                  strokeWidth={4} 
                  dot={{ r: 4, fill: '#6366F1', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Game Popularity Bar Chart */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-amber-500/10 rounded-lg flex items-center justify-center">
               <Gamepad2 size={16} className="text-amber-600" />
            </div>
            <h3 className="font-bold text-slate-700 uppercase text-xs tracking-widest font-sans">{t.meta}</h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gamePopularity} layout="vertical" margin={{ left: 10, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }} 
                  width={100}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)', padding: '12px' }}
                />
                <Bar dataKey="count" fill="#F59E0B" radius={[0, 8, 8, 0]} barSize={24}>
                  {gamePopularity.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Performers Detailed List */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-rose-500/10 rounded-lg flex items-center justify-center">
               <Users size={16} className="text-rose-600" />
            </div>
            <h3 className="font-bold text-slate-700 uppercase text-xs tracking-widest font-sans">{t.topPerformers}</h3>
          </div>
          <div className="space-y-3 flex-1 overflow-y-auto max-h-64 pr-2 custom-scrollbar">
            {stats.slice(0, 5).map((player) => (
              <div key={player.playerName} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-indigo-200 transition-all group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center font-black text-slate-400 group-hover:bg-indigo-500 group-hover:text-white transition-all text-xs uppercase shadow-sm">
                    {player.playerName.substring(0, 2)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-700 text-sm">{player.playerName}</h4>
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">{player.totalPlays} {t.sessions} • {player.wins} {t.wins}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-black text-slate-800">{player.winRate.toFixed(0)}%</div>
                  <div className="text-[7px] font-black text-slate-400 tracking-widest uppercase leading-none">{t.efficiency}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Strategic Deep Dive */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
               <Zap size={20} className="text-emerald-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">{t.strategy}</h3>
              <p className="text-xs text-slate-500 font-medium">{t.strategyDesc}</p>
            </div>
          </div>
          <select 
            value={selectedGame}
            onChange={(e) => setSelectedGame(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer"
          >
            <option value="">{t.selectGame}</option>
            {gamesList.map((game) => (
              <option key={game.id} value={game.id}>{game.title}</option>
            ))}
          </select>
        </div>

        {selectedGame ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.role}</th>
                  <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">{t.performance}</th>
                  <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">{t.winRateCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {strategyStats.map((item, idx) => (
                  <tr key={idx} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="py-4">
                      <span className="font-bold text-slate-700">{item.role}</span>
                    </td>
                    <td className="py-4 text-center">
                      <span className="text-xs font-medium text-slate-500">
                        {item.wins} W / {item.total} Total
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
                          <div 
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${item.winRate}%` }}
                          />
                        </div>
                        <span className="text-sm font-black text-slate-800">{item.winRate.toFixed(0)}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 border-2 border-dashed border-slate-100 rounded-2xl flex flex-col items-center justify-center text-slate-300">
             <Activity size={32} className="mb-2 opacity-50" />
             <p className="text-xs font-bold uppercase tracking-widest">{t.selectGame}</p>
          </div>
        )}
      </div>

      {/* Highlights Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <div className="bg-[#0F172A] text-white p-8 rounded-3xl overflow-hidden relative shadow-xl shadow-slate-900/20 group">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <Gamepad2 size={16} className="text-emerald-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">{t.dominance}</span>
              </div>
              {stats.length > 0 && Object.entries(stats[0].gamesPlayed).length > 0 ? (
                <div>
                    <h4 className="text-2xl font-bold tracking-tight mb-2 group-hover:text-emerald-400 transition-colors uppercase">{Object.entries(stats[0].gamesPlayed).sort((a,b) => b[1] - a[1])[0][0]}</h4>
                    <p className="text-slate-400 text-xs leading-relaxed font-medium">{t.dominanceDesc}</p>
                </div>
              ) : (
                <p className="text-slate-500 text-sm italic">{t.analyzing}</p>
              )}
            </div>
            <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-white/5 to-transparent"></div>
            <TrendingUp className="absolute -bottom-8 -right-8 w-40 h-40 text-white/5 -rotate-12" />
         </div>

         <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-center">
            <div className="flex items-start justify-between">
              <div>
                 <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 font-sans">{t.peak}</h4>
                 <p className="text-2xl font-bold text-slate-800 font-mono">{Math.max(...stats.map(p => p.highScore)) || 0} {t.points}</p>
              </div>
              <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                 <Zap size={18} className="text-indigo-600" />
              </div>
            </div>
         </div>
      </div>
    </div>
  );
}

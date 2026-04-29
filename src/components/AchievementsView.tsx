import React from 'react';
import { motion } from 'motion/react';
import { Box, Gamepad2, Users, Timer, Heart, Trophy, Lock, Target, Layers, Camera, FileText, Moon, Sun, Clock, Hourglass, Activity, Sparkles, Zap, Ghost, Calendar, Flame, Star, Crown, Shield, Dice5, Zap as Flash, Smile } from 'lucide-react';
import { Achievement, Language } from '../types';
import { cn } from '../lib/utils';

interface AchievementsViewProps {
  achievements: Achievement[];
  lang: Language;
}

const ACHIEVEMENTS_T = {
  en: {
    title: 'Achievements',
    subtitle: 'Unlock your board game milestones and embark on the path to becoming a legendary player.',
    unlocked: 'Unlocked',
    progress: 'Progress',
    hiddenFound: 'Hidden Achievement Found',
    pinnacle: 'Climbing to the Top',
    pinnacleDesc: 'Your board game journey has just begun. Unlock all achievements and show the world your love and dedication to this hobby.',
    waiting: 'Many more hidden achievements waiting to be developed...',
    waitingDesc: 'Continue playing more games to uncover the mysteries of the board game world.'
  },
  zh: {
    title: '玩家成就里程碑',
    subtitle: '解鎖你的桌遊職涯成就，邁向傳奇玩家的殿堂。',
    unlocked: '已達成',
    progress: '達成進度',
    hiddenFound: '發現隱藏成就',
    pinnacle: '登峰造極',
    pinnacleDesc: '你的桌遊生涯才剛開始。解鎖所有成就，向世人展示你對這門嗜好的熱愛與專業。',
    waiting: '許多隱藏成就等待開發中...',
    waitingDesc: '持續體驗更多不同的遊戲，就有機會發掘更多桌遊界的傳奇成就。'
  }
};

const ICON_MAP: { [key: string]: any } = {
  Box,
  Gamepad2,
  Users,
  Timer,
  Heart,
  Trophy,
  Target,
  Layers,
  Camera,
  FileText,
  Moon,
  Sun,
  Clock,
  Hourglass,
  Activity,
  Sparkles,
  Zap,
  Ghost,
  Calendar,
  Flame,
  Star,
  Crown,
  Shield,
  Dice5,
  Flash,
  Smile
};

export function AchievementsView({ achievements, lang }: AchievementsViewProps) {
  const t = ACHIEVEMENTS_T[lang];

  // Sort so unlocked ones come first, then others
  const sortedAchievements = [...achievements].sort((a, b) => {
    if (a.isUnlocked === b.isUnlocked) return 0;
    return a.isUnlocked ? -1 : 1;
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight text-slate-800">{t.title}</h2>
        <p className="text-sm text-slate-500 font-medium tracking-tight">{t.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {sortedAchievements
          .filter(achievement => !achievement.isHidden || achievement.isUnlocked)
          .map((achievement) => {
            const IconComponent = ICON_MAP[achievement.icon] || Trophy;
            
            const progressPercent = achievement.progress && achievement.target 
              ? Math.min(100, (achievement.progress / achievement.target) * 100) 
              : 0;

            const title = lang === 'zh' ? achievement.titleZh || achievement.title : achievement.title;
            const description = lang === 'zh' ? achievement.descriptionZh || achievement.description : achievement.description;

            return (
              <motion.div
                layout
                key={achievement.id}
                className={cn(
                  "p-6 rounded-3xl border transition-all duration-300 relative overflow-hidden",
                  achievement.isUnlocked 
                    ? "bg-white border-emerald-100 shadow-md shadow-emerald-500/5 group" 
                    : "bg-slate-50 border-slate-200 opacity-70"
                )}
              >
                <div className="flex gap-4 relative z-10">
                  <div className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 duration-500",
                    achievement.isUnlocked 
                      ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" 
                      : "bg-slate-200 text-slate-400"
                  )}>
                    {achievement.isUnlocked ? <IconComponent size={28} /> : <Lock size={24} />}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-800 mb-1">
                      {title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-tight mb-3 font-medium">
                      {description}
                    </p>
                    
                    {!achievement.isUnlocked && achievement.target && (
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                           <span>{t.progress}</span>
                           <span>{achievement.progress} / {achievement.target}</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            className="h-full bg-slate-400 rounded-full"
                          />
                        </div>
                      </div>
                    )}

                    {achievement.isHidden && achievement.isUnlocked && (
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-purple-50 text-purple-700 text-[10px] font-black uppercase tracking-widest rounded border border-purple-100 mb-2">
                         <Sparkles size={10} /> {t.hiddenFound}
                      </div>
                    )}

                    {achievement.isUnlocked && (
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-widest rounded border border-emerald-100 ml-2">
                         <Trophy size={10} /> {t.unlocked}
                      </div>
                    )}
                  </div>
                </div>

                {/* Decorative backgrounds */}
                {achievement.isUnlocked && (
                  <div className="absolute -bottom-4 -right-4 text-emerald-500/5 rotate-12 transition-transform group-hover:scale-125 duration-700">
                    <IconComponent size={120} />
                  </div>
                )}
              </motion.div>
            );
          })}

          {/* New "Hidden Achievements Pending" Card */}
          <div className="p-8 rounded-3xl border border-dashed border-slate-200 bg-slate-50/30 flex flex-col items-center justify-center text-center group sm:col-span-2">
            <div className="w-16 h-16 rounded-3xl bg-white border border-slate-100 flex items-center justify-center text-slate-300 mb-4 group-hover:rotate-12 transition-transform">
               <Ghost size={32} />
            </div>
            <h4 className="font-bold text-slate-600 mb-2">{t.waiting}</h4>
            <p className="text-xs text-slate-400 font-medium max-w-sm">
              {t.waitingDesc}
            </p>
          </div>
      </div>

      <div className="bg-[#0F172A] rounded-3xl p-8 text-white relative overflow-hidden">
         <div className="relative z-10 max-w-sm">
           <h3 className="text-xl font-bold mb-2 text-emerald-400">{t.pinnacle}</h3>
           <p className="text-sm text-slate-400 leading-relaxed font-medium">
             {t.pinnacleDesc}
           </p>
         </div>
         <div className="absolute top-0 right-0 w-48 h-full bg-gradient-to-l from-emerald-500/10 to-transparent"></div>
         <Trophy className="absolute -bottom-8 -right-8 w-40 h-40 text-emerald-500/5 -rotate-12" />
      </div>
    </div>
  );
}

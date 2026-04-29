import React from 'react';
import { motion } from 'motion/react';
import { X, Calendar, Clock, Trophy, Award, MapPin, Tag, Edit3, Trash2, Image as ImageIcon } from 'lucide-react';
import { GameSession, Language } from '../types';
import { cn } from '../lib/utils';

interface SessionDetailProps {
  session: GameSession;
  lang: Language;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const DETAIL_T = {
  en: {
    min: 'Min',
    standings: 'Standings & Results',
    winner: 'Grand Winner',
    expansions: 'Expansions',
    noExp: 'None used.',
    notes: 'Notes & Highlights',
    noNotes: 'No notes recorded for this session.',
    morePhotos: 'Additional Photos',
    edit: 'Edit Record',
    delete: 'Discard',
    confirmDelete: 'Are you sure you want to delete this session?'
  },
  zh: {
    min: '分鐘',
    standings: '排名與成就',
    winner: '最終勝出',
    expansions: '使用的是擴充',
    noExp: '此局未使用擴充。',
    notes: '對戰心得與精彩記錄',
    noNotes: '這場比賽沒有留下任何備註。',
    morePhotos: '更多現場照片',
    edit: '編輯戰報',
    delete: '刪除紀錄',
    confirmDelete: '確定要刪除這筆對戰紀錄嗎？'
  }
};

export function SessionDetail({ session, lang, onClose, onEdit, onDelete }: SessionDetailProps) {
  const t = DETAIL_T[lang];
  const winner = session.playerScores.find(p => p.isWinner);
  const [isConfirming, setIsConfirming] = React.useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />
      
      <motion.div 
        layoutId={`session-card-${session.id}`}
        className="relative bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Header Photo */}
        <div className="h-48 sm:h-64 bg-slate-100 relative overflow-hidden shrink-0">
          {session.photos.length > 0 ? (
            <img 
              src={session.photos[0]} 
              alt={session.gameTitle} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold uppercase">
              {session.gameTitle.substring(0, 2)}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/40 text-white rounded-full backdrop-blur-md transition-all z-10"
          >
            <X size={20} />
          </button>
          
          <div className="absolute bottom-6 left-8 right-8 text-white">
            <h2 className="text-3xl font-black uppercase tracking-tight mb-1">{session.gameTitle}</h2>
            <div className="flex flex-wrap gap-4 text-xs font-bold uppercase tracking-widest text-white/80">
              <span className="flex items-center gap-1.5"><Calendar size={14} className="text-emerald-400" /> {session.date}</span>
              <span className="flex items-center gap-1.5"><Clock size={14} className="text-emerald-400" /> {session.durationMinutes} {t.min}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
          {/* Winners Section */}
          <div className="space-y-4">
             <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
               <Trophy size={14} className="text-emerald-500" /> {t.standings}
             </h3>
             <div className="grid gap-3">
                {session.playerScores.sort((a, b) => b.score - a.score).map((p, idx) => (
                  <div key={p.id} className={cn(
                    "flex items-center justify-between p-4 rounded-2xl border transition-all",
                    p.isWinner ? "bg-emerald-50 border-emerald-100 shadow-sm" : "bg-slate-50 border-slate-100"
                  )}>
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-xs font-black",
                        p.isWinner ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"
                      )}>
                        {idx + 1}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{p.playerName}</p>
                        {p.role && <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter italic">{p.role}</p>}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-black text-slate-900">{p.score}</p>
                      {p.isWinner && <p className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">{t.winner}</p>}
                    </div>
                  </div>
                ))}
             </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-4">
               <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.expansions}</h3>
               {session.expansions.length > 0 ? (
                 <div className="flex flex-wrap gap-2">
                    {session.expansions.map(exp => (
                      <span key={exp} className="px-3 py-1 bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-widest rounded border border-indigo-100">
                        {exp}
                      </span>
                    ))}
                 </div>
               ) : (
                 <p className="text-xs text-slate-400 italic">{t.noExp}</p>
               )}
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.notes}</h3>
              <p className="text-sm text-slate-600 leading-relaxed font-medium">
                {session.notes || t.noNotes}
              </p>
            </div>
          </div>

          {/* Secondary Photos */}
          {session.photos.length > 1 && (
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <ImageIcon size={14} className="text-indigo-500" /> {t.morePhotos}
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                {session.photos.slice(1).map((photo, i) => (
                  <div key={i} className="aspect-square rounded-2xl overflow-hidden border border-slate-100 group">
                    <img 
                      src={photo} 
                      alt={`Gallery ${i}`} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-4 shrink-0">
          <button 
            onClick={onEdit}
            className="flex-1 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
          >
            <Edit3 size={18} />
            {t.edit}
          </button>
          {isConfirming ? (
            <div className="flex-1 flex gap-2">
              <button 
                onClick={async () => {
                  setIsConfirming(false);
                  await onDelete();
                  onClose();
                }}
                className="flex-[2] py-3 bg-rose-100 text-rose-600 font-bold hover:bg-rose-200 rounded-xl transition-all flex items-center justify-center"
              >
                {lang === 'zh' ? '確認刪除' : 'Confirm'}
              </button>
              <button 
                onClick={() => setIsConfirming(false)}
                className="flex-1 py-3 bg-white text-slate-500 font-bold rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex items-center justify-center"
              >
                {lang === 'zh' ? '取消' : 'Cancel'}
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setIsConfirming(true)}
              className="flex-1 py-3 text-rose-600 font-bold hover:bg-rose-50 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <Trash2 size={18} />
              {t.delete}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

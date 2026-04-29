import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, X, Camera, Calendar, Clock, Award, Users, Tag, Save, Zap, Globe, Trophy } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { GameSession, PlayerScore, Language } from '../types';
import { cn } from '../lib/utils';
import { fetchGameInfo } from '../services/bggService';

interface PlayFormProps {
  onSave: (session: GameSession) => void;
  onCancel: () => void;
  suggestions: { gameTitles: string[], playerNames: string[] };
  initialData?: GameSession;
  lang: Language;
}

const FORM_T = {
  en: {
    title: 'New Play Session',
    subtitle: 'Record your board game victory or defeat.',
    gameTitle: 'Game Title',
    bggLinked: 'Linked to BGG',
    bggSearching: 'Searching BGG...',
    bggManualSearch: 'Manual BGG Link',
    bggManualSearchPlaceholder: 'Type english name to search BGG...',
    gamePlaceholder: 'e.g. Ark Nova',
    date: 'Date',
    duration: 'Duration (min)',
    players: 'Players & Results',
    addPlayer: 'Add Player',
    playerName: 'Player Name',
    score: 'Score',
    role: 'Role / Clan / Specialization',
    expansions: 'Expansions Used',
    expPlaceholder: 'Type expansion name and press Enter...',
    photos: 'Photos & Memories',
    upload: 'Upload',
    notes: 'Notes & Review',
    notesPlaceholder: 'How did the game go? Any major highlights?',
    cancel: 'Cancel',
    save: 'Save Play Log'
  },
  zh: {
    title: '新增對戰戰報',
    subtitle: '記錄你的桌遊歷史，無論是輝煌的勝利還是慘痛的教訓。',
    gameTitle: '桌遊名稱',
    bggLinked: '已連結 BGG 數據庫',
    bggSearching: '搜尋 BGG 中...',
    bggManualSearch: '手動關聯 BGG',
    bggManualSearchPlaceholder: '輸入英文名稱以搜尋 BGG...',
    gamePlaceholder: '例如：方舟動物園、璀璨寶石',
    date: '對戰日期',
    duration: '遊玩時長 (分鐘)',
    players: '參與玩家與得分',
    addPlayer: '新增玩家',
    playerName: '玩家名稱',
    score: '得分',
    role: '角色 / 種族 / 專長',
    expansions: '使用的擴充',
    expPlaceholder: '輸入擴充名稱後按 Enter...',
    photos: '相片與回憶',
    upload: '上傳',
    notes: '心得與講評',
    notesPlaceholder: '這場比賽發生了什麼有趣的事？有什麼關鍵轉折嗎？',
    cancel: '取消',
    save: '儲存對戰紀錄'
  }
};

export function PlayForm({ onSave, onCancel, suggestions, initialData, lang }: PlayFormProps) {
  const t = FORM_T[lang];
  const [gameTitle, setGameTitle] = useState(initialData?.gameTitle || '');
  const [bggThumb, setBggThumb] = useState<string | null>(null);
  const [bggId, setBggId] = useState<string | null>(initialData?.bggId || null);
  const [isFetchingBgg, setIsFetchingBgg] = useState(false);
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [duration, setDuration] = useState(initialData?.durationMinutes || 60);
  const [expansions, setExpansions] = useState<string[]>(initialData?.expansions || []);
  const [newExp, setNewExp] = useState('');
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [photos, setPhotos] = useState<string[]>(initialData?.photos || []);
  const [playerScores, setPlayerScores] = useState<PlayerScore[]>(
    initialData?.playerScores || [
      { id: uuidv4(), playerName: '', role: '', score: 0, isWinner: false, isTieBreaker: false }
    ]
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [bggTitle, setBggTitle] = useState<string | null>(null);
  const [showManualBgg, setShowManualBgg] = useState(false);
  const [manualBggQuery, setManualBggQuery] = useState('');

  // Auto-fetch BGG Info
  useEffect(() => {
    if (showManualBgg) return;

    const timer = setTimeout(async () => {
      if (gameTitle.trim().length > 2) {
        setIsFetchingBgg(true);
        const { thumbnail, bggId: fetchedBggId, bggTitle: fetchedBggTitle } = await fetchGameInfo(gameTitle);
        setBggThumb(thumbnail);
        setBggId(fetchedBggId);
        setBggTitle(fetchedBggTitle);
        setIsFetchingBgg(false);
      } else {
        setBggThumb(null);
        setBggId(null);
        setBggTitle(null);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [gameTitle, showManualBgg]);

  // Manual fetch BGG Info
  useEffect(() => {
    if (!showManualBgg) return;

    const timer = setTimeout(async () => {
      if (manualBggQuery.trim().length > 2) {
        setIsFetchingBgg(true);
        const { thumbnail, bggId: fetchedBggId, bggTitle: fetchedBggTitle } = await fetchGameInfo(manualBggQuery);
        if (fetchedBggId) {
          setBggThumb(thumbnail);
          setBggId(fetchedBggId);
          setBggTitle(fetchedBggTitle);
          setShowManualBgg(false);
          setManualBggQuery('');
        }
        setIsFetchingBgg(false);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [manualBggQuery, showManualBgg]);

  const handleAddExpansion = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newExp.trim()) {
      e.preventDefault();
      setExpansions([...expansions, newExp.trim()]);
      setNewExp('');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPhotos(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const addPlayer = () => {
    setPlayerScores([...playerScores, { 
      id: uuidv4(), 
      playerName: '', 
      role: '', 
      score: 0, 
      isWinner: false, 
      isTieBreaker: false 
    }]);
  };

  const removePlayer = (id: string) => {
    setPlayerScores(playerScores.filter(p => p.id !== id));
  };

  const updatePlayer = (id: string, updates: Partial<PlayerScore>) => {
    setPlayerScores(playerScores.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameTitle.trim()) return;

    // Merge BGG thumb into photos if it exists and isn't already there
    const finalPhotos = [...photos];
    if (bggThumb && !finalPhotos.includes(bggThumb)) {
      finalPhotos.unshift(bggThumb);
    }

    const session: GameSession = {
      id: initialData?.id || uuidv4(),
      gameTitle,
      bggId: bggId || null,
      date,
      durationMinutes: duration,
      expansions,
      notes,
      photos: finalPhotos,
      playerScores,
      createdAt: initialData?.createdAt || Date.now()
    };

    onSave(session);
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-200 mb-20 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800">{t.title}</h2>
          <p className="text-sm text-slate-400 font-medium">{t.subtitle}</p>
        </div>
        <button onClick={onCancel} className="p-2 text-slate-300 hover:text-slate-500 transition-colors">
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Info */}
        <div className="space-y-6">
          <div className="space-y-2 relative">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">{t.gameTitle}</label>
              <AnimatePresence>
                {bggThumb && (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center gap-1.5 px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-black rounded uppercase tracking-widest border border-indigo-100"
                  >
                    <Globe size={10} /> {bggTitle ? `${t.bggLinked}: ${bggTitle}` : t.bggLinked}
                  </motion.div>
                )}
                {isFetchingBgg && (
                   <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 animate-pulse"
                   >
                     {t.bggSearching}
                   </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="flex gap-4">
               {bggThumb && (
                 <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-slate-200 shadow-sm"
                 >
                   <img src={bggThumb} alt="BGG" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                 </motion.div>
               )}
               <div className="flex-1">
                <input
                  required
                  list="game-suggestions"
                  value={gameTitle}
                  onChange={e => setGameTitle(e.target.value)}
                  placeholder={t.gamePlaceholder}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold"
                />
                <datalist id="game-suggestions">
                  {suggestions.gameTitles.map(t => <option key={t} value={t} />)}
                </datalist>
                
                {/* Manual BGG Search Trigger */}
                {!showManualBgg && !bggId && gameTitle.length > 2 && !isFetchingBgg && (
                  <button
                    type="button"
                    onClick={() => setShowManualBgg(true)}
                    className="mt-2 text-[10px] font-bold text-indigo-500 uppercase tracking-widest hover:text-indigo-600 transition-colors flex items-center gap-1"
                  >
                    <Zap size={12} /> {t.bggManualSearch}
                  </button>
                )}

                {/* Manual BGG Search Input */}
                <AnimatePresence>
                  {showManualBgg && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-3 relative"
                    >
                      <input
                        value={manualBggQuery}
                        onChange={e => setManualBggQuery(e.target.value)}
                        placeholder={t.bggManualSearchPlaceholder}
                        className="w-full px-4 py-2 bg-indigo-50/50 border border-indigo-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-xs text-indigo-900 placeholder:text-indigo-300"
                        autoFocus
                      />
                      <button 
                        type="button"
                        onClick={() => { setShowManualBgg(false); setManualBggQuery(''); }}
                        className="absolute right-2 top-2 p-0.5 text-indigo-300 hover:text-indigo-500 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">{t.date}</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3.5 text-slate-400" size={16} />
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">{t.duration}</label>
              <div className="relative">
                <Clock className="absolute left-3 top-3.5 text-slate-400" size={16} />
                <input
                  type="number"
                  value={duration}
                  onChange={e => setDuration(Number(e.target.value))}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Players & Scores */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
             <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">{t.players}</label>
             <button 
              type="button" 
              onClick={addPlayer}
              className="text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1 text-[10px] uppercase tracking-widest"
            >
              <Plus size={14} /> {t.addPlayer}
            </button>
          </div>

          <div className="space-y-4">
            {playerScores.map((p) => (
              <div key={p.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex gap-2">
                  <div className="flex-[2] relative">
                    <input
                      placeholder={t.playerName}
                      list="player-suggestions"
                      value={p.playerName}
                      onChange={e => updatePlayer(p.id, { playerName: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="flex-[1]">
                    <input
                      placeholder={t.score}
                      type="number"
                      value={p.score}
                      onChange={e => updatePlayer(p.id, { score: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500 font-bold text-center"
                    />
                  </div>
                  <button 
                    type="button"
                    onClick={() => updatePlayer(p.id, { isWinner: !p.isWinner })}
                    className={cn(
                      "p-2 rounded-lg border transition-all",
                      p.isWinner ? "bg-emerald-500 border-emerald-500 text-white" : "bg-white border-slate-200 text-slate-300 hover:border-emerald-200"
                    )}
                  >
                    <Trophy size={18} />
                  </button>
                  {playerScores.length > 1 && (
                    <button 
                      type="button" 
                      onClick={() => removePlayer(p.id)}
                      className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
                <input
                  placeholder={t.role}
                  value={p.role}
                  onChange={e => updatePlayer(p.id, { role: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-xs text-slate-500 italic"
                />
              </div>
            ))}
            <datalist id="player-suggestions">
              {suggestions.playerNames.map(n => <option key={n} value={n} />)}
            </datalist>
          </div>
        </div>

        {/* Expansions */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">{t.expansions}</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {expansions.map((exp, idx) => (
              <span key={idx} className="bg-indigo-50 text-indigo-700 border border-indigo-100 font-bold text-[10px] uppercase px-3 py-1 rounded flex items-center gap-2">
                {exp}
                <X size={12} className="cursor-pointer" onClick={() => setExpansions(expansions.filter((_, i) => i !== idx))} />
              </span>
            ))}
          </div>
          <input
            placeholder={t.expPlaceholder}
            value={newExp}
            onChange={e => setNewExp(e.target.value)}
            onKeyDown={handleAddExpansion}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
          />
        </div>

        {/* Photos */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">{t.photos}</label>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
            {photos.map((p, idx) => (
              <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group border border-slate-200">
                <img src={p} alt="Upload" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                <button 
                  type="button"
                  onClick={() => setPhotos(photos.filter((_, i) => i !== idx))}
                  className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="aspect-square rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 hover:border-emerald-300 hover:text-emerald-500 hover:bg-emerald-50 transition-all group"
            >
              <Camera size={20} className="group-hover:scale-110 transition-transform" />
              <span className="text-[8px] font-bold uppercase mt-1">{t.upload}</span>
            </button>
          </div>
          <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} multiple accept="image/*" className="hidden" />
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">{t.notes}</label>
          <textarea
            rows={3}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder={t.notesPlaceholder}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none resize-none transition-all"
          />
        </div>

        <div className="pt-6 flex gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-4 text-sm font-bold text-slate-500 border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            className="flex-[2] py-4 bg-[#0F172A] text-white rounded-xl font-bold shadow-xl shadow-slate-900/10 hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <Save size={18} />
            {t.save}
          </button>
        </div>
      </form>
    </div>
  );
}

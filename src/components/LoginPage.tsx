import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { LogIn, Gamepad2, Trophy, Users, AlertCircle, User as UserIcon, ArrowRight } from 'lucide-react';
import { useAuth } from './AuthProvider';
import { loginAsGuest, updateUserProfile } from '../lib/firebase';

export function LoginPage() {
  const { login } = useAuth();
  const [isInIframe, setIsInIframe] = useState(false);
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestLoading, setGuestLoading] = useState(false);

  useEffect(() => {
    try {
      setIsInIframe(window.self !== window.top);
    } catch (e) {
      setIsInIframe(true);
    }
    
    const savedName = localStorage.getItem('meeplelog_guest_name');
    if (savedName) {
      setGuestName(savedName);
      setIsGuestMode(true);
    }
  }, []);

  const handleGuestLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!guestName.trim()) return;
    
    setGuestLoading(true);
    try {
      const credential = await loginAsGuest();
      await updateUserProfile(credential.user, { displayName: guestName.trim() });
      localStorage.setItem('meeplelog_guest_name', guestName.trim());
      // AuthProvider will automatically pick up the valid session
    } catch (error: any) {
      console.error("Guest login failed:", error);
      if (error.code === 'auth/operation-not-allowed') {
        alert("開發者尚未在 Firebase Console 啟用「匿名登入 (Anonymous)」功能，請前往 Firebase Console > Authentication > Sign-in method 啟用。");
      } else {
        alert("訪客登入發生錯誤: " + error.message);
      }
    } finally {
      setGuestLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/5 rounded-full blur-3xl animate-pulse" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full text-center space-y-8 relative z-10"
      >
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-3xl shadow-xl shadow-slate-200/50 mb-4 group hover:scale-110 transition-transform duration-500">
            <Gamepad2 size={48} className="text-emerald-500" />
          </div>
          <h1 className="text-4xl font-black text-slate-800 tracking-tight">MeepleLog</h1>
          <p className="text-slate-500 font-medium text-lg px-8">紀錄你的每一場桌遊史詩，分析勝率，解鎖成就。</p>
        </div>

        <div className="grid grid-cols-1 gap-6 text-left">
          <FeatureItem 
            icon={<Trophy className="text-[#D4AF37]" />} 
            title="數據分析" 
            desc="追蹤每一場比賽，查看誰才是真正的桌遊大師。" 
          />
          <FeatureItem 
            icon={<Users className="text-indigo-500" />} 
            title="雲端同步" 
            desc="登入帳號，在任何裝置上存取你的遊玩紀錄。" 
          />
        </div>

        <div className="flex flex-col gap-3">
          {!isGuestMode ? (
            <>
              <button 
                onClick={() => login()}
                className="w-full py-5 bg-white border border-slate-200 rounded-3xl shadow-lg shadow-slate-200/50 flex items-center justify-center gap-4 hover:bg-slate-50 transition-all active:scale-95 group"
              >
                <img src="https://www.google.com/favicon.ico" alt="Google" className="w-6 h-6" />
                <span className="font-bold text-slate-700">使用 Google 帳號登入</span>
                <LogIn size={20} className="text-slate-400 group-hover:text-emerald-500 transition-colors" />
              </button>
              
              <button 
                onClick={() => setIsGuestMode(true)}
                className="w-full py-4 bg-transparent border-2 border-dashed border-slate-200 rounded-3xl flex items-center justify-center gap-3 hover:bg-slate-100/50 transition-all active:scale-95 text-slate-500 font-bold"
              >
                <UserIcon size={18} />
                <span>無帳號訪客登入</span>
              </button>
            </>
          ) : (
            <form onSubmit={handleGuestLogin} className="w-full bg-white border border-slate-200 rounded-3xl p-5 shadow-lg shadow-slate-200/50 space-y-4">
              <div className="text-left">
                <label htmlFor="guestName" className="block text-sm font-bold text-slate-700 mb-2">訪客名稱</label>
                <input
                  id="guestName"
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="例如：桌遊小天才..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium text-slate-700"
                />
              </div>
              <div className="flex gap-2">
                <button 
                  type="button"
                  onClick={() => setIsGuestMode(false)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-colors"
                >
                  返回
                </button>
                <button 
                  type="submit"
                  disabled={guestLoading || !guestName.trim()}
                  className="flex-[2] py-3 bg-emerald-500 text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-emerald-500/20"
                >
                  {guestLoading ? '登入中...' : '開始紀錄'}
                  {!guestLoading && <ArrowRight size={18} />}
                </button>
              </div>
            </form>
          )}
          
          {isInIframe && !isGuestMode && (
             <div className="mt-4 flex items-start gap-3 p-4 bg-orange-50/80 border border-orange-200 text-orange-800 rounded-2xl text-left text-sm backdrop-blur-sm">
               <AlertCircle className="w-5 h-5 shrink-0 text-orange-500" />
               <p className="font-medium leading-relaxed">
                 若 Google 登入顯示「不符合 Google 使用安全瀏覽器的政策」，請點選畫面上方工具列的 <span className="font-bold">「在新分頁中開啟 (↗)」</span>，即可正常登入。
               </p>
             </div>
          )}
        </div>

        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest pt-4">
          Start your journey • No commitment required
        </p>
      </motion.div>
    </div>
  );
}

function FeatureItem({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex gap-4 p-4 rounded-2xl bg-white border border-slate-100 shadow-sm">
      <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <h3 className="font-bold text-slate-800 leading-none mb-1">{title}</h3>
        <p className="text-xs text-slate-400 font-medium leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

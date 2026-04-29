import { useState, useEffect, useMemo } from 'react';
import { collection, query, onSnapshot, doc, setDoc, deleteDoc, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { GameSession, PlayerStats, Achievement } from '../types';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';

export function usePlayTracker(userId: string | undefined) {
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!userId) {
      setSessions([]);
      setIsLoaded(true);
      return;
    }

    const sessionsRef = collection(db, 'users', userId, 'sessions');
    const q = query(sessionsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as GameSession));
      setSessions(docs);
      setIsLoaded(true);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${userId}/sessions`);
    });

    return () => unsubscribe();
  }, [userId]);

  const addSession = async (session: GameSession) => {
    if (!userId) return;
    const sessionWithUser = { ...session, userId };
    const docRef = doc(db, 'users', userId, 'sessions', session.id);
    try {
      await setDoc(docRef, sessionWithUser);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docRef.path);
    }
  };

  const updateSession = async (updatedSession: GameSession) => {
    if (!userId) return;
    const sessionWithUser = { ...updatedSession, userId };
    const docRef = doc(db, 'users', userId, 'sessions', updatedSession.id);
    try {
      await setDoc(docRef, sessionWithUser, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docRef.path);
    }
  };

  const deleteSession = async (id: string) => {
    if (!userId) return;
    const docRef = doc(db, 'users', userId, 'sessions', id);
    try {
      await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docRef.path);
    }
  };

  const stats = useMemo((): PlayerStats[] => {
    const statsMap: { [name: string]: PlayerStats } = {};
    // Map of bggId to canonical name
    const bggIdToName: { [id: string]: string } = {};

    sessions.forEach((session) => {
      if (session.bggId) {
        // Use the most recent gameTitle as canonical name for this bggId
        bggIdToName[session.bggId] = session.gameTitle;
      }

      session.playerScores.forEach((score) => {
        if (!statsMap[score.playerName]) {
          statsMap[score.playerName] = {
            playerName: score.playerName,
            totalPlays: 0,
            wins: 0,
            winRate: 0,
            highScore: 0,
            gamesPlayed: {},
          };
        }

        const pStats = statsMap[score.playerName];
        pStats.totalPlays += 1;
        if (score.isWinner) pStats.wins += 1;
        if (score.score > pStats.highScore) pStats.highScore = score.score;
        
        // Group by bggId if available
        const gameKey = session.bggId || session.gameTitle;
        pStats.gamesPlayed[gameKey] = (pStats.gamesPlayed[gameKey] || 0) + 1;
        pStats.winRate = (pStats.wins / pStats.totalPlays) * 100;
      });
    });

    // After grouping, we might want to convert bggId keys back to titles for display
    // However, StatsView might be expecting titles.
    // In StatsView, let's make it smarter or transform it here.
    // Actually, I'll transform the gamesPlayed keys back to Names if they were BGG IDs.
    const normalizedStats = Object.values(statsMap).map(p => {
      const normalizedGames: { [title: string]: number } = {};
      Object.entries(p.gamesPlayed).forEach(([key, count]) => {
        const title = bggIdToName[key] || key;
        normalizedGames[title] = (normalizedGames[title] || 0) + count;
      });
      return { ...p, gamesPlayed: normalizedGames };
    });

    return normalizedStats.sort((a, b) => b.winRate - a.winRate);
  }, [sessions]);

  const suggestions = useMemo(() => {
    const games = new Set<string>();
    const players = new Set<string>();
    
    sessions.forEach(s => {
      games.add(s.gameTitle);
      s.playerScores.forEach(p => players.add(p.playerName));
    });

    return {
      gameTitles: Array.from(games),
      playerNames: Array.from(players)
    };
  }, [sessions]);

  const achievements = useMemo((): Achievement[] => {
    const totalPlays = sessions.length;
    const uniqueGames = new Set(sessions.map(s => s.bggId || s.gameTitle)).size;
    const uniquePlayers = new Set(sessions.flatMap(s => s.playerScores.map(p => p.playerName))).size;
    const maxDuration = Math.max(0, ...sessions.map(s => s.durationMinutes));
    
    // Find the most played game count
    const gameCounts: { [key: string]: number } = {};
    sessions.forEach(s => {
      const key = s.bggId || s.gameTitle;
      gameCounts[key] = (gameCounts[key] || 0) + 1;
    });
    const maxReplay = Math.max(0, ...Object.values(gameCounts));

    // Experience stats
    const winCounts: { [key: string]: number } = {};
    sessions.forEach(s => {
       s.playerScores.forEach(p => {
         if (p.isWinner) winCounts[p.playerName] = (winCounts[p.playerName] || 0) + 1;
       });
    });
    const maxWins = Math.max(0, ...Object.values(winCounts));

    // Hidden logic: Late night / Early morning
    const hasLateNight = sessions.some(s => {
      const hour = new Date(s.createdAt).getHours();
      return hour >= 0 && hour < 5;
    });
    const hasEarlyMorning = sessions.some(s => {
      const hour = new Date(s.createdAt).getHours();
      return hour >= 5 && hour < 9;
    });

    // Content stats
    const totalPhotos = sessions.reduce((acc, s) => acc + (s.photos?.length || 0), 0);
    const totalNotes = sessions.filter(s => (s.notes || '').trim().length > 10).length;
    const totalExpansionsArray = sessions.flatMap(s => s.expansions || []);
    const totalExpansions = new Set(totalExpansionsArray).size;
    const totalDuration = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);

    // BGA Inspired / Deep stats
    const weekendPlays = sessions.filter(s => {
      const day = new Date(s.createdAt).getDay();
      return day === 0 || day === 6;
    }).length;

    // Hidden logic calculations
    const hasSolo = sessions.some(s => s.playerScores.length === 1);
    const hasZeroOrOne = sessions.some(s => s.playerScores.some(p => p.score === 0 || p.score === 1));
    const hasLuckySeven = sessions.some(s => s.playerScores.some(p => p.score === 7 || p.score === 77));
    const isPalindrome = (n: number) => {
      if (n < 10) return false;
      const s = n.toString();
      return s === s.split('').reverse().join('');
    };
    const hasPalindrome = sessions.some(s => s.playerScores.some(p => isPalindrome(p.score)));
    
    const hasInsomniac = sessions.some(s => new Date(s.createdAt).getHours() === 3);
    const hasFlash = sessions.some(s => s.durationMinutes > 0 && s.durationMinutes <= 5);
    const hasEpic = sessions.some(s => s.durationMinutes >= 360);
    const hasTieBreaker = sessions.some(s => s.playerScores.some(p => p.isTieBreaker));
    const hasPacifists = sessions.some(s => s.playerScores.length > 1 && s.playerScores.every(p => !p.isWinner));
    const hasPhotogenic = sessions.some(s => (s.photos?.length || 0) >= 5);
    const hasProlific = sessions.some(s => (s.notes || '').length >= 100);
    
    const today = new Date();
    const isPiDay = sessions.some(s => {
      const d = new Date(s.createdAt);
      return d.getMonth() === 2 && d.getDate() === 14;
    });
    const isNewYear = sessions.some(s => {
      const d = new Date(s.createdAt);
      return d.getMonth() === 0 && d.getDate() === 1;
    });

    return [
      {
        id: 'first-game',
        title: '新手工匠',
        description: '紀錄第 1 局桌遊。',
        icon: 'Box',
        isUnlocked: totalPlays >= 1,
        progress: totalPlays,
        target: 1
      },
      {
        id: 'variety-seeker',
        title: '博採眾長',
        description: '玩過 10 種不同的桌遊。',
        icon: 'Gamepad2',
        isUnlocked: uniqueGames >= 10,
        progress: uniqueGames,
        target: 10
      },
      {
        id: 'game-geek',
        title: '桌遊極客',
        description: '玩過 25 種不同的桌遊。',
        icon: 'Crown',
        isUnlocked: uniqueGames >= 25,
        progress: uniqueGames,
        target: 25
      },
      {
        id: 'social-butterfly',
        title: '交友廣闊',
        description: '與 10 位不同的玩家一起同樂。',
        icon: 'Users',
        isUnlocked: uniquePlayers >= 10,
        progress: uniquePlayers,
        target: 10
      },
      {
        id: 'party-animal',
        title: '派對之星',
        description: '與 50 位不同的玩家一起同樂。',
        icon: 'Smile',
        isUnlocked: uniquePlayers >= 50,
        progress: uniquePlayers,
        target: 50
      },
      {
        id: 'marathoner',
        title: '長時間競走',
        description: '完成一場超過 180 分鐘的史詩重策遊戲。',
        icon: 'Timer',
        isUnlocked: maxDuration >= 180,
        progress: maxDuration,
        target: 180
      },
      {
        id: 'dedicated-gamer',
        title: '忠實粉絲',
        description: '將同一款遊戲玩超過 10 次。',
        icon: 'Heart',
        isUnlocked: maxReplay >= 10,
        progress: maxReplay,
        target: 10
      },
      {
        id: 'winners-circle',
        title: '勝利大師',
        description: '累計獲得 10 次勝利 (任何玩家)。',
        icon: 'Trophy',
        isUnlocked: maxWins >= 10,
        progress: maxWins,
        target: 10
      },
      {
        id: 'expansionist',
        title: '擴展領域',
        description: '嘗試過 5 種不同的擴充。',
        icon: 'Layers',
        isUnlocked: totalExpansions >= 5,
        progress: totalExpansions,
        target: 5
      },
      {
        id: 'photo-enthusiast',
        title: '快門愛好者',
        description: '在紀錄中上傳超過 10 張照片。',
        icon: 'Camera',
        isUnlocked: totalPhotos >= 10,
        progress: totalPhotos,
        target: 10
      },
      {
        id: 'historian',
        title: '桌遊史學家',
        description: '撰寫超過 10 份詳細的遊玩筆記。',
        icon: 'FileText',
        isUnlocked: totalNotes >= 10,
        progress: totalNotes,
        target: 10
      },
      {
        id: 'weekend-warrior',
        title: '週末戰士',
        description: '在週末進行 10 場遊戲紀錄。',
        icon: 'Activity',
        isUnlocked: weekendPlays >= 10,
        progress: weekendPlays,
        target: 10
      },
      // Hidden achievements
      {
        id: 'night-owl',
        title: '午夜狂歡',
        description: '在凌晨 0:00 到 5:00 之間紀錄一場遊戲。',
        icon: 'Moon',
        isUnlocked: hasLateNight,
        isHidden: true,
        hint: '在最安靜的時間點燃最熱烈的戰火。'
      },
      {
        id: 'insomniac',
        title: '失眠玩家',
        description: '在凌晨 3:00 紀錄一場遊戲。',
        icon: 'Ghost',
        isUnlocked: hasInsomniac,
        isHidden: true,
        hint: '這個時間還在動腦，你的大腦還在燃燒嗎？'
      },
      {
        id: 'early-bird',
        title: '晨間喚醒',
        description: '在早上 5:00 到 9:00 之間紀錄一場遊戲。',
        icon: 'Sun',
        isUnlocked: hasEarlyMorning,
        isHidden: true,
        hint: '用遊戲開啟嶄新的一天。'
      },
      {
        id: 'solo-journey',
        title: '孤獨的人不寂寞',
        description: '紀錄一場單人遊戲。',
        icon: 'Target',
        isUnlocked: hasSolo,
        isHidden: true,
        hint: '有時候，最強大的對手就是自己。'
      },
      {
        id: 'binary-player',
        title: '二进制玩家',
        description: '在遊戲中獲得 0 或 1 分。',
        icon: 'Zap',
        isUnlocked: hasZeroOrOne,
        isHidden: true,
        hint: '極簡主義也是一種藝術。'
      },
      {
        id: 'lucky-sevens',
        title: '幸運之神',
        description: '獲得 7 或 77 分。',
        icon: 'Star',
        isUnlocked: hasLuckySeven,
        isHidden: true,
        hint: '幸運女神似乎對你特別關照。'
      },
      {
        id: 'palindrome-master',
        title: '對稱美學',
        description: '獲得一個鏡像分數（如 22, 121）。',
        icon: 'Shield',
        isUnlocked: hasPalindrome,
        isHidden: true,
        hint: '從前面看，從後面看，一切都是平衡的。'
      },
      {
        id: 'flash-gamer',
        title: '閃電俠',
        description: '紀錄一場不超過 5 分鐘的遊戲。',
        icon: 'Flash',
        isUnlocked: hasFlash,
        isHidden: true,
        hint: '來去一陣風，這是一場閃電戰。'
      },
      {
        id: 'epic-saga',
        title: '史詩傳說',
        description: '紀錄一場超過 6 小時（360分鐘）的遊戲。',
        icon: 'Hourglass',
        isUnlocked: hasEpic,
        isHidden: true,
        hint: '這不是遊戲，這是一段人生經歷。'
      },
      {
        id: 'tie-breaker-king',
        title: '平局王者',
        description: '透過平局微弱優勢判定獲得勝利。',
        icon: 'Dice5',
        isUnlocked: hasTieBreaker,
        isHidden: true,
        hint: '規則中的細節，決定了最終的榮耀。'
      },
      {
        id: 'pacifist',
        title: '和平主義者',
        description: '紀錄一場沒有任何人獲勝的對局。',
        icon: 'Heart',
        isUnlocked: hasPacifists,
        isHidden: true,
        hint: '玩得開心，比輸贏更重要。'
      },
      {
        id: 'pi-day-gamer',
        title: 'π 的門徒',
        description: '在 3 月 14 日分享你的遊玩紀錄。',
        icon: 'Sparkles',
        isUnlocked: isPiDay,
        isHidden: true,
        hint: '圓周率日，適合計算複雜的勝率。'
      },
      {
        id: 'new-year-pioneer',
        title: '新年先鋒',
        description: '在 1 月 1 日紀錄當年的第一場遊戲。',
        icon: 'Flame',
        isUnlocked: isNewYear,
        isHidden: true,
        hint: '新年的第一個小時，你選擇了與桌遊共度。'
      },
      {
        id: 'prolific-writer',
        title: '文采斐然',
        description: '單次遊玩紀錄中撰寫超過 100 字筆記。',
        icon: 'FileText',
        isUnlocked: hasProlific,
        isHidden: true,
        hint: '你的遊玩筆記，幾乎可以出一本書了。'
      },
      {
        id: 'photogenic-session',
        title: '鏡頭寵兒',
        description: '在單次紀錄中上傳 5 張以上的照片。',
        icon: 'Camera',
        isUnlocked: hasPhotogenic,
        isHidden: true,
        hint: '捕捉每個精彩瞬間，這是你的桌遊相簿。'
      },
      {
        id: 'hidden-explorer',
        title: '秘境探險家',
        description: '還有許多隱藏成就等待開發，繼續探索桌遊世界吧！',
        icon: 'Sparkles',
        isUnlocked: false,
        isHidden: false,
        hint: '在平凡的紀錄中尋找不平凡的瞬間。'
      }
    ];
  }, [sessions]);

  return {
    sessions,
    addSession,
    updateSession,
    deleteSession,
    stats,
    suggestions,
    achievements,
    isLoaded,
  };
}

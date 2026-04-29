/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { PlayList } from './components/PlayList';
import { PlayForm } from './components/PlayForm';
import { StatsView } from './components/StatsView';
import { AchievementsView } from './components/AchievementsView';
import { SessionDetail } from './components/SessionDetail';
import { usePlayTracker } from './hooks/usePlayTracker';
import { GameSession, Language } from './types';
import { AnimatePresence } from 'motion/react';
import { useAuth } from './components/AuthProvider';
import { LoginPage } from './components/LoginPage';

export default function App() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<any>('dashboard');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [lang, setLang] = useState<Language>('zh');
  const [searchQuery, setSearchQuery] = useState('');

  const { 
    sessions, 
    addSession, 
    updateSession,
    deleteSession, 
    stats, 
    suggestions, 
    achievements, 
    isLoaded 
  } = usePlayTracker(user?.uid);

  const handleSave = async (session: GameSession) => {
    if (editingSessionId) {
      await updateSession(session);
      setEditingSessionId(null);
    } else {
      await addSession(session);
    }
    setActiveTab('history');
  };

  const selectedSession = sessions.find(s => s.id === selectedSessionId);
  const editingSession = sessions.find(s => s.id === editingSessionId);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const renderContent = () => {
    if (!isLoaded) return <div className="flex items-center justify-center p-20 text-slate-400 font-bold uppercase tracking-widest text-xs">Loading BoardGame Era...</div>;

    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            sessions={sessions} 
            stats={stats} 
            lang={lang}
            onViewAll={() => setActiveTab('history')} 
            onViewStats={() => setActiveTab('stats')}
            onNewPlay={() => setActiveTab('new')}
            onViewSession={(id) => setSelectedSessionId(id)}
          />
        );
      case 'history':
        return (
          <PlayList 
            sessions={sessions} 
            lang={lang}
            searchQuery={searchQuery}
            onDelete={deleteSession} 
            onViewSession={(id) => setSelectedSessionId(id)}
          />
        );
      case 'stats':
        return (
          <StatsView sessions={sessions} stats={stats} lang={lang} />
        );
      case 'achievements':
        return (
          <AchievementsView achievements={achievements} lang={lang} />
        );
      case 'new':
        return (
          <PlayForm 
            onSave={handleSave} 
            onCancel={() => {
              setActiveTab('dashboard');
              setEditingSessionId(null);
            }} 
            suggestions={suggestions}
            initialData={editingSession}
            lang={lang}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      onTabChange={setActiveTab} 
      lang={lang} 
      setLang={setLang}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
    >
      {renderContent()}
      <AnimatePresence>
        {selectedSession && (
          <SessionDetail 
            session={selectedSession} 
            lang={lang}
            onClose={() => setSelectedSessionId(null)}
            onEdit={() => {
              setEditingSessionId(selectedSession.id);
              setSelectedSessionId(null);
              setActiveTab('new');
            }}
            onDelete={async () => {
              await deleteSession(selectedSession.id);
              setSelectedSessionId(null);
            }}
          />
        )}
      </AnimatePresence>
    </Layout>
  );
}

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import Auth from './components/Auth';
import { SettingsModal } from './components/Modals';
import { User, ChatSession, Message } from './types';
import { storage } from './services/storageService';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messagesMap, setMessagesMap] = useState<Record<string, Message[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const savedUser = localStorage.getItem('tg_clone_active_user');
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      }
      setIsLoading(false);
    };
    checkAuth();
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    const unsubscribeSessions = storage.listenToSessions(currentUser.id, (newSessions) => {
      setSessions(newSessions);
    });
    return () => unsubscribeSessions();
  }, [currentUser]);

  useEffect(() => {
    if (!activeSessionId) return;
    const unsubscribeMessages = storage.listenToMessages(activeSessionId, (messages) => {
      setMessagesMap(prev => ({
        ...prev,
        [activeSessionId]: messages
      }));
    });
    return () => unsubscribeMessages();
  }, [activeSessionId]);

  const handleStartNewChat = async (targetUser: User) => {
    if (!currentUser) return;
    const sessionId = await storage.createSession(currentUser, targetUser);
    setActiveSessionId(sessionId);
  };

  const handleSendMessage = async (text: string, isAi: boolean = false) => {
    if (!activeSessionId || !currentUser) return;
    const senderId = isAi ? 'ai_bot' : currentUser.id;
    const newMessage: Partial<Message> = { senderId, text, status: 'sent', isAi };
    await storage.sendMessage(activeSessionId, newMessage);
  };

  const handleLogout = () => {
    localStorage.removeItem('tg_clone_active_user');
    setCurrentUser(null);
    setSessions([]);
    setActiveSessionId(null);
    setIsSettingsOpen(false);
  };

  if (isLoading) return (
    <div className="h-full w-full flex items-center justify-center bg-brand-dark">
      <div className="w-10 h-10 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin"></div>
    </div>
  );

  if (!currentUser) return <Auth onAuthSuccess={(user) => {
    setCurrentUser(user);
    localStorage.setItem('tg_clone_active_user', JSON.stringify(user));
  }} />;

  const activeSession = sessions.find(s => s.id === activeSessionId);
  const activeMessages = activeSessionId ? messagesMap[activeSessionId] || [] : [];

  return (
    <div className="flex h-screen w-screen bg-brand-dark overflow-hidden">
      {/* Sidebar */}
      <div className={`${activeSessionId ? 'hidden md:flex' : 'flex'} w-full md:w-[320px] lg:w-[380px] h-full flex-shrink-0`}>
        <Sidebar 
          sessions={sessions} 
          activeSessionId={activeSessionId}
          onSelectSession={setActiveSessionId}
          onStartNewChat={handleStartNewChat}
          currentUser={currentUser}
          onLogout={handleLogout}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      </div>
      
      {/* Chat Area */}
      <div className={`${activeSessionId ? 'flex' : 'hidden md:flex'} flex-1 h-full min-w-0`}>
        {activeSession ? (
          <ChatArea 
            activeUser={activeSession.participants[0]} 
            currentUser={currentUser}
            messages={activeMessages}
            onSendMessage={handleSendMessage}
            onBack={() => setActiveSessionId(null)}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center relative bg-brand-dark">
            <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[url('https://transparenttextures.com/patterns/carbon-fibre.png')]"></div>
            <div className="glass px-8 py-4 rounded-[32px] text-white/30 text-sm font-bold uppercase tracking-[0.2em] border border-white/5 z-10">
              Select identity to connect
            </div>
          </div>
        )}
      </div>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        user={currentUser} 
        onLogout={handleLogout}
        onUserUpdate={(updated) => setCurrentUser(updated)}
      />
    </div>
  );
};

export default App;
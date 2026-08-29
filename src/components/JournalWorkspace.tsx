import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  db, 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  limit,
  onSnapshot
} from '../lib/firebase';
import { 
  JournalConversation, 
  JournalMessage, 
  JournalSummary, 
  ConversationMode, 
  ActionCommitment 
} from '../types';
import { 
  Send, 
  Sparkles, 
  Plus, 
  Trash2, 
  FileText, 
  BookOpen, 
  Compass, 
  Lightbulb, 
  Target, 
  Brain, 
  RefreshCw, 
  Clock, 
  CheckCircle2, 
  Lock,
  ChevronRight,
  Search,
  SlidersHorizontal,
  Layers,
  StopCircle
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { SummaryView } from './SummaryView';
import { motion, AnimatePresence } from 'motion/react';

interface JournalWorkspaceProps {
  privacyBlur: boolean;
  onSelectCommitmentTab: () => void;
}

export const JournalWorkspace: React.FC<JournalWorkspaceProps> = ({ 
  privacyBlur,
  onSelectCommitmentTab
}) => {
  const { user, getIdToken, settings } = useAuth();

  // State
  const [conversations, setConversations] = useState<JournalConversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<JournalMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loadingConvList, setLoadingConvList] = useState(true);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [activeSummary, setActiveSummary] = useState<JournalSummary | null>(null);
  const [selectedMode, setSelectedMode] = useState<ConversationMode>('reflection');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'chat' | 'summary'>('chat');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sendingMessage]);

  // 1. Subscribe to User's Private Conversations List
  useEffect(() => {
    if (!user) return;
    setLoadingConvList(true);

    const convColRef = collection(db, 'users', user.uid, 'conversations');
    const q = query(convColRef, orderBy('updatedAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const convs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as JournalConversation[];
      setConversations(convs);
      setLoadingConvList(false);

      // Auto select first if none selected
      if (!activeConvId && convs.length > 0) {
        setActiveConvId(convs[0].id);
      }
    }, (err) => {
      console.error('Firestore conversation subscription error:', err);
      setLoadingConvList(false);
    });

    return () => unsubscribe();
  }, [user]);

  // 2. Subscribe to Messages of Active Conversation
  useEffect(() => {
    if (!user || !activeConvId) {
      setMessages([]);
      setActiveSummary(null);
      return;
    }

    const messagesColRef = collection(db, 'users', user.uid, 'conversations', activeConvId, 'messages');
    const q = query(messagesColRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as JournalMessage[];
      setMessages(msgs);

      // Also check if summary exists
      try {
        const summaryDocRef = doc(db, 'users', user.uid, 'summaries', activeConvId);
        const summarySnap = await getDoc(summaryDocRef);
        if (summarySnap.exists()) {
          setActiveSummary({ id: summarySnap.id, ...summarySnap.data() } as JournalSummary);
        } else {
          setActiveSummary(null);
        }
      } catch (err) {
        console.warn('Summary check note:', err);
      }
    });

    return () => unsubscribe();
  }, [user, activeConvId]);

  // Create New Journal Conversation
  const handleCreateNewConversation = async (mode: ConversationMode = 'reflection') => {
    if (!user) return;
    setErrorBanner(null);
    try {
      const convColRef = collection(db, 'users', user.uid, 'conversations');
      const modeTitles = {
        reflection: 'Personal Reflection & Clarity',
        brainstorm: 'Creative Brainstorming Session',
        planning: 'Strategic Action Planning',
        idea_development: 'Idea Deep-Dive & Exploration'
      };

      const newConvData: Omit<JournalConversation, 'id'> = {
        userId: user.uid,
        title: modeTitles[mode],
        mode,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messageCount: 0,
        hasSummary: false
      };

      const docRef = await addDoc(convColRef, newConvData);
      setActiveConvId(docRef.id);
      setSelectedMode(mode);
      setViewMode('chat');
    } catch (err: any) {
      console.error('Error creating conversation:', err);
      setErrorBanner('Failed to create new journal session.');
    }
  };

  // Send Message & Receive Gemini Response via Secure Server Endpoint
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !user || sendingMessage) return;

    setErrorBanner(null);
    let targetConvId = activeConvId;

    // If no active session, create one first
    if (!targetConvId) {
      try {
        const convColRef = collection(db, 'users', user.uid, 'conversations');
        const docRef = await addDoc(convColRef, {
          userId: user.uid,
          title: inputText.trim().slice(0, 40) + '...',
          mode: selectedMode,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          messageCount: 0,
          hasSummary: false
        });
        targetConvId = docRef.id;
        setActiveConvId(targetConvId);
      } catch (err) {
        setErrorBanner('Failed to initialize session');
        return;
      }
    }

    const currentText = inputText.trim();
    setInputText('');
    setSendingMessage(true);

    const userMessage: Omit<JournalMessage, 'id'> = {
      conversationId: targetConvId,
      role: 'user',
      content: currentText,
      createdAt: Date.now()
    };

    try {
      // 1. Persist user message to Firestore
      const msgColRef = collection(db, 'users', user.uid, 'conversations', targetConvId, 'messages');
      await addDoc(msgColRef, userMessage);

      // 2. Fetch updated conversation history for Gemini context
      const currentHistory = [...messages, { id: 'temp', ...userMessage }];

      // 3. Call server-side protected Gemini endpoint
      const token = await getIdToken();
      const response = await fetch('/api/journal/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        body: JSON.stringify({
          messages: currentHistory.map(m => ({ role: m.role, content: m.content })),
          tone: settings.preferredTone,
          mode: selectedMode,
          conversationTitle: currentHistory[0]?.content.slice(0, 30) || 'Session'
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Server error while generating reflection');
      }

      const data = await response.json();

      // 4. Persist Gemini model response to Firestore
      const modelMessage: Omit<JournalMessage, 'id'> = {
        conversationId: targetConvId,
        role: 'model',
        content: data.content,
        createdAt: Date.now()
      };
      await addDoc(msgColRef, modelMessage);

      // 5. Update conversation metadata
      const convDocRef = doc(db, 'users', user.uid, 'conversations', targetConvId);
      const isFirstTurn = messages.length === 0;
      const titleUpdate = isFirstTurn 
        ? currentText.length > 35 ? currentText.substring(0, 35) + '...' : currentText
        : undefined;

      await updateDoc(convDocRef, {
        updatedAt: Date.now(),
        messageCount: messages.length + 2,
        ...(titleUpdate ? { title: titleUpdate } : {})
      });

    } catch (err: any) {
      console.error('Chat error:', err);
      setErrorBanner(err.message || 'An error occurred during response generation.');
    } finally {
      setSendingMessage(false);
    }
  };

  // Generate Session Summary + Auto-Extract Action Commitments
  const handleGenerateSummary = async () => {
    if (!user || !activeConvId || messages.length < 2 || generatingSummary) return;

    setGeneratingSummary(true);
    setErrorBanner(null);

    try {
      const token = await getIdToken();
      const currentConv = conversations.find(c => c.id === activeConvId);

      const response = await fetch('/api/journal/summarize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        body: JSON.stringify({
          messages: messages.map(m => ({ role: m.role, content: m.content })),
          conversationTitle: currentConv?.title || 'Journal Session',
          mode: currentConv?.mode || selectedMode
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate summary from server');
      }

      const { summary } = await response.json();

      const summaryPayload: Omit<JournalSummary, 'id'> = {
        userId: user.uid,
        conversationId: activeConvId,
        conversationTitle: currentConv?.title || 'Journal Session',
        createdAt: Date.now(),
        narrativeOverview: summary.narrativeOverview || '',
        keyIdeas: summary.keyIdeas || [],
        reflections: summary.reflections || [],
        decisions: summary.decisions || [],
        actionItems: summary.actionItems || [],
        unresolvedQuestions: summary.unresolvedQuestions || [],
        usefulInsights: summary.usefulInsights || [],
        detectedCommitments: summary.detectedCommitments || []
      };

      // Persist summary in Firestore with ID = conversationId
      const summaryDocRef = doc(db, 'users', user.uid, 'summaries', activeConvId);
      await setDoc(summaryDocRef, summaryPayload);

      // If commitments detected, automatically sync to user's commitments subcollection
      if (summary.detectedCommitments && Array.isArray(summary.detectedCommitments)) {
        for (const comm of summary.detectedCommitments) {
          if (comm.title) {
            await addDoc(collection(db, 'users', user.uid, 'commitments'), {
              userId: user.uid,
              conversationId: activeConvId,
              summaryId: activeConvId,
              title: comm.title,
              description: comm.description || '',
              status: 'Identified',
              priority: comm.priority || 'medium',
              originQuote: comm.originQuote || '',
              createdAt: Date.now(),
              updatedAt: Date.now()
            });
          }
        }
      }

      // Mark conversation as summarized
      await updateDoc(doc(db, 'users', user.uid, 'conversations', activeConvId), {
        hasSummary: true,
        updatedAt: Date.now()
      });

      setActiveSummary({ id: activeConvId, ...summaryPayload });
      setViewMode('summary');
    } catch (err: any) {
      console.error('Summarize error:', err);
      setErrorBanner(err.message || 'Error creating session summary.');
    } finally {
      setGeneratingSummary(false);
    }
  };

  // Add individual commitment manually from summary
  const handleAddCommitment = async (comm: Partial<ActionCommitment>) => {
    if (!user || !comm.title) return;
    try {
      await addDoc(collection(db, 'users', user.uid, 'commitments'), {
        userId: user.uid,
        title: comm.title,
        status: comm.status || 'Planned',
        priority: comm.priority || 'medium',
        conversationId: activeConvId || undefined,
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
      onSelectCommitmentTab();
    } catch (err) {
      console.error('Failed to add commitment:', err);
    }
  };

  // Delete Conversation
  const handleDeleteConversation = async (convId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    if (!confirm('Are you sure you want to permanently delete this journal session?')) return;

    try {
      // Delete conversation doc
      await deleteDoc(doc(db, 'users', user.uid, 'conversations', convId));
      // Delete associated summary doc if exists
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'summaries', convId));
      } catch {
        // no-op
      }

      if (activeConvId === convId) {
        const remaining = conversations.filter(c => c.id !== convId);
        setActiveConvId(remaining.length > 0 ? remaining[0].id : null);
      }
    } catch (err) {
      console.error('Failed to delete conversation:', err);
    }
  };

  // Filter conversations
  const filteredConversations = conversations.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentActiveConv = conversations.find(c => c.id === activeConvId);

  return (
    <div id="journal-workspace-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT SIDEBAR: Journal History & Mode Selector (4 Cols) */}
      <div className="lg:col-span-4 space-y-4">
        {/* Quick Mode Launcher */}
        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3 flex items-center justify-between">
            <span>Start Reflecting</span>
            <span className="font-mono text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
              Gemini 2.5
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'reflection', label: 'Reflection', icon: Compass, color: 'text-emerald-700 bg-emerald-50' },
              { id: 'brainstorm', label: 'Brainstorm', icon: Lightbulb, color: 'text-amber-700 bg-amber-50' },
              { id: 'planning', label: 'Planning', icon: Target, color: 'text-blue-700 bg-blue-50' },
              { id: 'idea_development', label: 'Idea Deep-Dive', icon: Brain, color: 'text-indigo-700 bg-indigo-50' }
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  onClick={() => handleCreateNewConversation(m.id as ConversationMode)}
                  className="p-2.5 rounded-xl border border-stone-200/80 hover:border-stone-400 bg-stone-50/50 hover:bg-white transition text-left cursor-pointer flex flex-col gap-1.5 shadow-2xs"
                >
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${m.color}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-semibold text-stone-800">{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sessions Browser */}
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-stone-100 flex items-center justify-between">
            <h3 className="font-serif font-bold text-stone-900 text-sm">
              Your Sessions ({conversations.length})
            </h3>
            <button
              onClick={() => handleCreateNewConversation('reflection')}
              className="p-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-lg transition cursor-pointer"
              title="New Session"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Search Input */}
          <div className="p-3 border-b border-stone-100 bg-stone-50/50">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search private sessions..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-900"
              />
            </div>
          </div>

          {/* Sessions List */}
          <div className="max-h-[460px] overflow-y-auto divide-y divide-stone-100">
            {loadingConvList ? (
              <div className="p-8 text-center text-xs text-stone-400">Loading your journal history...</div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-stone-400 space-y-1">
                <BookOpen className="w-6 h-6 text-stone-300 mx-auto mb-2" />
                <p>No journal sessions found.</p>
                <p className="text-[11px] text-stone-400">Start your first reflection above!</p>
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => {
                    setActiveConvId(conv.id);
                    setViewMode('chat');
                  }}
                  className={`p-3.5 cursor-pointer transition flex items-start justify-between gap-2 text-left ${
                    activeConvId === conv.id 
                      ? 'bg-stone-100/90 border-l-3 border-emerald-600' 
                      : 'hover:bg-stone-50'
                  }`}
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-stone-200/80 text-stone-700 font-semibold">
                        {conv.mode}
                      </span>
                      {conv.hasSummary && (
                        <span className="text-[10px] text-emerald-700 bg-emerald-100/80 px-1.5 py-0.2 rounded font-medium flex items-center gap-0.5">
                          <Sparkles className="w-2.5 h-2.5" />
                          Summary
                        </span>
                      )}
                    </div>

                    <h4 className={`text-xs font-semibold truncate ${
                      activeConvId === conv.id ? 'text-stone-900 font-bold' : 'text-stone-700'
                    }`}>
                      {conv.title}
                    </h4>

                    <div className="text-[10px] text-stone-400 flex items-center gap-2">
                      <span className="flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        {new Date(conv.updatedAt).toLocaleDateString()}
                      </span>
                      <span>•</span>
                      <span>{conv.messageCount || 0} messages</span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => handleDeleteConversation(conv.id, e)}
                    className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded transition cursor-pointer shrink-0 opacity-60 hover:opacity-100"
                    title="Delete session"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* RIGHT MAIN PANEL: Active Workspace & Chat View (8 Cols) */}
      <div className="lg:col-span-8 space-y-4">
        {errorBanner && (
          <div className="p-3.5 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 flex items-center justify-between">
            <span>{errorBanner}</span>
            <button onClick={() => setErrorBanner(null)} className="font-bold cursor-pointer">×</button>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden flex flex-col min-h-[640px]">
          {/* Workspace Header */}
          <div className="p-4 sm:p-5 border-b border-stone-200 bg-stone-50/50 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500">
                  {currentActiveConv?.mode ? `Mode: ${currentActiveConv.mode}` : 'Active Journal Session'}
                </span>
              </div>
              <h2 className="font-serif font-bold text-stone-900 text-lg sm:text-xl truncate">
                {currentActiveConv?.title || 'New Journal Session'}
              </h2>
            </div>

            {/* View Mode Switcher & Summarize Action */}
            <div className="flex items-center gap-2">
              {activeSummary && (
                <div className="flex items-center bg-stone-200/80 p-1 rounded-lg">
                  <button
                    onClick={() => setViewMode('chat')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition cursor-pointer ${
                      viewMode === 'chat' ? 'bg-white text-stone-900 shadow-2xs font-semibold' : 'text-stone-600'
                    }`}
                  >
                    Conversation
                  </button>
                  <button
                    onClick={() => setViewMode('summary')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition cursor-pointer flex items-center gap-1 ${
                      viewMode === 'summary' ? 'bg-white text-stone-900 shadow-2xs font-semibold' : 'text-stone-600'
                    }`}
                  >
                    <Sparkles className="w-3 h-3 text-emerald-600" />
                    Summary
                  </button>
                </div>
              )}

              {/* Summarize CTA */}
              <button
                id="generate-summary-action-btn"
                onClick={handleGenerateSummary}
                disabled={generatingSummary || messages.length < 2}
                className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium rounded-lg shadow-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                title={messages.length < 2 ? 'Need at least 2 messages to summarize' : 'Generate structured summary'}
              >
                {generatingSummary ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Summarizing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{activeSummary ? 'Update Summary' : 'Generate Summary'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Body Content: Either Summary View or Active Chat */}
          {viewMode === 'summary' && activeSummary ? (
            <div className="p-4 sm:p-6 overflow-y-auto flex-1">
              <SummaryView 
                summary={activeSummary} 
                onAddCommitment={handleAddCommitment} 
              />
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between">
              {/* Message List */}
              <div 
                className={`p-4 sm:p-6 space-y-4 overflow-y-auto max-h-[500px] flex-1 ${
                  privacyBlur ? 'filter blur-md select-none transition-all duration-300' : ''
                }`}
              >
                {messages.length === 0 ? (
                  <div className="py-16 text-center space-y-3 max-w-md mx-auto">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <h3 className="font-serif font-bold text-stone-800 text-lg">
                      Begin Your Private Reflection
                    </h3>
                    <p className="text-xs text-stone-500 leading-relaxed">
                      Write freely about what happened, what you are building, or what is on your mind. Gemini provides deep, thoughtful feedback protected by sovereign zero-trust storage.
                    </p>
                    <div className="pt-2 flex flex-wrap justify-center gap-2 text-xs">
                      {[
                        'What is the biggest decision on my plate right now?',
                        'Help me unpack a subtle tension I felt today.',
                        'Brainstorm 3 creative directions for my project.'
                      ].map((prompt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setInputText(prompt)}
                          className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs transition cursor-pointer text-left"
                        >
                          "{prompt}"
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                      >
                        {!isUser && (
                          <div className="w-7 h-7 rounded-lg bg-stone-900 text-emerald-400 flex items-center justify-center shrink-0 mt-1 shadow-2xs">
                            <Sparkles className="w-4 h-4" />
                          </div>
                        )}

                        <div className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                          isUser
                            ? 'bg-stone-900 text-stone-50 rounded-tr-xs'
                            : 'bg-stone-50 border border-stone-200/90 text-stone-800 rounded-tl-xs space-y-2'
                        }`}>
                          {isUser ? (
                            <div className="whitespace-pre-wrap">{msg.content}</div>
                          ) : (
                            <div className="markdown-body prose prose-stone prose-xs max-w-none">
                              <ReactMarkdown>{msg.content}</ReactMarkdown>
                            </div>
                          )}
                          <div className={`text-[10px] font-mono mt-2 pt-1 flex items-center justify-end ${
                            isUser ? 'text-stone-400' : 'text-stone-400 border-t border-stone-200/60'
                          }`}>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}

                {sendingMessage && (
                  <div className="flex gap-3 items-center text-stone-500 text-xs italic">
                    <div className="w-7 h-7 rounded-lg bg-stone-900 text-emerald-400 flex items-center justify-center shrink-0 shadow-2xs">
                      <Sparkles className="w-4 h-4 animate-spin" />
                    </div>
                    <span>Gemini is reflecting on your thoughts...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input Bar */}
              <div className="p-4 border-t border-stone-200 bg-white">
                <form onSubmit={handleSendMessage} className="space-y-2">
                  <div className="relative">
                    <textarea
                      id="journal-chat-textarea"
                      rows={2}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage(e);
                        }
                      }}
                      placeholder="Type your reflection or idea... (Press Enter to send, Shift+Enter for newline)"
                      className="w-full p-3.5 pr-24 bg-stone-50 border border-stone-300 rounded-xl text-stone-900 text-xs sm:text-sm placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent resize-none transition"
                    />

                    <div className="absolute right-2.5 bottom-3 flex items-center gap-1.5">
                      <button
                        id="journal-send-message-btn"
                        type="submit"
                        disabled={sendingMessage || !inputText.trim()}
                        className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-lg font-medium text-xs shadow-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                      >
                        <Send className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Reflect</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-stone-400 px-1">
                    <span className="flex items-center gap-1">
                      <Lock className="w-3 h-3 text-emerald-600" />
                      Encrypted in transit & private to your UID
                    </span>
                    <span>Tone: <strong className="text-stone-700 capitalize">{settings.preferredTone}</strong></span>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

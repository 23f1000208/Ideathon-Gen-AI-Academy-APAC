import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  db, 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy 
} from '../lib/firebase';
import { ActionCommitment, CommitmentStatus, CommitmentPriority } from '../types';
import { 
  CheckSquare, 
  Plus, 
  Clock, 
  CheckCircle2, 
  Circle, 
  AlertCircle, 
  Trash2, 
  Filter, 
  Calendar,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Target
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'motion/react';

export const CommitmentsTracker: React.FC = () => {
  const { user } = useAuth();
  const [commitments, setCommitments] = useState<ActionCommitment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<CommitmentPriority>('medium');
  const [newTargetDate, setNewTargetDate] = useState('');

  const loadCommitments = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const colRef = collection(db, 'users', user.uid, 'commitments');
      const q = query(colRef, orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const loaded = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ActionCommitment[];
      setCommitments(loaded);
    } catch (err) {
      console.error('Failed to load commitments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCommitments();
  }, [user]);

  const handleCreateCommitment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTitle.trim()) return;

    try {
      const colRef = collection(db, 'users', user.uid, 'commitments');
      const newDoc: Omit<ActionCommitment, 'id'> = {
        userId: user.uid,
        title: newTitle.trim(),
        status: 'Identified',
        priority: newPriority,
        targetDate: newTargetDate || undefined,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      const res = await addDoc(colRef, newDoc);
      setCommitments(prev => [{ id: res.id, ...newDoc }, ...prev]);
      setNewTitle('');
      setNewTargetDate('');
      setIsAdding(false);
    } catch (err) {
      console.error('Error creating commitment:', err);
    }
  };

  const handleStatusChange = async (commitment: ActionCommitment, nextStatus: CommitmentStatus) => {
    if (!user) return;
    const isNowCompleted = nextStatus === 'Completed';

    if (isNowCompleted) {
      // Trigger subtle celebratory confetti for personal reinforcement
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#10B981', '#34D399', '#059669']
        });
      } catch {
        // no-op
      }
    }

    try {
      const docRef = doc(db, 'users', user.uid, 'commitments', commitment.id);
      const updates = {
        status: nextStatus,
        updatedAt: Date.now(),
        completedAt: isNowCompleted ? Date.now() : null
      };

      await updateDoc(docRef, updates);
      setCommitments(prev => prev.map(c => c.id === commitment.id ? { ...c, ...updates } : c));
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleDelete = async (commitmentId: string) => {
    if (!user) return;
    try {
      const docRef = doc(db, 'users', user.uid, 'commitments', commitmentId);
      await deleteDoc(docRef);
      setCommitments(prev => prev.filter(c => c.id !== commitmentId));
    } catch (err) {
      console.error('Failed to delete commitment:', err);
    }
  };

  const filtered = commitments.filter(c => {
    if (filterStatus === 'all') return true;
    return c.status === filterStatus;
  });

  const counts = {
    all: commitments.length,
    Identified: commitments.filter(c => c.status === 'Identified').length,
    Planned: commitments.filter(c => c.status === 'Planned').length,
    'In Progress': commitments.filter(c => c.status === 'In Progress').length,
    Completed: commitments.filter(c => c.status === 'Completed').length,
  };

  const completionRate = commitments.length > 0 
    ? Math.round((counts.Completed / commitments.length) * 100) 
    : 0;

  return (
    <div id="commitments-tracker-section" className="space-y-6">
      {/* Header & Hero Stats */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
                <Target className="w-4 h-4" />
              </span>
              <span className="text-xs font-mono uppercase tracking-wider font-semibold text-emerald-800">
                Original Enhancement Feature
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
              Action Commitment Tracker
            </h1>
            <p className="text-stone-500 text-xs sm:text-sm mt-1 max-w-xl">
              Seamlessly converting reflections and journal insights into accountable commitments with state flow: 
              <span className="font-semibold text-stone-700"> Identified → Planned → In Progress → Completed</span>.
            </p>
          </div>

          <button
            id="create-commitment-btn"
            onClick={() => setIsAdding(true)}
            className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>New Commitment</span>
          </button>
        </div>

        {/* Accountability Metric Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-stone-100">
          <div className="bg-stone-50 p-3 rounded-xl border border-stone-200/70">
            <div className="text-[11px] text-stone-500 font-medium">Total Tracked</div>
            <div className="text-xl font-bold text-stone-900 mt-0.5">{counts.all}</div>
          </div>
          <div className="bg-amber-50/60 p-3 rounded-xl border border-amber-200/70">
            <div className="text-[11px] text-amber-800 font-medium">In Progress</div>
            <div className="text-xl font-bold text-amber-900 mt-0.5">{counts['In Progress']}</div>
          </div>
          <div className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-200/70">
            <div className="text-[11px] text-emerald-800 font-medium">Completed</div>
            <div className="text-xl font-bold text-emerald-900 mt-0.5">{counts.Completed}</div>
          </div>
          <div className="bg-indigo-50/60 p-3 rounded-xl border border-indigo-200/70">
            <div className="text-[11px] text-indigo-800 font-medium">Action Velocity</div>
            <div className="text-xl font-bold text-indigo-900 mt-0.5">{completionRate}%</div>
          </div>
        </div>
      </div>

      {/* Add Commitment Inline Form */}
      {isAdding && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-stone-900 text-white rounded-2xl p-5 shadow-lg border border-stone-800"
        >
          <form onSubmit={handleCreateCommitment} className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Define Personal Commitment
              </span>
              <button 
                type="button" 
                onClick={() => setIsAdding(false)} 
                className="text-stone-400 hover:text-white text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <div>
              <input
                id="commitment-title-input"
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="What action did your reflection inspire? (e.g. Schedule team retro by Friday)"
                className="w-full px-3.5 py-2.5 bg-stone-800 border border-stone-700 rounded-xl text-white placeholder-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-stone-400 font-medium">Priority:</span>
                {(['low', 'medium', 'high'] as CommitmentPriority[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setNewPriority(p)}
                    className={`px-2.5 py-1 rounded-md font-medium uppercase text-[10px] cursor-pointer transition ${
                      newPriority === p
                        ? p === 'high' ? 'bg-rose-500 text-white' : p === 'medium' ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'
                        : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-stone-400 font-medium">Target Date:</span>
                <input
                  type="date"
                  value={newTargetDate}
                  onChange={(e) => setNewTargetDate(e.target.value)}
                  className="bg-stone-800 border border-stone-700 rounded-md px-2.5 py-1 text-white text-xs"
                />
              </div>

              <button
                id="commitments-save-btn"
                type="submit"
                className="ml-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold text-xs transition cursor-pointer"
              >
                Save Commitment
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'All', count: counts.all },
          { id: 'Identified', label: 'Identified', count: counts.Identified },
          { id: 'Planned', label: 'Planned', count: counts.Planned },
          { id: 'In Progress', label: 'In Progress', count: counts['In Progress'] },
          { id: 'Completed', label: 'Completed', count: counts.Completed },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterStatus(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
              filterStatus === tab.id
                ? 'bg-stone-900 text-white font-semibold'
                : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200/80'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
              filterStatus === tab.id ? 'bg-stone-800 text-emerald-400' : 'bg-stone-100 text-stone-600'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Commitments List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center">
          <div className="w-6 h-6 border-2 border-stone-300 border-t-stone-800 rounded-full animate-spin mx-auto" />
          <p className="text-xs text-stone-500 mt-2">Loading commitments from Firestore...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200/80 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
            <CheckSquare className="w-6 h-6" />
          </div>
          <h3 className="font-serif font-bold text-stone-800 text-base">No commitments found</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Commitments are automatically extracted from your journal session summaries, or you can create one manually above.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map((c) => {
              const priorityColors = {
                high: 'bg-rose-50 text-rose-700 border-rose-200',
                medium: 'bg-amber-50 text-amber-700 border-amber-200',
                low: 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }[c.priority];

              return (
                <motion.div
                  key={c.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`bg-white rounded-xl border p-4 transition shadow-2xs hover:shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    c.status === 'Completed' ? 'border-emerald-200 bg-emerald-50/20' : 'border-stone-200'
                  }`}
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md border ${priorityColors}`}>
                        {c.priority} priority
                      </span>
                      <span className="text-[11px] text-stone-400 flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" />
                        {new Date(c.createdAt).toLocaleDateString()}
                      </span>
                      {c.targetDate && (
                        <span className="text-[11px] text-stone-600 bg-stone-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-stone-500" />
                          Target: {c.targetDate}
                        </span>
                      )}
                    </div>

                    <h4 className={`text-sm font-semibold text-stone-900 leading-snug ${
                      c.status === 'Completed' ? 'line-through text-stone-500' : ''
                    }`}>
                      {c.title}
                    </h4>

                    {c.originQuote && (
                      <p className="text-xs text-stone-500 italic border-l-2 border-stone-200 pl-2">
                        "{c.originQuote}"
                      </p>
                    )}
                  </div>

                  {/* State Flow Controls */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <div className="flex items-center bg-stone-100 p-1 rounded-lg border border-stone-200/80">
                      {(['Identified', 'Planned', 'In Progress', 'Completed'] as CommitmentStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleStatusChange(c, st)}
                          className={`px-2 py-1 text-[11px] font-medium rounded-md transition cursor-pointer ${
                            c.status === st 
                              ? st === 'Completed' ? 'bg-emerald-600 text-white font-semibold' : 'bg-stone-900 text-white font-semibold'
                              : 'text-stone-600 hover:text-stone-900'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      title="Delete Commitment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

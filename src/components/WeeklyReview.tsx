import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db, collection, getDocs, orderBy, query, limit } from '../lib/firebase';
import { JournalSummary } from '../types';
import { 
  TrendingUp, 
  Sparkles, 
  Lightbulb, 
  HelpCircle, 
  ArrowRight, 
  Calendar, 
  Award,
  RefreshCw,
  ShieldCheck,
  BrainCircuit
} from 'lucide-react';
import { motion } from 'motion/react';

interface WeeklySynthesis {
  weeklyTheme: string;
  growthHighlights: string[];
  recurringPatterns: string[];
  completedOrPromisingActions: string[];
  focusRecommendationNextWeek: string;
  deepReflectiveQuestion: string;
}

export const WeeklyReview: React.FC = () => {
  const { user, getIdToken } = useAuth();
  const [summaries, setSummaries] = useState<JournalSummary[]>([]);
  const [synthesis, setSynthesis] = useState<WeeklySynthesis | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadRecentSummaries();
  }, [user]);

  const loadRecentSummaries = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const colRef = collection(db, 'users', user.uid, 'summaries');
      const q = query(colRef, orderBy('createdAt', 'desc'), limit(10));
      const snapshot = await getDocs(q);
      const loaded = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as JournalSummary[];
      setSummaries(loaded);
    } catch (err) {
      console.error('Error loading summaries for weekly review:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSynthesis = async () => {
    if (!user || summaries.length === 0) return;
    setGenerating(true);
    setError(null);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/journal/weekly-synthesis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        body: JSON.stringify({ summaries })
      });

      if (!res.ok) {
        throw new Error('Failed to generate synthesis');
      }

      const data = await res.json();
      setSynthesis(data.synthesis);
    } catch (err: any) {
      console.error('Synthesis error:', err);
      setError(err?.message || 'Unable to generate synthesis. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div id="weekly-review-section" className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-indigo-100 text-indigo-800">
              <BrainCircuit className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono uppercase tracking-wider font-semibold text-indigo-800">
              Private Cross-Session Intelligence
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            Weekly Personal Review & Synthesis
          </h1>
          <p className="text-stone-500 text-xs sm:text-sm mt-1 max-w-xl">
            Synthesizes your private journal reflections and identifies overarching growth themes, mindset patterns, and key milestones.
          </p>
        </div>

        <button
          id="generate-weekly-synthesis-btn"
          onClick={handleGenerateSynthesis}
          disabled={generating || summaries.length === 0}
          className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
        >
          {generating ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing Themes...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Generate Weekly Review</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
          {error}
        </div>
      )}

      {/* Synthesis Display */}
      {synthesis ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden space-y-6 p-6"
        >
          {/* Overarching Theme */}
          <div className="bg-stone-900 text-white p-6 rounded-xl relative overflow-hidden">
            <div className="text-xs uppercase tracking-widest text-emerald-400 font-mono font-semibold">
              Weekly Core Theme
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-50 mt-1">
              "{synthesis.weeklyTheme}"
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Growth Highlights */}
            {synthesis.growthHighlights && synthesis.growthHighlights.length > 0 && (
              <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-200/80 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-950 flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-600" />
                  Growth Milestones
                </h3>
                <ul className="space-y-2">
                  {synthesis.growthHighlights.map((item, idx) => (
                    <li key={idx} className="text-xs text-stone-800 flex items-start gap-2 leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Recurring Patterns */}
            {synthesis.recurringPatterns && synthesis.recurringPatterns.length > 0 && (
              <div className="bg-indigo-50/50 p-5 rounded-xl border border-indigo-200/80 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-950 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                  Recurring Patterns Observed
                </h3>
                <ul className="space-y-2">
                  {synthesis.recurringPatterns.map((item, idx) => (
                    <li key={idx} className="text-xs text-stone-800 flex items-start gap-2 leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Deep Question to Carry Forward */}
          {synthesis.deepReflectiveQuestion && (
            <div className="bg-amber-50/70 p-5 rounded-xl border border-amber-200 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-700" />
                Reflective Inquiry for the Coming Week
              </h3>
              <p className="font-serif italic text-stone-800 text-sm leading-relaxed">
                "{synthesis.deepReflectiveQuestion}"
              </p>
            </div>
          )}

          {/* Focus Recommendation */}
          {synthesis.focusRecommendationNextWeek && (
            <div className="bg-stone-50 p-5 rounded-xl border border-stone-200 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-stone-900" />
                Suggested Focus & Intent
              </h3>
              <p className="text-xs text-stone-700 leading-relaxed">
                {synthesis.focusRecommendationNextWeek}
              </p>
            </div>
          )}
        </motion.div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6 text-indigo-500" />
          </div>
          <h3 className="font-serif font-bold text-stone-800 text-base">
            {summaries.length > 0 ? 'Ready for Weekly Synthesis' : 'No Summaries Found Yet'}
          </h3>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            {summaries.length > 0 
              ? `You have ${summaries.length} private session summaries available. Click "Generate Weekly Review" above to distill cross-session patterns.`
              : 'Complete a few journal sessions and generate summaries to enable automated weekly reviews.'}
          </p>
        </div>
      )}
    </div>
  );
};

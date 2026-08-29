import React from 'react';
import { 
  FileText, 
  CheckCircle2, 
  Lightbulb, 
  HelpCircle, 
  Sparkles, 
  Target, 
  Calendar, 
  ListChecks,
  Plus
} from 'lucide-react';
import { JournalSummary, ActionCommitment } from '../types';
import { motion } from 'motion/react';

interface SummaryViewProps {
  summary: JournalSummary;
  onAddCommitment?: (commitment: Partial<ActionCommitment>) => void;
}

export const SummaryView: React.FC<SummaryViewProps> = ({ summary, onAddCommitment }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="bg-stone-900 text-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 text-xs font-mono font-medium border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            AI Session Summary
          </span>
          <span className="text-xs text-stone-400 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {new Date(summary.createdAt).toLocaleString(undefined, { 
              month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
            })}
          </span>
        </div>
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-50">
          {summary.conversationTitle || 'Session Summary'}
        </h2>
        {summary.narrativeOverview && (
          <p className="text-stone-300 text-sm mt-3 leading-relaxed border-t border-stone-800 pt-3">
            {summary.narrativeOverview}
          </p>
        )}
      </div>

      {/* Grid Content */}
      <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Key Ideas */}
        {summary.keyIdeas && summary.keyIdeas.length > 0 && (
          <div className="bg-stone-50/80 rounded-xl p-4 border border-stone-200/80">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-2 mb-3">
              <Lightbulb className="w-4 h-4 text-amber-600" />
              Key Ideas & Concepts
            </h3>
            <ul className="space-y-2">
              {summary.keyIdeas.map((idea, idx) => (
                <li key={idx} className="text-xs text-stone-700 flex items-start gap-2 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                  <span>{idea}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Reflections & Emotional Insights */}
        {summary.reflections && summary.reflections.length > 0 && (
          <div className="bg-stone-50/80 rounded-xl p-4 border border-stone-200/80">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Mindset & Reflections
            </h3>
            <ul className="space-y-2">
              {summary.reflections.map((ref, idx) => (
                <li key={idx} className="text-xs text-stone-700 flex items-start gap-2 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                  <span>{ref}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Decisions Made */}
        {summary.decisions && summary.decisions.length > 0 && (
          <div className="bg-stone-50/80 rounded-xl p-4 border border-stone-200/80">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Decisions Reached
            </h3>
            <ul className="space-y-2">
              {summary.decisions.map((dec, idx) => (
                <li key={idx} className="text-xs text-stone-700 flex items-start gap-2 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <span>{dec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Unresolved Questions */}
        {summary.unresolvedQuestions && summary.unresolvedQuestions.length > 0 && (
          <div className="bg-stone-50/80 rounded-xl p-4 border border-stone-200/80">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-2 mb-3">
              <HelpCircle className="w-4 h-4 text-rose-600" />
              Questions to Revisit
            </h3>
            <ul className="space-y-2">
              {summary.unresolvedQuestions.map((q, idx) => (
                <li key={idx} className="text-xs text-stone-700 flex items-start gap-2 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Action Commitments & Action Items Section */}
      <div className="px-5 sm:px-6 pb-6">
        <div className="bg-emerald-50/60 rounded-xl p-4 border border-emerald-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-950 flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-emerald-700" />
              Action Items & Detected Commitments
            </h3>
            <span className="text-[11px] text-emerald-700 font-medium">
              Synchronized to Tracker
            </span>
          </div>

          {summary.actionItems && summary.actionItems.length > 0 ? (
            <div className="space-y-2">
              {summary.actionItems.map((item, idx) => (
                <div 
                  key={idx} 
                  className="bg-white p-3 rounded-lg border border-emerald-100 flex items-center justify-between gap-3 shadow-2xs"
                >
                  <div className="flex items-center gap-2.5">
                    <Target className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-xs text-stone-800 font-medium">{item}</span>
                  </div>
                  {onAddCommitment && (
                    <button
                      type="button"
                      onClick={() => onAddCommitment({
                        title: item,
                        conversationId: summary.conversationId,
                        summaryId: summary.id,
                        status: 'Planned',
                        priority: 'medium'
                      })}
                      className="px-2.5 py-1 text-[11px] font-medium bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-md transition cursor-pointer flex items-center gap-1 shrink-0"
                    >
                      <Plus className="w-3 h-3" />
                      Track Action
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-stone-500 italic">No specific action items detected for this reflective session.</p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

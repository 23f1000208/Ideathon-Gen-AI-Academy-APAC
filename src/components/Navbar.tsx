import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  ShieldCheck, 
  LogOut, 
  Settings, 
  BookOpen, 
  CheckSquare, 
  Sparkles, 
  TrendingUp,
  Sliders,
  X,
  Eye,
  EyeOff,
  Activity
} from 'lucide-react';

interface NavbarProps {
  currentTab: 'journal' | 'commitments' | 'insights' | 'history' | 'security';
  onSelectTab: (tab: 'journal' | 'commitments' | 'insights' | 'history' | 'security') => void;
  onNewSession: () => void;
  privacyBlur: boolean;
  onTogglePrivacyBlur: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onNewSession,
  privacyBlur,
  onTogglePrivacyBlur
}) => {
  const { user, signOut, settings, updateSettings } = useAuth();
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [tone, setTone] = useState(settings.preferredTone);

  const handleSaveSettings = async () => {
    await updateSettings({ preferredTone: tone });
    setShowSettingsModal(false);
  };

  return (
    <>
      <header id="main-navbar" className="bg-white border-b border-stone-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand Logo & Name */}
            <div className="flex items-center gap-3">
              <div 
                onClick={() => onSelectTab('journal')}
                className="flex items-center gap-2.5 cursor-pointer select-none"
              >
                <div className="w-9 h-9 rounded-xl bg-stone-900 flex items-center justify-center text-emerald-400 shadow-xs">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-serif font-bold text-stone-900 text-lg sm:text-xl tracking-tight block leading-tight">
                    Personal Gemini Journal
                  </span>
                  <span className="text-[10px] text-stone-500 font-mono tracking-wider uppercase block">
                    Zero-Trust Firestore Isolation
                  </span>
                </div>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1 bg-stone-100/80 p-1 rounded-xl border border-stone-200/60">
              <button
                id="nav-tab-journal"
                onClick={() => onSelectTab('journal')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
                  currentTab === 'journal' 
                    ? 'bg-white text-stone-900 shadow-xs font-semibold' 
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-stone-700" />
                Journal
              </button>

              <button
                id="nav-tab-commitments"
                onClick={() => onSelectTab('commitments')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
                  currentTab === 'commitments' 
                    ? 'bg-white text-stone-900 shadow-xs font-semibold' 
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                Commitments
              </button>

              <button
                id="nav-tab-insights"
                onClick={() => onSelectTab('insights')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
                  currentTab === 'insights' 
                    ? 'bg-white text-stone-900 shadow-xs font-semibold' 
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
                Weekly Review
              </button>

              <button
                id="nav-tab-security"
                onClick={() => onSelectTab('security')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
                  currentTab === 'security' 
                    ? 'bg-white text-stone-900 shadow-xs font-semibold' 
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Activity className="w-3.5 h-3.5 text-amber-600" />
                Audit & Threat Model
              </button>
            </nav>

            {/* Quick Actions & User Profile */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Privacy Screen Blur Toggle (Quick shoulder-surfing protection) */}
              <button
                id="privacy-blur-toggle-btn"
                onClick={onTogglePrivacyBlur}
                title={privacyBlur ? 'Disable Privacy Shield' : 'Enable Privacy Shield (Blur private text)'}
                className={`p-2 rounded-lg border text-xs font-medium transition cursor-pointer flex items-center gap-1 ${
                  privacyBlur 
                    ? 'bg-amber-100 border-amber-300 text-amber-800' 
                    : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-600'
                }`}
              >
                {privacyBlur ? <EyeOff className="w-4 h-4 text-amber-700" /> : <Eye className="w-4 h-4" />}
                <span className="hidden lg:inline text-xs font-sans">
                  {privacyBlur ? 'Shield Active' : 'Privacy Shield'}
                </span>
              </button>

              {/* New Session CTA */}
              <button
                id="navbar-new-session-btn"
                onClick={onNewSession}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium rounded-lg shadow-xs transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>New Session</span>
              </button>

              {/* Settings Button */}
              <button
                id="settings-modal-btn"
                onClick={() => setShowSettingsModal(true)}
                className="p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition cursor-pointer"
                title="Journal Settings & AI Tone"
              >
                <Sliders className="w-4 h-4" />
              </button>

              {/* User Email & Sign Out */}
              <div className="flex items-center gap-2 border-l border-stone-200 pl-2 sm:pl-3">
                <div className="hidden sm:block text-right">
                  <div className="text-xs font-medium text-stone-900 truncate max-w-[120px]">
                    {user?.displayName || user?.email?.split('@')[0] || 'Journalist'}
                  </div>
                  <div className="text-[10px] text-stone-400 font-mono">
                    UID: {user?.uid.substring(0, 6)}...
                  </div>
                </div>
                <button
                  id="signout-btn"
                  onClick={signOut}
                  className="p-2 text-stone-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="md:hidden border-t border-stone-200 bg-stone-50 px-2 py-1.5 flex items-center justify-around">
          <button
            onClick={() => onSelectTab('journal')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md ${currentTab === 'journal' ? 'bg-white shadow-xs text-stone-900' : 'text-stone-600'}`}
          >
            Journal
          </button>
          <button
            onClick={() => onSelectTab('commitments')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md ${currentTab === 'commitments' ? 'bg-white shadow-xs text-stone-900' : 'text-stone-600'}`}
          >
            Commitments
          </button>
          <button
            onClick={() => onSelectTab('insights')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md ${currentTab === 'insights' ? 'bg-white shadow-xs text-stone-900' : 'text-stone-600'}`}
          >
            Review
          </button>
          <button
            onClick={() => onSelectTab('security')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md ${currentTab === 'security' ? 'bg-white shadow-xs text-stone-900' : 'text-stone-600'}`}
          >
            Audit
          </button>
        </div>
      </header>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-stone-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-stone-700" />
                <h3 className="font-serif font-bold text-stone-900 text-lg">Journal Preferences</h3>
              </div>
              <button 
                onClick={() => setShowSettingsModal(false)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2">
                  Gemini Reflection Tone
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'empathetic', label: 'Empathetic', desc: 'Warm & validating' },
                    { id: 'analytical', label: 'Analytical', desc: 'Objective dissection' },
                    { id: 'socratic', label: 'Socratic', desc: 'Thoughtful inquiry' },
                    { id: 'practical', label: 'Practical', desc: 'Action-oriented steps' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTone(item.id as any)}
                      className={`p-3 text-left rounded-xl border transition cursor-pointer ${
                        tone === item.id 
                          ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 ring-1 ring-emerald-500' 
                          : 'border-stone-200 hover:border-stone-300 text-stone-700'
                      }`}
                    >
                      <div className="font-semibold text-xs">{item.label}</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200 text-xs text-stone-600 space-y-1">
                <div className="font-semibold text-stone-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Zero Client-Side Secret Storage
                </div>
                <p>Gemini keys are retrieved strictly via Google Cloud Secret Manager on the server. Your settings sync to your private Firestore user document.</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveSettings}
                className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium rounded-lg transition cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

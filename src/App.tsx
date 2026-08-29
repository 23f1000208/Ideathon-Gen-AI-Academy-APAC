import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AuthModal } from './components/AuthModal';
import { Navbar } from './components/Navbar';
import { JournalWorkspace } from './components/JournalWorkspace';
import { CommitmentsTracker } from './components/CommitmentsTracker';
import { WeeklyReview } from './components/WeeklyReview';
import { SecurityAuditView } from './components/SecurityAuditView';
import { ShieldCheck } from 'lucide-react';

function JournalAppContent() {
  const { user, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState<'journal' | 'commitments' | 'insights' | 'history' | 'security'>('journal');
  const [privacyBlur, setPrivacyBlur] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-3 border-stone-300 border-t-stone-900 rounded-full animate-spin mb-4" />
        <h2 className="font-serif font-bold text-stone-800 text-lg">Personal Gemini Journal</h2>
        <p className="text-xs text-stone-500 mt-1">Verifying secure Firebase tenant session...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthModal />;
  }

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col selection:bg-emerald-200">
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onNewSession={() => setCurrentTab('journal')}
        privacyBlur={privacyBlur}
        onTogglePrivacyBlur={() => setPrivacyBlur(!privacyBlur)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">
        {currentTab === 'journal' && (
          <JournalWorkspace 
            privacyBlur={privacyBlur} 
            onSelectCommitmentTab={() => setCurrentTab('commitments')} 
          />
        )}

        {currentTab === 'commitments' && (
          <CommitmentsTracker />
        )}

        {currentTab === 'insights' && (
          <WeeklyReview />
        )}

        {currentTab === 'security' && (
          <SecurityAuditView />
        )}
      </main>

      <footer className="bg-white border-t border-stone-200 py-4 text-center text-xs text-stone-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[11px]">
          <span className="flex items-center gap-1.5 text-stone-600">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Personal Gemini Journal • Zero-Trust Tenant Isolation Active
          </span>
          <span>
            UID: {user.uid} • Encrypted Cloud Firestore
          </span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <JournalAppContent />
    </AuthProvider>
  );
}

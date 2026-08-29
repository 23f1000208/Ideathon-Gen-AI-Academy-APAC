import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, onAuthStateChanged, User, firebaseSignOut } from '../lib/firebase';
import { db, doc, getDoc, setDoc, addDoc, collection } from '../lib/firebase';
import { UserJournalSettings } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  settings: UserJournalSettings;
  updateSettings: (newSettings: Partial<UserJournalSettings>) => Promise<void>;
  signOut: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const defaultSettings: UserJournalSettings = {
  preferredTone: 'empathetic',
  autoSummarizeThreshold: 4,
  theme: 'light',
  privacyBlurOnIdle: false,
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  settings: defaultSettings,
  updateSettings: async () => {},
  signOut: async () => {},
  getIdToken: async () => null,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<UserJournalSettings>(defaultSettings);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          // Fetch or initialize user settings
          const settingsRef = doc(db, 'users', currentUser.uid, 'settings', 'preferences');
          const docSnap = await getDoc(settingsRef);
          if (docSnap.exists()) {
            setSettings({ ...defaultSettings, ...(docSnap.data() as UserJournalSettings) });
          } else {
            await setDoc(settingsRef, defaultSettings);
            setSettings(defaultSettings);
          }

          // Record client-side audit log for sign-in
          await addDoc(collection(db, 'users', currentUser.uid, 'auditLogs'), {
            userId: currentUser.uid,
            action: 'SIGN_IN',
            timestamp: Date.now(),
            status: 'SUCCESS',
            userAgent: navigator.userAgent.substring(0, 100)
          });
        } catch (err) {
          console.warn('Settings load error (non-fatal):', err);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateSettings = async (newSettings: Partial<UserJournalSettings>) => {
    if (!user) return;
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    try {
      const settingsRef = doc(db, 'users', user.uid, 'settings', 'preferences');
      await setDoc(settingsRef, updated, { merge: true });
    } catch (err) {
      console.error('Failed to update settings:', err);
    }
  };

  const signOut = async () => {
    if (user) {
      try {
        await addDoc(collection(db, 'users', user.uid, 'auditLogs'), {
          userId: user.uid,
          action: 'SIGN_OUT',
          timestamp: Date.now(),
          status: 'SUCCESS'
        });
      } catch {
        // ignore log error on exit
      }
    }
    await firebaseSignOut(auth);
  };

  const getIdToken = async (): Promise<string | null> => {
    if (!user) return null;
    try {
      return await user.getIdToken();
    } catch (err) {
      console.error('Error fetching token:', err);
      return null;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, settings, updateSettings, signOut, getIdToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

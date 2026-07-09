'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { auth, googleProvider, isMockFirebase } from '../services/firebase';

interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: 'user' | 'admin';
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  getToken: () => Promise<string>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Helper to construct user schema profile from Firebase user
  const formatUserProfile = (fbUser: FirebaseUser): UserProfile => {
    const isMockAdmin = fbUser.email?.endsWith('@aitripplanner.com');
    return {
      uid: fbUser.uid,
      email: fbUser.email,
      displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Traveler',
      photoURL: fbUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
      role: isMockAdmin ? 'admin' : 'user'
    };
  };

  useEffect(() => {
    if (isMockFirebase) {
      // Simulate checking local session storage for mock logged-in state
      const savedMockUser = sessionStorage.getItem('mockUser');
      if (savedMockUser) {
        setUser(JSON.parse(savedMockUser));
      }
      setLoading(false);
      return;
    }

    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setUser(formatUserProfile(fbUser));
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    if (isMockFirebase) {
      const isMockAdmin = email.endsWith('@aitripplanner.com');
      const mockProfile: UserProfile = {
        uid: 'mock-user-123',
        email,
        displayName: email.split('@')[0],
        photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
        role: isMockAdmin ? 'admin' : 'user'
      };
      setUser(mockProfile);
      sessionStorage.setItem('mockUser', JSON.stringify(mockProfile));
      return;
    }
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (email: string, password: string, name: string) => {
    if (isMockFirebase) {
      const mockProfile: UserProfile = {
        uid: 'mock-user-' + Math.random().toString(36).substr(2, 9),
        email,
        displayName: name,
        photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
        role: email.endsWith('@aitripplanner.com') ? 'admin' : 'user'
      };
      setUser(mockProfile);
      sessionStorage.setItem('mockUser', JSON.stringify(mockProfile));
      return;
    }
    const res = await createUserWithEmailAndPassword(auth, email, password);
    if (res.user) {
      await updateProfile(res.user, { displayName: name });
      setUser(formatUserProfile(res.user));
    }
  };

  const logout = async () => {
    if (isMockFirebase) {
      setUser(null);
      sessionStorage.removeItem('mockUser');
      return;
    }
    await signOut(auth);
  };

  const loginWithGoogle = async () => {
    if (isMockFirebase) {
      const mockProfile: UserProfile = {
        uid: 'mock-google-user',
        email: 'google.traveler@example.com',
        displayName: 'Google Traveler',
        photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
        role: 'user'
      };
      setUser(mockProfile);
      sessionStorage.setItem('mockUser', JSON.stringify(mockProfile));
      return;
    }
    await signInWithPopup(auth, googleProvider);
  };

  const resetPassword = async (email: string) => {
    if (isMockFirebase) {
      console.log(`[Mock Auth] Password reset email sent to: ${email}`);
      return;
    }
    await sendPasswordResetEmail(auth, email);
  };

  const getToken = async (): Promise<string> => {
    if (isMockFirebase) {
      return 'mock-token-abc-123';
    }
    if (!auth || !auth.currentUser) return '';
    return await auth.currentUser.getIdToken();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        loginWithGoogle,
        resetPassword,
        getToken
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { Sparkles, User, Settings, Check, Loader2, DollarSign, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Profile() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [dietary, setDietary] = useState('None');
  const [defaultCurrency, setDefaultCurrency] = useState('INR');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const interestsList = [
    'Culture',
    'Food',
    'Adventure',
    'Nature',
    'Shopping',
    'Wellness',
    'History',
    'Nightlife',
    'Architecture',
    'Beach',
    'Hiking',
    'Museums'
  ];

  const currencies = [
    { label: '₹ INR (Indian Rupee)', value: 'INR' },
    { label: '$ USD (US Dollar)', value: 'USD' },
    { label: '€ EUR (Euro)', value: 'EUR' },
    { label: '£ GBP (Pound Sterling)', value: 'GBP' }
  ];

  const dietOptions = [
    'None',
    'Vegetarian',
    'Vegan',
    'Gluten-Free',
    'Halal',
    'Kosher'
  ];

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      setName(user.displayName || '');
      
      const fetchProfileSettings = async () => {
        try {
          const res = await api.get('/profile');
          if (res.data.success && res.data.data) {
            const profile = res.data.data;
            if (profile.name) setName(profile.name);
            if (profile.preferences) {
              if (profile.preferences.dietary) setDietary(profile.preferences.dietary);
              if (profile.preferences.defaultCurrency) setDefaultCurrency(profile.preferences.defaultCurrency);
              if (profile.preferences.interests) setSelectedInterests(profile.preferences.interests);
            }
          }
        } catch (err: any) {
          console.error('Failed to load profile details:', err);
        }
      };

      fetchProfileSettings();
    }
  }, [user]);

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);

    try {
      const res = await api.put('/profile', {
        name,
        dietary,
        defaultCurrency,
        interests: selectedInterests
      });

      if (res.data.success) {
        setMessage('Preferences updated successfully!');
        // Update user session storage if running mock
        const savedMockUser = sessionStorage.getItem('mockUser');
        if (savedMockUser) {
          const u = JSON.parse(savedMockUser);
          u.displayName = name;
          sessionStorage.setItem('mockUser', JSON.stringify(u));
        }
      }
    } catch (err: any) {
      console.error('Profile save fail:', err);
      setError(err.response?.data?.message || 'Failed to save traveler profile preferences.');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
          <span className="text-slate-500 font-medium">Loading details...</span>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight flex items-center gap-2">
          Traveler Profile
          <Settings className="h-6 w-6 text-slate-500" />
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Customize your interests, currency defaults, and dietary rules. This dynamically adjusts future AI generation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        {/* Left Column: Avatar & Summary Card */}
        <div className="glass-panel p-6 rounded-3xl border flex flex-col items-center gap-4 text-center">
          <img
            src={user.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}
            alt={user.displayName || 'User'}
            className="w-24 h-24 rounded-full border-2 border-indigo-500/20 object-cover shadow-sm"
          />
          <div>
            <h3 className="font-bold text-lg">{user.displayName}</h3>
            <p className="text-xs text-slate-400 mt-0.5 truncate max-w-[200px]">{user.email}</p>
            <span className="inline-flex mt-2.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-semibold uppercase tracking-wider">
              {user.role} Account
            </span>
          </div>
        </div>

        {/* Right Columns: Forms */}
        <div className="md:col-span-2 flex flex-col gap-6">
          {message && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300 p-4 rounded-2xl text-sm"
            >
              <Check className="h-5 w-5 shrink-0" />
              <p>{message}</p>
            </motion.div>
          )}

          {error && (
            <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 dark:bg-red-950/30 dark:border-red-900/50 text-red-700 dark:text-red-300 p-4 rounded-2xl text-sm">
              <p>{error}</p>
            </div>
          )}

          <form className="glass-panel border p-8 rounded-3xl flex flex-col gap-6" onSubmit={handleSave}>
            {/* Input Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Traveler Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Default Currency */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Default Currency</label>
                <select
                  value={defaultCurrency}
                  onChange={(e) => setDefaultCurrency(e.target.value)}
                  className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200"
                >
                  {currencies.map((curr) => (
                    <option key={curr.value} value={curr.value}>{curr.label}</option>
                  ))}
                </select>
              </div>

              {/* Dietary Preferences */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Dietary Preferences</label>
                <select
                  value={dietary}
                  onChange={(e) => setDietary(e.target.value)}
                  className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200"
                >
                  {dietOptions.map((diet) => (
                    <option key={diet} value={diet}>{diet}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Travel Hobbies / Interests */}
            <div className="flex flex-col gap-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Travel Hobbies & Interests</label>
              <div className="flex flex-wrap gap-2.5">
                {interestsList.map((interest) => {
                  const isSelected = selectedInterests.includes(interest);
                  return (
                    <button
                      type="button"
                      key={interest}
                      onClick={() => toggleInterest(interest)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border hover:scale-[1.02] active:scale-[0.98] transition-all duration-150 flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/10'
                          : 'bg-white/40 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {isSelected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-4 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3.5 rounded-2xl shadow-lg shadow-indigo-600/20 active:scale-[0.98] transition-all duration-150 disabled:opacity-50"
            >
              {saving ? 'Saving changes...' : 'Save Settings'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

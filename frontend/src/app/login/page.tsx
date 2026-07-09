'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { Sparkles, Mail, Lock, LogIn, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Login() {
  const { user, login, loginWithGoogle } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleMockLogin = async (type: 'user' | 'admin') => {
    setError('');
    setLoading(true);
    const mockEmail = type === 'admin' ? 'admin@aitripplanner.com' : 'testtraveler@example.com';
    try {
      await login(mockEmail, 'mockpassword123');
      router.push('/dashboard');
    } catch (err: any) {
      setError('Mock login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-4rem)] bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-[10%] left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-200/20 dark:bg-indigo-900/10 blur-[100px]" />
        <div className="absolute bottom-[10%] right-[10%] w-[50%] h-[50%] rounded-full bg-purple-200/20 dark:bg-purple-900/10 blur-[100px]" />
      </div>

      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 max-w-md w-full glass-panel border p-8 rounded-3xl shadow-xl flex flex-col gap-6"
      >
        <div className="text-center">
          <div className="inline-flex bg-indigo-100 dark:bg-indigo-950 p-3 rounded-2xl text-indigo-600 dark:text-indigo-400 mb-4">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-display font-extrabold tracking-tight">
            Welcome back
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
            Plan your journeys and track your budgets instantly.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 dark:bg-red-950/30 dark:border-red-900/50 text-red-700 dark:text-red-300 p-3.5 rounded-2xl text-sm">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Password</label>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3.5 rounded-2xl shadow-lg shadow-indigo-600/20 active:scale-[0.98] transition-all duration-150 disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Log In'}
            <LogIn className="h-4 w-4" />
          </button>
        </form>

        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200 dark:border-slate-800"></div></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-slate-50 dark:bg-slate-900 px-3 text-slate-400 font-semibold tracking-wider">Bypass for testing</span></div>
        </div>

        {/* Demo Fast Login */}
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => handleMockLogin('user')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl border border-dashed border-indigo-200 hover:border-indigo-500 dark:border-indigo-900 dark:hover:border-indigo-600 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/20 transition-all duration-150 group"
          >
            <span className="font-semibold text-xs text-indigo-600 dark:text-indigo-400 group-hover:scale-105 transition-transform duration-100">Bypass User</span>
            <span className="text-[10px] text-slate-400">Alex Traveler</span>
          </button>

          <button
            type="button"
            onClick={() => handleMockLogin('admin')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl border border-dashed border-purple-200 hover:border-purple-500 dark:border-purple-900 dark:hover:border-purple-600 hover:bg-purple-50/30 dark:hover:bg-purple-950/20 transition-all duration-150 group"
          >
            <span className="font-semibold text-xs text-purple-600 dark:text-purple-400 group-hover:scale-105 transition-transform duration-100">Bypass Admin</span>
            <span className="text-[10px] text-slate-400">admin@aitripplanner.com</span>
          </button>
        </div>

        <div className="text-center text-sm mt-2 text-slate-600 dark:text-slate-400">
          Don't have an account?{' '}
          <Link href="/signup" className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 hover:underline">
            Sign Up
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

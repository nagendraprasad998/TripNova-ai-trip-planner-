'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { 
  Sparkles, 
  MapPin, 
  Plus, 
  Calendar, 
  DollarSign, 
  Bookmark, 
  TrendingUp, 
  Activity, 
  ChevronRight,
  Loader2,
  Trash2,
  Compass
} from 'lucide-react';
import { motion } from 'framer-motion';

interface DashboardData {
  statistics: {
    totalTrips: number;
    upcomingTrips: number;
    completedTrips: number;
    totalBookmarks: number;
    totalBudgetLimit: number;
    totalSpent: number;
    budgetSaved: number;
  };
  categoryBreakdown: Record<string, number>;
  tripComparison: Array<{
    destination: string;
    budgetLimit: number;
    actualSpent: number;
  }>;
}

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [recentTrips, setRecentTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, recentRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/recent')
      ]);
      
      if (statsRes.data.success) {
        setDashboardData(statsRes.data.data);
      }
      if (recentRes.data.success) {
        setRecentTrips(recentRes.data.data);
      }
    } catch (err: any) {
      console.error('[Dashboard fetch fail]:', err);
      setError('Could not load travel dashboard stats.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const handleDeleteTrip = async (tripId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this trip itinerary?')) return;
    
    try {
      await api.delete(`/trips/${tripId}`);
      // Refresh
      fetchData();
    } catch (err: any) {
      console.error('Failed to delete trip:', err);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
          <span className="text-slate-500 font-medium">Loading your traveler portal...</span>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const stats = dashboardData?.statistics || {
    totalTrips: 0,
    upcomingTrips: 0,
    completedTrips: 0,
    totalBookmarks: 0,
    totalBudgetLimit: 0,
    totalSpent: 0,
    budgetSaved: 0
  };

  const categoryData = dashboardData?.categoryBreakdown || {};
  const categories = Object.keys(categoryData);
  const totalCategoriesValue = Object.values(categoryData).reduce((a, b) => a + b, 0) || 1;

  // Custom coloring for categories
  const categoryColors: Record<string, string> = {
    Accommodation: 'bg-indigo-500',
    Food: 'bg-emerald-500',
    Transport: 'bg-sky-500',
    Activities: 'bg-amber-500',
    Shopping: 'bg-purple-500',
    Other: 'bg-slate-500'
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-10">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight flex items-center gap-2">
            Welcome, {user.displayName}
            <Sparkles className="h-6 w-6 text-indigo-500" />
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Analyze your budget limits, monitor logged expenses, and browse generated plans.
          </p>
        </div>
        <Link
          href="/trips/new"
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-3 rounded-2xl shadow-md shadow-indigo-600/20 active:scale-[0.98] transition-transform duration-100"
        >
          <Plus className="h-5 w-5" />
          Plan New Trip
        </Link>
      </div>

      {/* Analytics Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-3xl border flex items-center gap-4">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 rounded-2xl text-indigo-600 dark:text-indigo-400">
            <MapPin className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Total Trips</p>
            <h3 className="text-2xl font-bold font-display mt-0.5">{stats.totalTrips}</h3>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border flex items-center gap-4">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl text-emerald-600 dark:text-emerald-400">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Upcoming / Active</p>
            <h3 className="text-2xl font-bold font-display mt-0.5">{stats.upcomingTrips}</h3>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border flex items-center gap-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-950/50 rounded-2xl text-amber-600 dark:text-amber-400">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Total Spent</p>
            <h3 className="text-2xl font-bold font-display mt-0.5">₹{stats.totalSpent.toLocaleString()}</h3>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border flex items-center gap-4">
          <div className="p-3 bg-purple-50 dark:bg-purple-950/50 rounded-2xl text-purple-600 dark:text-purple-400">
            <Bookmark className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Bookmarks</p>
            <h3 className="text-2xl font-bold font-display mt-0.5">{stats.totalBookmarks}</h3>
          </div>
        </div>
      </div>

      {/* Main Sections (Trips list + Charts) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left/Middle: Recent Trips */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold font-display">Recent Travel Plans</h2>
            <Link href="#all-trips" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              See all plans
            </Link>
          </div>

          {recentTrips.length === 0 ? (
            <div className="glass-panel border p-12 rounded-3xl text-center flex flex-col items-center gap-4">
              <Compass className="h-12 w-12 text-slate-300 dark:text-slate-700 animate-spin-slow" />
              <div>
                <h3 className="font-semibold text-base">No trips planned yet</h3>
                <p className="text-slate-500 text-sm mt-1">Let AI create a customized itinerary for your next vacation.</p>
              </div>
              <Link
                href="/trips/new"
                className="mt-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-2.5 rounded-xl shadow-md transition-transform duration-100"
              >
                Plan a Trip
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {recentTrips.map((trip) => {
                const startDateStr = new Date(trip.startDate).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                });
                const totalSpentOnTrip = trip.expenses?.reduce((sum: number, exp: any) => sum + exp.amount, 0) || 0;
                const progressPct = Math.min(100, Math.round((totalSpentOnTrip / trip.budgetLimit) * 100));

                return (
                  <Link
                    href={`/trips/${trip._id}`}
                    key={trip._id}
                    className="glass-panel p-5 rounded-3xl border flex items-center justify-between hover:scale-[1.01] hover:shadow-md transition-all duration-200 group relative"
                  >
                    <div className="flex items-center gap-4 w-full mr-4">
                      {/* Photo / Place Holder */}
                      <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 bg-slate-100 border">
                        <img
                          src={trip.photos?.[0] || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=150&h=150&q=80'}
                          alt={trip.destination}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      
                      {/* Trip Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-base truncate">{trip.destination}</h3>
                          <span className="bg-slate-100 dark:bg-slate-800 text-[10px] px-2 py-0.5 rounded-full text-slate-600 dark:text-slate-300">
                            {trip.duration} days
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1">
                          <Calendar className="h-3 w-3" />
                          {startDateStr} • {trip.travelers}
                        </p>
                        
                        {/* Budget Bar */}
                        <div className="mt-3 max-w-[240px]">
                          <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                            <span>Spent: ₹{totalSpentOnTrip.toLocaleString()}</span>
                            <span>Limit: ₹{trip.budgetLimit.toLocaleString()}</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${
                                progressPct > 90 ? 'bg-rose-500' : progressPct > 70 ? 'bg-amber-500' : 'bg-indigo-600'
                              }`} 
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={(e) => handleDeleteTrip(trip._id, e)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all duration-100"
                        title="Delete Trip"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                      <ChevronRight className="h-5 w-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Expense Charts */}
        <div className="flex flex-col gap-6">
          <h2 className="text-xl font-bold font-display">Expense Category Breakdown</h2>
          
          <div className="glass-panel border p-6 rounded-3xl flex flex-col gap-6">
            {categories.length === 0 ? (
              <div className="text-center py-10">
                <DollarSign className="h-10 w-10 text-slate-300 dark:text-slate-700 mx-auto" />
                <p className="text-slate-500 text-sm mt-2">Log expenses on your trips to view statistics.</p>
              </div>
            ) : (
              <>
                {/* SVG Visual Representation */}
                <div className="flex justify-center items-center h-40 relative">
                  <svg className="w-32 h-32 transform -rotate-90">
                    {/* Simplified layout rendering concentric rings */}
                    <circle
                      cx="64"
                      cy="64"
                      r="50"
                      className="stroke-slate-100 dark:stroke-slate-800 fill-none"
                      strokeWidth="12"
                    />
                    {(() => {
                      let accumulatedPercent = 0;
                      return categories.map((cat, idx) => {
                        const val = categoryData[cat];
                        const pct = (val / totalCategoriesValue) * 100;
                        const dashArray = `${(pct * 314) / 100} 314`;
                        const dashOffset = `-${(accumulatedPercent * 314) / 100}`;
                        accumulatedPercent += pct;
                        const strokeColor = cat === 'Accommodation' ? '#6366f1' :
                                            cat === 'Food' ? '#10b981' :
                                            cat === 'Transport' ? '#0ea5e9' :
                                            cat === 'Activities' ? '#f59e0b' :
                                            cat === 'Shopping' ? '#a855f7' : '#64748b';

                        return (
                          <circle
                            key={cat}
                            cx="64"
                            cy="64"
                            r="50"
                            stroke={strokeColor}
                            fill="none"
                            strokeWidth="12"
                            strokeDasharray={dashArray}
                            strokeDashoffset={dashOffset}
                          />
                        );
                      });
                    })()}
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">Total Spent</span>
                    <span className="text-lg font-bold">₹{stats.totalSpent.toLocaleString()}</span>
                  </div>
                </div>

                {/* List Legend items */}
                <div className="flex flex-col gap-3">
                  {categories.map((cat) => {
                    const value = categoryData[cat];
                    const percentage = Math.round((value / totalCategoriesValue) * 100);

                    return (
                      <div key={cat} className="flex justify-between items-center text-sm">
                        <div className="flex items-center gap-2">
                          <span className={`w-3 h-3 rounded-full ${categoryColors[cat] || 'bg-slate-500'}`} />
                          <span className="font-medium text-slate-700 dark:text-slate-300">{cat}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500 font-semibold text-xs">({percentage}%)</span>
                          <span className="font-bold">₹{value.toLocaleString()}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

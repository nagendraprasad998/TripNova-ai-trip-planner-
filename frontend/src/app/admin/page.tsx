'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { 
  Shield, 
  Users, 
  Map, 
  Cpu, 
  Settings, 
  Loader2, 
  ChevronRight,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { motion } from 'framer-motion';

interface AdminStats {
  totalUsers: number;
  totalTrips: number;
  activeUsersCount: number;
  serverDiagnostics: {
    uptimeSeconds: number;
    memoryHeapUsedMB: number;
    memoryHeapTotalMB: number;
    nodeVersion: string;
  };
}

export default function AdminConsole() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [tripsList, setTripsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'users' | 'trips'>('users');

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
      } else if (user.role !== 'admin') {
        // Forbidden
        setError('Forbidden: Admin privilege required.');
        setLoading(false);
      }
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && user.role === 'admin') {
      const fetchAdminData = async () => {
        try {
          setLoading(true);
          const [statsRes, usersRes, tripsRes] = await Promise.all([
            api.get('/admin/stats'),
            api.get('/admin/users'),
            api.get('/admin/trips')
          ]);

          if (statsRes.data.success) setStats(statsRes.data.data);
          if (usersRes.data.success) setUsersList(usersRes.data.data);
          if (tripsRes.data.success) setTripsList(tripsRes.data.data);
        } catch (err: any) {
          console.error('[Admin fetch error]:', err);
          setError('Failed to aggregate admin console statistics.');
        } finally {
          setLoading(false);
        }
      };

      fetchAdminData();
    }
  }, [user]);

  if (authLoading || (user && user.role === 'admin' && loading)) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
          <span className="text-slate-500 font-medium">Securing admin credentials...</span>
        </div>
      </div>
    );
  }

  // Forbidden Card
  if (error && user?.role !== 'admin') {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-4rem)] p-4">
        <div className="max-w-md w-full glass-panel border p-8 rounded-3xl text-center flex flex-col items-center gap-4">
          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 rounded-2xl text-rose-500">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-display text-rose-600">Access Denied</h2>
            <p className="text-slate-500 text-sm mt-1">
              Your account does not possess admin access rights. Log in using an email ending in <b>@aitripplanner.com</b> for mock testing.
            </p>
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="mt-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 py-2.5 rounded-xl text-sm"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') return null;

  const uptimeHours = stats ? Math.round(stats.serverDiagnostics.uptimeSeconds / 3600) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight flex items-center gap-2">
          Admin Console
          <Shield className="h-7 w-7 text-indigo-600" />
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Monitor system diagnostics, planned trips, and registered traveler accounts.
        </p>
      </div>

      {/* Diagnostics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-3xl border flex items-center gap-4">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 rounded-2xl text-indigo-600 dark:text-indigo-400">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Total Travelers</p>
            <h3 className="text-2xl font-bold font-display mt-0.5">{stats?.totalUsers || 0}</h3>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border flex items-center gap-4">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl text-emerald-600 dark:text-emerald-400">
            <Map className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Trips Planned</p>
            <h3 className="text-2xl font-bold font-display mt-0.5">{stats?.totalTrips || 0}</h3>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border flex items-center gap-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-950/50 rounded-2xl text-amber-600 dark:text-amber-400">
            <Cpu className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Heap Memory</p>
            <h3 className="text-xl font-bold mt-0.5">
              {stats?.serverDiagnostics.memoryHeapUsedMB} / {stats?.serverDiagnostics.memoryHeapTotalMB} MB
            </h3>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border flex items-center gap-4">
          <div className="p-3 bg-purple-50 dark:bg-purple-950/50 rounded-2xl text-purple-600 dark:text-purple-400">
            <Settings className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Node / Uptime</p>
            <h3 className="text-xl font-bold mt-0.5">
              {stats?.serverDiagnostics.nodeVersion} • {uptimeHours}h
            </h3>
          </div>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b dark:border-slate-800 gap-6">
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 font-semibold text-sm border-b-2 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors ${
            activeTab === 'users' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500'
          }`}
        >
          Travelers ({usersList.length})
        </button>
        <button
          onClick={() => setActiveTab('trips')}
          className={`pb-3 font-semibold text-sm border-b-2 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors ${
            activeTab === 'trips' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500'
          }`}
        >
          All Planned Itineraries ({tripsList.length})
        </button>
      </div>

      {/* Lists */}
      <div className="glass-panel border rounded-3xl overflow-hidden shadow-sm">
        {activeTab === 'users' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/70 dark:bg-slate-900/60 border-b dark:border-slate-800 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4 text-center">Trips Created</th>
                  <th className="px-6 py-4">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                {usersList.map((usr) => (
                  <tr key={usr._id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10">
                    <td className="px-6 py-4 font-bold flex items-center gap-3">
                      <img
                        src={usr.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80'}
                        alt={usr.name}
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      {usr.name}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{usr.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide uppercase ${
                        usr.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-400' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                      }`}>
                        {usr.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center font-semibold text-slate-700 dark:text-slate-300">
                      {usr.totalTripsPlanned || 0}
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs">
                      {new Date(usr.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/70 dark:bg-slate-900/60 border-b dark:border-slate-800 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Destination</th>
                  <th className="px-6 py-4">Owner</th>
                  <th className="px-6 py-4 text-center">Duration</th>
                  <th className="px-6 py-4">Budget Limit</th>
                  <th className="px-6 py-4">Generated Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                {tripsList.map((tr) => (
                  <tr key={tr._id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10">
                    <td className="px-6 py-4 font-bold flex items-center gap-3 text-indigo-600 dark:text-indigo-400">
                      <Map className="h-4.5 w-4.5 shrink-0" />
                      {tr.destination}
                    </td>
                    <td className="px-6 py-4">
                      {tr.user ? (
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">{tr.user.name}</span>
                          <span className="text-[10px] text-slate-400">{tr.user.email}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs italic">Unknown User</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center font-medium text-slate-700 dark:text-slate-300">{tr.duration} days</td>
                    <td className="px-6 py-4 font-bold text-emerald-600">₹{tr.budgetLimit?.toLocaleString() || 0}</td>
                    <td className="px-6 py-4 text-slate-500 text-xs">
                      {new Date(tr.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

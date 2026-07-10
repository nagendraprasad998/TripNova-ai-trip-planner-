'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '../../../contexts/AuthContext';
import api from '../../../services/api';
import { 
  Compass, 
  Calendar, 
  DollarSign, 
  MapPin, 
  Bookmark, 
  Star, 
  PhoneCall, 
  CloudSun, 
  CheckSquare, 
  FileText, 
  Image as ImageIcon,
  ChevronDown, 
  ChevronUp, 
  Plus, 
  Trash2, 
  AlertCircle,
  Loader2,
  ChevronRight,
  TrendingUp,
  ExternalLink,
  Check,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TripDetails() {
  const params = useParams();
  const id = params.id as string;
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [trip, setTrip] = useState<any | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'itinerary' | 'stays' | 'dining' | 'packing' | 'info' | 'expenses' | 'journal' | 'photos'>('itinerary');

  // Expanded days in itinerary
  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>({ 1: true });

  // Interactive Form States
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState<'Accommodation' | 'Food' | 'Transport' | 'Activities' | 'Shopping' | 'Other'>('Food');
  
  const [journalDay, setJournalDay] = useState('1');
  const [journalTitle, setJournalTitle] = useState('');
  const [journalContent, setJournalContent] = useState('');
  
  const [photoUrlInput, setPhotoUrlInput] = useState('');

  // Local checked items for packing
  const [packedItems, setPackedItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const fetchTripDetails = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/trips/${id}`);
      if (res.data.success) {
        setTrip(res.data.data);
        setIsFavorite(res.data.data.isFavorite);
        
        // Initialize default expand states
        const expandStates: Record<number, boolean> = {};
        res.data.data.itinerary?.forEach((day: any) => {
          expandStates[day.day] = day.day === 1;
        });
        setExpandedDays(expandStates);
      }
    } catch (err: any) {
      console.error('[FetchTripDetails Fail]:', err);
      setError('Could not locate or load details for this trip itinerary.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && id) {
      fetchTripDetails();
    }
  }, [user, id]);

  const toggleBookmark = async () => {
    try {
      const res = await api.post(`/trips/${id}/favorite`);
      if (res.data.success) {
        setIsFavorite(res.data.isFavorite);
      }
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseTitle || !expenseAmount) return;

    try {
      const res = await api.post(`/trips/${id}/expenses`, {
        title: expenseTitle,
        amount: Number(expenseAmount),
        category: expenseCategory
      });
      if (res.data.success) {
        setTrip((prev: any) => ({ ...prev, expenses: res.data.data }));
        setExpenseTitle('');
        setExpenseAmount('');
      }
    } catch (err) {
      console.error('Failed to add expense:', err);
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    try {
      const res = await api.delete(`/trips/${id}/expenses/${expenseId}`);
      if (res.data.success) {
        setTrip((prev: any) => ({ ...prev, expenses: res.data.data }));
      }
    } catch (err) {
      console.error('Failed to delete expense:', err);
    }
  };

  const handleDownloadExpensesPDF = () => {
    if (!trip) return;
    const totalExpenses = trip.expenses?.reduce((sum: number, exp: any) => sum + exp.amount, 0) || 0;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to download/print the PDF.');
      return;
    }
    
    const expensesHtml = (trip.expenses || []).map((exp: any) => `
      <tr style="border-bottom: 1px solid #ddd;">
        <td style="padding: 12px; font-weight: bold;">\${exp.title}</td>
        <td style="padding: 12px; color: #666;">\${exp.category}</td>
        <td style="padding: 12px; text-align: right; font-weight: bold;">₹\${exp.amount.toLocaleString()}</td>
      </tr>
    `).join('');
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Expense Report - \${trip.destination}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 40px; color: #333; }
            .header { text-align: center; margin-bottom: 40px; }
            .header h1 { margin: 0 0 10px 0; color: #4f46e5; }
            .header p { margin: 0; color: #666; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background-color: #f3f4f6; padding: 12px; text-align: left; border-bottom: 2px solid #ddd; }
            .totals { margin-top: 40px; display: flex; justify-content: flex-end; gap: 40px; font-size: 18px; }
            .totals div { text-align: right; }
            .totals span { font-weight: bold; }
            .footer { margin-top: 60px; text-align: center; font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
            @media print {
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="no-print" style="margin-bottom: 20px; text-align: right;">
            <button onclick="window.print();" style="background-color: #4f46e5; color: white; border: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; cursor: pointer;">Print / Save as PDF</button>
          </div>
          <div class="header">
            <h1>RoamAI Expense Report</h1>
            <p><strong>Destination:</strong> \${trip.destination}</p>
            <p><strong>Dates:</strong> \${startDateStr} - \${endDateStr} (\${trip.duration} Days)</p>
            <p><strong>Travelers:</strong> \${trip.travelers}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              \${expensesHtml || '<tr><td colspan="3" style="text-align: center; padding: 20px; color: #999;">No expenses logged.</td></tr>'}
            </tbody>
          </table>
          <div class="totals">
            <div>
              <p>Budget Cap: <span>₹\${trip.budgetLimit.toLocaleString()}</span></p>
              <p>Total Spent: <span style="color: \${totalExpenses > trip.budgetLimit ? '#ef4444' : '#10b981'}">₹\${totalExpenses.toLocaleString()}</span></p>
            </div>
          </div>
          <div class="footer">
            <p>Generated by RoamAI Travel Planner</p>
          </div>
          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleAddJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalTitle || !journalContent) return;

    try {
      const res = await api.post(`/trips/${id}/journal`, {
        dayIndex: Number(journalDay),
        title: journalTitle,
        content: journalContent
      });
      if (res.data.success) {
        setTrip((prev: any) => ({ ...prev, journal: res.data.data }));
        setJournalTitle('');
        setJournalContent('');
      }
    } catch (err) {
      console.error('Failed to add journal:', err);
    }
  };

  const handleDeleteJournal = async (journalId: string) => {
    try {
      const res = await api.delete(`/trips/${id}/journal/${journalId}`);
      if (res.data.success) {
        setTrip((prev: any) => ({ ...prev, journal: res.data.data }));
      }
    } catch (err) {
      console.error('Failed to delete journal entry:', err);
    }
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoUrlInput) return;

    try {
      const res = await api.post(`/trips/${id}/photos`, {
        photoUrl: photoUrlInput
      });
      if (res.data.success) {
        setTrip((prev: any) => ({ ...prev, photos: res.data.data }));
        setPhotoUrlInput('');
      }
    } catch (err) {
      console.error('Failed to add photo:', err);
    }
  };

  const toggleDayExpand = (day: number) => {
    setExpandedDays((prev) => ({ ...prev, [day]: !prev[day] }));
  };

  const togglePackItem = (item: string) => {
    setPackedItems((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
          <span className="text-slate-500 font-medium">Assembling trip itinerary workspace...</span>
        </div>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-4rem)] p-4">
        <div className="max-w-md w-full glass-panel border p-8 rounded-3xl text-center flex flex-col items-center gap-4">
          <AlertCircle className="h-12 w-12 text-rose-500" />
          <div>
            <h2 className="text-xl font-bold font-display">Itinerary Error</h2>
            <p className="text-slate-500 text-sm mt-1">{error || 'Could not fetch trip.'}</p>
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

  const startDateStr = new Date(trip.startDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  const endDateStr = new Date(trip.endDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  // Calculate actual expenses total
  const totalExpenses = trip.expenses?.reduce((sum: number, exp: any) => sum + exp.amount, 0) || 0;
  const progressPct = Math.min(100, Math.round((totalExpenses / trip.budgetLimit) * 100));

  const tabOptions = [
    { key: 'itinerary', label: 'Itinerary', icon: <Compass className="h-4.5 w-4.5" /> },
    { key: 'stays', label: 'Stays', icon: <Star className="h-4.5 w-4.5" /> },
    { key: 'dining', label: 'Dining', icon: <Star className="h-4.5 w-4.5" /> },
    { key: 'packing', label: 'Packing', icon: <CheckSquare className="h-4.5 w-4.5" /> },
    { key: 'info', label: 'Info & Weather', icon: <CloudSun className="h-4.5 w-4.5" /> },
    { key: 'expenses', label: 'Expenses', icon: <DollarSign className="h-4.5 w-4.5" /> },
    { key: 'journal', label: 'Journal Logs', icon: <FileText className="h-4.5 w-4.5" /> },
    { key: 'photos', label: 'Photos', icon: <ImageIcon className="h-4.5 w-4.5" /> }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
      {/* Header Banner */}
      <div className="glass-panel border p-6 sm:p-8 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-50/10 to-purple-50/10 -z-10" />
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">{trip.destination}</h1>
            <button
              onClick={toggleBookmark}
              className={`p-2.5 rounded-2xl border transition-all duration-150 ${
                isFavorite 
                  ? 'bg-rose-50 border-rose-200 text-rose-500 dark:bg-rose-950/20 dark:border-rose-900/50' 
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 hover:text-rose-500'
              }`}
              title="Bookmark Trip"
            >
              <Bookmark className="h-5 w-5 fill-current" />
            </button>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />{startDateStr} - {endDateStr}</span>
            <span>•</span>
            <span>{trip.duration} Days</span>
            <span>•</span>
            <span>{trip.travelers}</span>
          </p>
        </div>

        {/* Budget metrics info */}
        <div className="flex gap-6">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Budget Cap</span>
            <h3 className="text-xl font-bold font-display">₹{trip.budgetLimit.toLocaleString()}</h3>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Actual Spent</span>
            <h3 className={`text-xl font-bold font-display ${totalExpenses > trip.budgetLimit ? 'text-rose-500' : 'text-emerald-600'}`}>
              ₹{totalExpenses.toLocaleString()}
            </h3>
          </div>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex flex-wrap gap-2.5 border-b dark:border-slate-850 pb-2">
        {tabOptions.map((opt) => (
          <button
            key={opt.key}
            onClick={() => setActiveTab(opt.key as any)}
            className={`flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl text-xs font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all duration-100 ${
              activeTab === opt.key
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/10'
                : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/50 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300'
            }`}
          >
            {opt.icon}
            {opt.label}
          </button>
        ))}
      </div>

      {/* Tab content components */}
      <div className="min-h-[400px]">
        {/* 1. ITINERARY TAB */}
        {activeTab === 'itinerary' && (
          <div className="flex flex-col gap-5 max-w-4xl">
            {trip.itinerary?.map((day: any) => {
              const isExpanded = expandedDays[day.day];
              return (
                <div key={day.day} className="glass-panel border rounded-3xl overflow-hidden">
                  <button
                    onClick={() => toggleDayExpand(day.day)}
                    className="w-full flex justify-between items-center px-6 py-4.5 bg-slate-50/50 dark:bg-slate-900/30 text-left"
                  >
                    <div>
                      <h3 className="font-bold text-base font-display flex items-center gap-2">
                        <span className="bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs px-2 py-0.5 rounded-md">
                          Day {day.day}
                        </span>
                        {day.theme}
                      </h3>
                    </div>
                    {isExpanded ? <ChevronUp className="h-5 w-5 text-slate-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="border-t dark:border-slate-800"
                      >
                        <div className="p-6 flex flex-col gap-6">
                          {day.activities?.map((act: any, idx: number) => (
                            <div key={idx} className="relative pl-6 border-l border-slate-200 dark:border-slate-800 flex flex-col gap-2">
                              {/* Circle Bullet */}
                              <span className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-indigo-600" />
                              
                              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{act.time}</span>
                                  <h4 className="font-bold text-base">{act.activityName}</h4>
                                </div>
                                <div className="flex items-center gap-3">
                                  {act.cost > 0 && (
                                    <span className="text-xs font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-300">
                                      ₹{act.cost}
                                    </span>
                                  )}
                                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                                    {act.durationMinutes} mins
                                  </span>
                                </div>
                              </div>

                              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                                {act.description}
                              </p>

                              {act.location && (
                                <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                                  <MapPin className="h-3.5 w-3.5" />
                                  <span>{act.location}</span>
                                  {act.googleMapsLink && (
                                    <a
                                      href={act.googleMapsLink}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-indigo-500 hover:text-indigo-400 flex items-center gap-0.5 ml-1 font-semibold"
                                    >
                                      Maps <ExternalLink className="h-3 w-3" />
                                    </a>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}

        {/* 2. STAYS / HOTELS TAB */}
        {activeTab === 'stays' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl">
            {trip.hotels?.map((hotel: any, idx: number) => (
              <div key={idx} className="glass-panel border rounded-3xl overflow-hidden flex flex-col group">
                <div className="aspect-[16/9] w-full bg-slate-100 dark:bg-slate-800 relative">
                  <img
                    src={hotel.image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80'}
                    alt={hotel.name}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                  />
                  <div className="absolute top-4 right-4 bg-indigo-600/90 text-white font-bold text-xs px-2.5 py-1 rounded-full backdrop-blur-sm flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-current text-amber-400" />
                    {hotel.rating}
                  </div>
                </div>
                <div className="p-6 flex flex-col gap-3 flex-1 justify-between">
                  <div>
                    <h3 className="font-bold text-lg font-display">{hotel.name}</h3>
                    <p className="text-slate-500 text-xs mt-0.5 flex items-center gap-1">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {hotel.address}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
                      {hotel.description}
                    </p>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t dark:border-slate-850 mt-4">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Est. Cost / Night</span>
                      <span className="font-bold text-emerald-600">₹{hotel.estimatedCostPerNight?.toLocaleString()}</span>
                    </div>
                    {hotel.googleMapsLink && (
                      <a
                        href={hotel.googleMapsLink}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 px-4 py-2 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 text-xs font-semibold transition-all duration-100"
                      >
                        Locate Stay <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 3. DINING TAB */}
        {activeTab === 'dining' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl">
            {trip.restaurants?.map((rest: any, idx: number) => (
              <div key={idx} className="glass-panel border p-6 rounded-3xl flex flex-col justify-between gap-5">
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <h3 className="font-bold text-lg font-display">{rest.name}</h3>
                    <span className="bg-slate-100 dark:bg-slate-800 text-[10px] font-bold px-2 py-0.5 rounded text-slate-500 uppercase tracking-wider shrink-0">
                      {rest.priceRange || '$$'}
                    </span>
                  </div>
                  <span className="text-xs bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded font-semibold mt-1 inline-block">
                    {rest.cuisineType}
                  </span>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mt-4">
                    {rest.description}
                  </p>
                </div>

                <div className="flex justify-between items-center pt-4 border-t dark:border-slate-850">
                  <span className="text-xs text-slate-400 flex items-center gap-1 max-w-[200px] truncate">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {rest.address}
                  </span>
                  {rest.googleMapsLink && (
                    <a
                      href={rest.googleMapsLink}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 px-4 py-2 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 text-xs font-semibold transition-all duration-100 shrink-0"
                    >
                      Locate <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 4. PACKING LIST TAB */}
        {activeTab === 'packing' && (
          <div className="glass-panel border p-8 rounded-3xl max-w-xl">
            <h3 className="font-bold text-lg font-display mb-4">Travel Packing Checklist</h3>
            <p className="text-slate-500 text-sm mb-6">Cross off items as you pack them in your baggage.</p>
            
            <div className="flex flex-col gap-3">
              {trip.packingList?.map((item: string, idx: number) => {
                const isPacked = !!packedItems[item];
                return (
                  <button
                    key={idx}
                    onClick={() => togglePackItem(item)}
                    className="flex items-center gap-3.5 text-left py-2 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 px-3 rounded-xl transition-all duration-100"
                  >
                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                      isPacked ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 dark:border-slate-700'
                    }`}>
                      {isPacked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </div>
                    <span className={`text-sm ${isPacked ? 'line-through text-slate-400' : 'font-medium'}`}>
                      {item}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. WEATHER & LOCAL INFO TAB */}
        {activeTab === 'info' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl items-start">
            {/* Weather Card */}
            <div className="glass-panel border p-6 rounded-3xl flex flex-col gap-4">
              <h3 className="font-bold text-lg font-display flex items-center gap-2">
                <CloudSun className="h-5.5 w-5.5 text-sky-500" />
                Weather Insights
              </h3>
              
              <div className="bg-sky-50/50 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/30 p-4 rounded-2xl flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-xs font-semibold">Average Temp</span>
                  <span className="font-bold text-lg text-sky-700 dark:text-sky-400">{trip.weatherInfo?.averageTemp}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-xs font-semibold">Conditions</span>
                  <span className="font-bold text-slate-700 dark:text-slate-350">{trip.weatherInfo?.conditions}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-xs font-semibold">Rain Chance</span>
                  <span className="font-bold text-slate-700 dark:text-slate-350">{trip.weatherInfo?.rainProbability}</span>
                </div>
              </div>
              
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                💡 <b>Packing tip:</b> {trip.weatherInfo?.tips}
              </p>
            </div>

            {/* Transit Pointers */}
            <div className="glass-panel border p-6 rounded-3xl flex flex-col gap-4">
              <h3 className="font-bold text-lg font-display flex items-center gap-2">
                <Compass className="h-5.5 w-5.5 text-indigo-500" />
                Local Transit
              </h3>
              
              <div className="flex flex-col gap-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Options</span>
                <div className="flex flex-wrap gap-1.5">
                  {trip.localTransport?.options?.map((opt: string) => (
                    <span key={opt} className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 px-3 py-1 rounded-xl text-xs font-semibold border border-indigo-100 dark:border-indigo-900/30">
                      {opt}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1 border-t dark:border-slate-850 pt-4 mt-2">
                <span className="text-xs text-slate-400">Est. Transit Cost / Day</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">₹{trip.localTransport?.estimatedDailyCost}</span>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed border-t dark:border-slate-850 pt-4">
                ℹ️ {trip.localTransport?.tips}
              </p>
            </div>

            {/* Emergency Info */}
            <div className="glass-panel border p-6 rounded-3xl flex flex-col gap-4">
              <h3 className="font-bold text-lg font-display flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <PhoneCall className="h-5.5 w-5.5" />
                Emergency Pointers
              </h3>

              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center border-b dark:border-slate-850 pb-2">
                  <span className="text-slate-500 text-xs font-semibold">Police Patrol</span>
                  <a href={`tel:${trip.emergencyContacts?.police}`} className="font-bold text-sm text-rose-500 hover:underline">
                    {trip.emergencyContacts?.police}
                  </a>
                </div>
                <div className="flex justify-between items-center border-b dark:border-slate-850 pb-2">
                  <span className="text-slate-500 text-xs font-semibold">Medical Assist</span>
                  <a href={`tel:${trip.emergencyContacts?.medical}`} className="font-bold text-sm text-rose-500 hover:underline">
                    {trip.emergencyContacts?.medical}
                  </a>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed bg-rose-50/20 dark:bg-rose-950/10 p-3 rounded-xl border border-rose-100/30">
                {trip.emergencyContacts?.notes}
              </p>
            </div>
          </div>
        )}

        {/* 6. EXPENSE TRACKER TAB */}
        {activeTab === 'expenses' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl items-start">
            {/* Left Col: Log Expense Form */}
            <div className="glass-panel border p-6 rounded-3xl flex flex-col gap-5">
              <h3 className="font-bold text-lg font-display">Log Actual Expense</h3>
              
              <form className="flex flex-col gap-4" onSubmit={handleAddExpense}>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Title</label>
                  <input
                    type="text"
                    required
                    value={expenseTitle}
                    onChange={(e) => setExpenseTitle(e.target.value)}
                    placeholder="e.g. Kyoto train tickets"
                    className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Amount (INR)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={expenseAmount}
                      onChange={(e) => setExpenseAmount(e.target.value)}
                      placeholder="e.g. 1200"
                      className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Category</label>
                    <select
                      value={expenseCategory}
                      onChange={(e) => setExpenseCategory(e.target.value as any)}
                      className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Accommodation">Stays</option>
                      <option value="Food">Dining</option>
                      <option value="Transport">Transit</option>
                      <option value="Activities">Activities</option>
                      <option value="Shopping">Shopping</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl shadow-md active:scale-[0.98] transition-transform duration-100 text-sm mt-2"
                >
                  <Plus className="h-4.5 w-4.5" /> Log Expense
                </button>
              </form>
            </div>

            {/* Right Col: Expense list & budget cap progress */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              {/* Progress warning bar */}
              <div className="glass-panel border p-6 rounded-3xl flex flex-col gap-3">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-slate-500 flex items-center gap-1"><TrendingUp className="h-4.5 w-4.5 text-indigo-500" /> Budget Utilization</span>
                  <span className={totalExpenses > trip.budgetLimit ? 'text-rose-500 font-bold' : 'text-indigo-600'}>
                    {progressPct}% ({totalExpenses > trip.budgetLimit ? 'Budget Exceeded!' : 'Within limit'})
                  </span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${
                      totalExpenses > trip.budgetLimit ? 'bg-rose-500' : progressPct > 75 ? 'bg-amber-500' : 'bg-indigo-600'
                    }`} 
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-slate-400 pt-1 font-semibold">
                  <span>Logged Spent: ₹{totalExpenses.toLocaleString()}</span>
                  <span>Budget Limit: ₹{trip.budgetLimit.toLocaleString()}</span>
                </div>
              </div>

              {/* Logged Item list */}
              <div className="glass-panel border rounded-3xl overflow-hidden">
                <div className="px-6 py-4 bg-slate-50/40 dark:bg-slate-900/20 border-b dark:border-slate-850 flex justify-between items-center">
                  <h3 className="font-bold text-sm">Logged Item List ({trip.expenses?.length || 0})</h3>
                  <button
                    onClick={handleDownloadExpensesPDF}
                    className="flex items-center gap-1.5 text-xs bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-400 px-3 py-1.5 rounded-xl font-bold transition-all"
                  >
                    <Download className="h-3.5 w-3.5" /> Download PDF
                  </button>
                </div>
                
                {(!trip.expenses || trip.expenses.length === 0) ? (
                  <div className="text-center py-12 text-slate-400 text-sm">
                    No logged expenses. Fill the form to record actual travel costs.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-850 max-h-[300px] overflow-y-auto">
                    {trip.expenses.map((exp: any) => (
                      <div key={exp._id} className="px-6 py-3.5 flex justify-between items-center hover:bg-slate-50/20 dark:hover:bg-slate-900/10">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-sm text-slate-700 dark:text-slate-200">{exp.title}</span>
                          <span className="text-[10px] text-slate-400 font-semibold uppercase">{exp.category}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-bold text-sm text-slate-800 dark:text-slate-100">₹{exp.amount}</span>
                          <button
                            onClick={() => handleDeleteExpense(exp._id)}
                            className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 7. TRAVEL JOURNAL LOGS TAB */}
        {activeTab === 'journal' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl items-start">
            {/* Left Col: Add Note form */}
            <div className="glass-panel border p-6 rounded-3xl flex flex-col gap-5">
              <h3 className="font-bold text-lg font-display">New Journal Note</h3>
              
              <form className="flex flex-col gap-4" onSubmit={handleAddJournal}>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1 col-span-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Day</label>
                    <select
                      value={journalDay}
                      onChange={(e) => setJournalDay(e.target.value)}
                      className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {trip.itinerary?.map((day: any) => (
                        <option key={day.day} value={day.day}>Day {day.day}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1 col-span-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Topic Title</label>
                    <input
                      type="text"
                      required
                      value={journalTitle}
                      onChange={(e) => setJournalTitle(e.target.value)}
                      placeholder="e.g. Tea Ceremony insights"
                      className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Description</label>
                  <textarea
                    required
                    value={journalContent}
                    onChange={(e) => setJournalContent(e.target.value)}
                    placeholder="Write details about your experiences, memories or cultural finds..."
                    rows={4}
                    className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl shadow-md active:scale-[0.98] transition-transform duration-100 text-sm mt-2"
                >
                  <Plus className="h-4.5 w-4.5" /> Save Note
                </button>
              </form>
            </div>

            {/* Right Col: Logs Display list */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              {(!trip.journal || trip.journal.length === 0) ? (
                <div className="glass-panel border p-12 rounded-3xl text-center text-slate-400 text-sm">
                  Your travel diary is currently empty. Start logging notes to remember your experiences!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {trip.journal.map((j: any) => (
                    <div key={j._id} className="glass-panel border p-5 rounded-3xl flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex justify-between items-start gap-4">
                          <span className="bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                            Day {j.dayIndex}
                          </span>
                          <button
                            onClick={() => handleDeleteJournal(j._id)}
                            className="text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 p-1 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <h4 className="font-bold text-base mt-2.5">{j.title}</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                          {j.content}
                        </p>
                      </div>
                      
                      <span className="text-[10px] text-slate-400 border-t dark:border-slate-850 pt-2 block font-medium">
                        Logged on: {new Date(j.date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 8. PHOTO GALLERY TAB */}
        {activeTab === 'photos' && (
          <div className="flex flex-col gap-6">
            {/* Input photo registry form */}
            <div className="glass-panel border p-6 rounded-3xl max-w-xl">
              <h3 className="font-bold text-lg font-display mb-1">Link Photo Memory</h3>
              <p className="text-slate-500 text-xs mb-4">Paste any image web URL link to add it to your travel wall.</p>
              
              <form className="flex gap-3" onSubmit={handleAddPhoto}>
                <input
                  type="url"
                  required
                  value={photoUrlInput}
                  onChange={(e) => setPhotoUrlInput(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="flex-1 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 rounded-xl shadow-md flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform text-sm shrink-0"
                >
                  <Plus className="h-4 w-4" /> Add Photo
                </button>
              </form>
            </div>

            {/* Grid of memory pictures */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl">
              {trip.photos?.map((photo: string, idx: number) => (
                <div key={idx} className="relative aspect-square rounded-3xl overflow-hidden border bg-slate-100 shadow-sm group">
                  <img
                    src={photo}
                    alt={`Trip Memory ${idx + 1}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                    <a
                      href={photo}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-white text-slate-900 p-2.5 rounded-full shadow-md hover:scale-105 active:scale-95 transition-transform"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

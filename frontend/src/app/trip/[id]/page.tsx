'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { MapPin, Calendar, Users, Wallet, Download, Map as MapIcon, Compass, Image as ImageIcon, BookOpen, Clock, Coffee, Hotel, Share2, Plus } from 'lucide-react';
import api from '../../../services/api';

export default function TripDetailsPage() {
  const params = useParams();
  const id = params?.id;
  
  const [trip, setTrip] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('itinerary');

  useEffect(() => {
    if (id) {
      api.get(`/trips/${id}`)
        .then(res => {
          setTrip(res.data.data);
          setLoading(false);
        })
        .catch(err => {
          console.error("Failed to load trip", err);
          setLoading(false);
        });
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <Compass className="h-10 w-10 text-indigo-600 animate-spin-slow" />
          <h2 className="text-xl font-medium animate-pulse">Loading your itinerary...</h2>
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h2 className="text-xl text-red-500">Trip not found</h2>
      </div>
    );
  }

  // Calculate total days
  const startDate = new Date(trip.startDate);
  const endDate = new Date(trip.endDate);
  const daysCount = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24)) || 1;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20">
      {/* Hero Header with Destination Image (fallback to gradient) */}
      <div className="relative h-72 sm:h-96 w-full overflow-hidden">
        {trip.coverImage ? (
          <img src={trip.coverImage} alt={trip.destination} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-indigo-600 to-purple-600" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />
        
        <div className="absolute bottom-0 inset-x-0 p-6 sm:p-10 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-end gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-white text-sm mb-4">
                <MapPin className="h-4 w-4" /> {trip.destination}
              </div>
              <h1 className="text-4xl sm:text-6xl font-display font-bold text-white mb-2">{trip.title || `Trip to ${trip.destination}`}</h1>
              <div className="flex flex-wrap items-center gap-4 text-slate-200 text-sm">
                <span className="flex items-center gap-1"><Calendar className="h-4 w-4"/> {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()} ({daysCount} Days)</span>
                <span className="flex items-center gap-1"><Users className="h-4 w-4"/> {trip.travelers}</span>
                <span className="flex items-center gap-1"><Wallet className="h-4 w-4"/> ${trip.budgetLimit?.toLocaleString()}</span>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-xl transition-colors">
                <Share2 className="h-4 w-4" /> Share
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg transition-colors">
                <Download className="h-4 w-4" /> Export PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Navigation Tabs */}
        <div className="flex space-x-2 overflow-x-auto pb-4 mb-8 border-b border-slate-200 dark:border-slate-800 scrollbar-hide">
          {[
            { id: 'itinerary', icon: MapIcon, label: 'Itinerary' },
            { id: 'expenses', icon: Wallet, label: 'Expenses' },
            { id: 'journal', icon: BookOpen, label: 'Journal' },
            { id: 'photos', icon: ImageIcon, label: 'Gallery' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-medium whitespace-nowrap transition-all ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow-md' : 'glass-panel text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}
            >
              <tab.icon className="h-4 w-4" /> {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            
            {activeTab === 'itinerary' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                {trip.itinerary?.length > 0 ? trip.itinerary.map((day: any, idx: number) => (
                  <div key={idx} className="glass-panel rounded-3xl p-6 sm:p-8 relative border border-slate-200 dark:border-slate-800">
                    <div className="absolute top-0 left-8 -translate-y-1/2 bg-indigo-600 text-white px-4 py-1 rounded-full text-sm font-bold shadow-md">
                      Day {day.day}
                    </div>
                    <div className="flex items-center justify-between mb-6 mt-2">
                      <h3 className="text-2xl font-bold">{day.theme || 'Exploration'}</h3>
                    </div>
                    
                    <div className="space-y-6 relative before:absolute before:inset-0 before:ml-4 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 dark:before:via-slate-700 before:to-transparent">
                      {day.activities?.map((activity: any, aIdx: number) => (
                        <div key={aIdx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full border-4 border-slate-50 dark:border-slate-950 bg-indigo-500 text-white shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm relative z-10">
                            {activity.type === 'food' ? <Coffee className="h-3 w-3" /> : activity.type === 'hotel' ? <Hotel className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                          </div>
                          
                          <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-4 rounded-2xl glass-panel-heavy shadow-sm border border-slate-200/50 dark:border-slate-700/50 hover:-translate-y-1 transition-transform">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{activity.time}</span>
                              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500">{activity.cost || 'Free'}</span>
                            </div>
                            <h4 className="font-bold text-lg mb-1">{activity.name}</h4>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{activity.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-12 glass-panel rounded-3xl">
                    <MapIcon className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">No Itinerary Generated Yet</h3>
                    <p className="text-slate-500">Wait a moment or try regenerating the trip.</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'expenses' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-8 rounded-3xl">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold">Expense Tracker</h3>
                  <button className="flex items-center gap-1 text-sm bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-400 px-3 py-1.5 rounded-lg font-medium">
                    <Plus className="h-4 w-4" /> Add Expense
                  </button>
                </div>
                {/* Simplified Expense UI */}
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-100 dark:bg-blue-900/50 text-blue-600 rounded-lg"><Hotel className="h-5 w-5"/></div>
                      <div>
                        <h4 className="font-bold">Accommodation</h4>
                        <p className="text-sm text-slate-500">Grand Hotel Paris</p>
                      </div>
                    </div>
                    <span className="font-bold text-lg">$450.00</span>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-green-100 dark:bg-green-900/50 text-green-600 rounded-lg"><Coffee className="h-5 w-5"/></div>
                      <div>
                        <h4 className="font-bold">Food & Dining</h4>
                        <p className="text-sm text-slate-500">Cafe Louvre</p>
                      </div>
                    </div>
                    <span className="font-bold text-lg">$65.00</span>
                  </div>
                </div>
              </motion.div>
            )}
            
            {activeTab === 'journal' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-8 rounded-3xl text-center py-16">
                <BookOpen className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Travel Journal</h3>
                <p className="text-slate-500 mb-6">Write down your memories, thoughts, and local tips.</p>
                <button className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-medium">Start Writing</button>
              </motion.div>
            )}

            {activeTab === 'photos' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-8 rounded-3xl text-center py-16">
                <ImageIcon className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Photo Gallery</h3>
                <p className="text-slate-500 mb-6">Upload and organize your trip photos in one place.</p>
                <button className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-medium">Upload Photos</button>
              </motion.div>
            )}

          </div>

          {/* Sidebar Area */}
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><MapPin className="h-5 w-5 text-indigo-500"/> Weather Forecast</h3>
              {/* Mock Weather */}
              <div className="flex items-center justify-between p-4 bg-indigo-50 dark:bg-slate-900 rounded-xl">
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">Sunny</p>
                  <p className="text-sm text-slate-500">24°C / 75°F</p>
                </div>
                <div className="text-4xl">☀️</div>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-lg mb-4">Budget Overview</h3>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-slate-500">Spent: $515</span>
                <span className="font-medium">Total: ${trip.budgetLimit}</span>
              </div>
              <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full" style={{ width: '35%' }} />
              </div>
              <p className="text-xs text-slate-500 mt-3 text-right">35% of budget used</p>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../contexts/AuthContext';
import api from '../../../services/api';
import { 
  Sparkles, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Users, 
  Compass, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Loader2,
  AlertCircle,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function NewTrip() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Wizard state
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadingFactIdx, setLoadingFactIdx] = useState(0);

  // Form parameters
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [travelers, setTravelers] = useState('Solo');
  const [transportation, setTransportation] = useState('Flight');
  const [hotelType, setHotelType] = useState('Mid-Range');
  const [adventureLevel, setAdventureLevel] = useState('Medium');
  const [dietaryPreference, setDietaryPreference] = useState('None');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  const travelersOptions = ['Solo', 'Couple', 'Family', 'Friends Group'];
  const transportOptions = ['Flight', 'Train', 'Rental Car', 'Local Transit'];
  const hotelOptions = ['Budget', 'Mid-Range', 'Boutique', 'Luxury'];
  const adventureOptions = ['Relaxed', 'Medium', 'Extreme'];
  const dietOptions = ['None', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Halal', 'Kosher'];

  const interestsList = [
    'Culture', 'Food', 'Adventure', 'Nature', 'Shopping', 
    'Wellness', 'History', 'Nightlife', 'Architecture', 'Hiking'
  ];

  const loadingFacts = [
    'Mapping optimal daily routes to save transit time...',
    'Scouting top-rated hotels matching your standard...',
    'Curating restaurant dining options for your dietary needs...',
    'Reviewing local weather forecasts and safety contacts...',
    'Optimizing the budget ratios for accommodation and sightseeing...',
    'Sprinkling some AI dust to customize travel notes...'
  ];

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Load preferences from profile if available
  useEffect(() => {
    if (user) {
      api.get('/profile')
        .then(res => {
          if (res.data.success && res.data.data) {
            const profile = res.data.data;
            if (profile.preferences) {
              if (profile.preferences.dietary) setDietaryPreference(profile.preferences.dietary);
              if (profile.preferences.interests) setSelectedInterests(profile.preferences.interests);
            }
          }
        })
        .catch(err => console.error('Failed to load profile preferences:', err));
    }
  }, [user]);

  // Rotate loading facts
  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setLoadingFactIdx((prev) => (prev + 1) % loadingFacts.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [loading]);

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (!destination.trim()) {
        setError('Please enter a destination.');
        return;
      }
      if (!startDate || !endDate) {
        setError('Please select travel dates.');
        return;
      }
      if (new Date(startDate) > new Date(endDate)) {
        setError('Start date cannot be after end date.');
        return;
      }
    } else if (step === 2) {
      if (!budgetLimit || Number(budgetLimit) <= 0) {
        setError('Please enter a valid budget limit.');
        return;
      }
    }
    setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setError('');
    setStep((prev) => prev - 1);
  };

  const handleGenerate = async () => {
    setError('');
    setLoading(true);

    const tripParams = {
      destination,
      startDate,
      endDate,
      budgetLimit: Number(budgetLimit),
      travelers,
      transportation,
      hotelType,
      adventureLevel,
      dietaryPreference,
      specialRequirements,
      interests: selectedInterests
    };

    try {
      const res = await api.post('/trips', tripParams);
      if (res.data.success && res.data.data) {
        router.push(`/trips/${res.data.data._id}`);
      } else {
        setError('Failed to generate trip. Please try again.');
        setLoading(false);
      }
    } catch (err: any) {
      console.error('[GenerateTrip Fail]:', err);
      setError(err.response?.data?.message || 'Itinerary generation encountered an error. Check server key configs.');
      setLoading(false);
    }
  };

  if (authLoading) return null;

  return (
    <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-4rem)] bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 py-10 px-4 sm:px-6">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-[10%] left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-200/20 dark:bg-indigo-900/10 blur-[100px]" />
        <div className="absolute bottom-[10%] right-[10%] w-[50%] h-[50%] rounded-full bg-purple-200/20 dark:bg-purple-900/10 blur-[100px]" />
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          /* Loading overlay screen */
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="relative z-10 max-w-lg w-full glass-panel border p-10 rounded-3xl shadow-xl flex flex-col items-center gap-6 text-center"
          >
            <div className="relative flex justify-center items-center w-20 h-20">
              <div className="absolute border-4 border-indigo-100 dark:border-indigo-950 rounded-full w-full h-full" />
              <div className="absolute border-4 border-t-indigo-600 border-r-indigo-600 rounded-full w-full h-full animate-spin" />
              <Compass className="absolute h-8 w-8 text-indigo-600 animate-spin-slow" />
            </div>

            <div>
              <h2 className="text-2xl font-bold font-display tracking-tight text-gradient animate-gradient">
                Co-Authoring Your Itinerary
              </h2>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">Generating via Gemini AI</p>
            </div>

            <div className="h-16 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={loadingFactIdx}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="text-slate-600 dark:text-slate-300 font-medium text-sm leading-relaxed max-w-sm"
                >
                  {loadingFacts[loadingFactIdx]}
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.div>
        ) : (
          /* Guided wizard container */
          <motion.div
            key="wizard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="relative z-10 max-w-xl w-full glass-panel border p-8 sm:p-10 rounded-3xl shadow-xl flex flex-col gap-6"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Step {step} of 4
              </span>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={`w-5 h-1 rounded-full ${
                      step >= i ? 'bg-indigo-600 dark:bg-indigo-400' : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  />
                ))}
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 dark:bg-red-950/30 dark:border-red-900/50 text-red-700 dark:text-red-300 p-3.5 rounded-2xl text-sm">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* STEP 1: Destination and dates */}
            {step === 1 && (
              <div className="flex flex-col gap-6">
                <div>
                  <h2 className="text-2xl font-bold font-display">Where would you like to explore?</h2>
                  <p className="text-slate-500 text-sm mt-1">Specify your target destination city or region.</p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Destination</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="e.g. Kyoto, Japan or Manali, India"
                      className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Start Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="date"
                        required
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl py-3.5 pl-11 pr-4 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">End Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="date"
                        required
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl py-3.5 pl-11 pr-4 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Travelers, Transport and budget */}
            {step === 2 && (
              <div className="flex flex-col gap-6">
                <div>
                  <h2 className="text-2xl font-bold font-display">Who's traveling & budget?</h2>
                  <p className="text-slate-500 text-sm mt-1">Specify group configurations and budget caps.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Travelers</label>
                    <select
                      value={travelers}
                      onChange={(e) => setTravelers(e.target.value)}
                      className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {travelersOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Transport Mode</label>
                    <select
                      value={transportation}
                      onChange={(e) => setTransportation(e.target.value)}
                      className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {transportOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Budget (INR)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="number"
                      required
                      min="1"
                      value={budgetLimit}
                      onChange={(e) => setBudgetLimit(e.target.value)}
                      placeholder="e.g. 35000"
                      className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Standards, adventure, diet, special requests */}
            {step === 3 && (
              <div className="flex flex-col gap-6">
                <div>
                  <h2 className="text-2xl font-bold font-display">Stays & Meal Standards</h2>
                  <p className="text-slate-500 text-sm mt-1">Specify lodging standards, diet rules and adventure bounds.</p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Accommodation</label>
                    <select
                      value={hotelType}
                      onChange={(e) => setHotelType(e.target.value)}
                      className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {hotelOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Adventure Appetite</label>
                    <select
                      value={adventureLevel}
                      onChange={(e) => setAdventureLevel(e.target.value)}
                      className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {adventureOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Dietary Needs</label>
                    <select
                      value={dietaryPreference}
                      onChange={(e) => setDietaryPreference(e.target.value)}
                      className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {dietOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Special Notes (Optional)</label>
                  <textarea
                    value={specialRequirements}
                    onChange={(e) => setSpecialRequirements(e.target.value)}
                    placeholder="e.g. Wheelchair accessible stays, travelling with an infant, request afternoon rests..."
                    rows={3}
                    className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                </div>
              </div>
            )}

            {/* STEP 4: Hobbies & Interests selection */}
            {step === 4 && (
              <div className="flex flex-col gap-6">
                <div>
                  <h2 className="text-2xl font-bold font-display">Pick Travel Hobbies</h2>
                  <p className="text-slate-500 text-sm mt-1">Select topics you want the AI itinerary activities to highlight.</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {interestsList.map((interest) => {
                    const isSelected = selectedInterests.includes(interest);
                    return (
                      <button
                        type="button"
                        key={interest}
                        onClick={() => toggleInterest(interest)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-semibold border hover:scale-[1.02] active:scale-[0.98] transition-all duration-100 flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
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
            )}

            {/* Form actions navigation */}
            <div className="flex justify-between items-center mt-4 pt-4 border-t dark:border-slate-800">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 px-4 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-all duration-150"
                >
                  <ArrowLeft className="h-4.5 w-4.5" />
                  Back
                </button>
              ) : (
                <div />
              )}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-2.5 rounded-xl shadow-md active:scale-[0.97] transition-all duration-150"
                >
                  Continue
                  <ArrowRight className="h-4.5 w-4.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold px-8 py-3 rounded-2xl shadow-lg active:scale-[0.97] transition-all duration-150"
                >
                  Generate Plan
                  <Sparkles className="h-4 w-4" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

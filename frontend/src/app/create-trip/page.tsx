'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Calendar, Users, Wallet, Car, Utensils, Hotel, Mountain, Sparkles, Mic, Loader2, ArrowRight, ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

export default function CreateTripWizard() {
  const router = useRouter();
  const { user } = useAuth();
  
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    budgetLimit: 50000,
    travelers: 'Couple',
    transportation: 'Flight & Local Transit',
    hotelType: 'Mid-Range',
    dietaryPreference: 'None',
    adventureLevel: 'Medium',
    interests: [] as string[],
    specialRequirements: ''
  });

  const updateForm = (key: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const toggleInterest = (interest: string) => {
    setFormData(prev => {
      if (prev.interests.includes(interest)) {
        return { ...prev, interests: prev.interests.filter(i => i !== interest) };
      }
      return { ...prev, interests: [...prev.interests, interest] };
    });
  };

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Your browser doesn't support Voice Input. Please use Chrome or Edge.");
      return;
    }
    
    setIsListening(true);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      updateForm('specialRequirements', formData.specialRequirements + ' ' + transcript);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleGenerate = async () => {
    if (!user) {
      // Redirect to login but save form data (simplified for this demo)
      router.push('/login?redirect=/create-trip');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await api.post('/trips', formData);
      if (response.data.success) {
        // Redirect to the newly generated trip page
        router.push(`/trip/${response.data.data._id}`);
      }
    } catch (error) {
      console.error('Failed to generate trip:', error);
      alert('Failed to generate trip. Please check your connection and try again.');
      setIsGenerating(false);
    }
  };

  const nextStep = () => setStep(s => Math.min(3, s + 1));
  const prevStep = () => setStep(s => Math.max(1, s - 1));

  // Animation variants
  const slideVariants = {
    enter: (direction: number) => ({ x: direction > 0 ? 500 : -500, opacity: 0 }),
    center: { zIndex: 1, x: 0, opacity: 1 },
    exit: (direction: number) => ({ zIndex: 0, x: direction < 0 ? 500 : -500, opacity: 0 })
  };

  return (
    <div className="min-h-[90vh] bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-3xl w-full">
        {/* Progress Bar */}
        <div className="mb-12">
          <div className="flex justify-between mb-4">
            <span className={`text-sm font-semibold ${step >= 1 ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>Destination & Dates</span>
            <span className={`text-sm font-semibold ${step >= 2 ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>Travel Style</span>
            <span className={`text-sm font-semibold ${step >= 3 ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>Preferences</span>
          </div>
          <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full"
              initial={{ width: '33%' }}
              animate={{ width: `${(step / 3) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Wizard Card */}
        <div className="glass-panel p-8 sm:p-12 rounded-3xl shadow-xl relative overflow-hidden border border-slate-200 dark:border-slate-800">
          
          <AnimatePresence mode="wait" custom={1}>
            {step === 1 && (
              <motion.div
                key="step1"
                custom={1}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="space-y-8"
              >
                <h2 className="text-3xl font-display font-bold mb-2">Where are we going?</h2>
                <p className="text-slate-500 dark:text-slate-400 mb-8">Tell us your dream destination and when you want to travel.</p>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 flex items-center gap-2"><MapPin className="h-4 w-4 text-indigo-500"/> Destination</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Paris, Tokyo, Bali..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      value={formData.destination}
                      onChange={e => updateForm('destination', e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2 flex items-center gap-2"><Calendar className="h-4 w-4 text-indigo-500"/> Start Date</label>
                      <input 
                        type="date" 
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                        value={formData.startDate}
                        onChange={e => updateForm('startDate', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2 flex items-center gap-2"><Calendar className="h-4 w-4 text-indigo-500"/> End Date</label>
                      <input 
                        type="date" 
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                        value={formData.endDate}
                        onChange={e => updateForm('endDate', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 flex justify-end">
                  <button 
                    onClick={nextStep}
                    disabled={!formData.destination || !formData.startDate || !formData.endDate}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next Step <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                custom={1}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="space-y-8"
              >
                <h2 className="text-3xl font-display font-bold mb-2">Travel Style</h2>
                <p className="text-slate-500 dark:text-slate-400 mb-8">Help us tailor the experience to your group and budget.</p>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 flex items-center gap-2"><Users className="h-4 w-4 text-indigo-500"/> Who's going?</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {['Solo', 'Couple', 'Family', 'Friends'].map(type => (
                        <button
                          key={type}
                          onClick={() => updateForm('travelers', type)}
                          className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${formData.travelers === type ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 shadow-sm' : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-300 text-slate-700 dark:text-slate-300'}`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="block text-sm font-medium flex items-center gap-2"><Wallet className="h-4 w-4 text-indigo-500"/> Total Budget Limit</label>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">{formData.budgetLimit.toLocaleString()}</span>
                    </div>
                    <input 
                      type="range" 
                      min="5000" max="500000" step="5000"
                      className="w-full accent-indigo-600"
                      value={formData.budgetLimit}
                      onChange={e => updateForm('budgetLimit', Number(e.target.value))}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 flex items-center gap-2"><Car className="h-4 w-4 text-indigo-500"/> Transportation Preference</label>
                    <select 
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      value={formData.transportation}
                      onChange={e => updateForm('transportation', e.target.value)}
                    >
                      <option>Flight & Local Transit</option>
                      <option>Train & Local Transit</option>
                      <option>Road Trip (Self Drive)</option>
                      <option>Private Cab</option>
                      <option>Public Transport Only (Budget)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-6 flex justify-between">
                  <button 
                    onClick={prevStep}
                    className="flex items-center gap-2 px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 rounded-xl font-medium transition-all"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button 
                    onClick={nextStep}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-all"
                  >
                    Next Step <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                custom={1}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="space-y-8"
              >
                <h2 className="text-3xl font-display font-bold mb-2">Final Touches</h2>
                <p className="text-slate-500 dark:text-slate-400 mb-8">Let's fine-tune the itinerary to match your exact vibe.</p>
                
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2 flex items-center gap-2"><Hotel className="h-4 w-4 text-indigo-500"/> Hotel Type</label>
                      <select 
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={formData.hotelType}
                        onChange={e => updateForm('hotelType', e.target.value)}
                      >
                        <option>Budget & Hostels</option>
                        <option>Mid-Range</option>
                        <option>Luxury</option>
                        <option>Boutique & Heritage</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2 flex items-center gap-2"><Utensils className="h-4 w-4 text-indigo-500"/> Food Preference</label>
                      <select 
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={formData.dietaryPreference}
                        onChange={e => updateForm('dietaryPreference', e.target.value)}
                      >
                        <option>No Restrictions</option>
                        <option>Vegetarian</option>
                        <option>Vegan</option>
                        <option>Halal</option>
                        <option>Gluten-Free</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 flex items-center gap-2"><Mountain className="h-4 w-4 text-indigo-500"/> Core Interests</label>
                    <div className="flex flex-wrap gap-2">
                      {['Culture & History', 'Nature & Scenery', 'Beaches', 'Nightlife', 'Shopping', 'Adventure Sports', 'Relaxation', 'Food Trails'].map(interest => (
                        <button
                          key={interest}
                          onClick={() => toggleInterest(interest)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${formData.interests.includes(interest) ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
                        >
                          {interest}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 flex items-center gap-2"><Mic className="h-4 w-4 text-indigo-500"/> Special Requests (Voice or Text)</label>
                    <div className="relative">
                      <textarea 
                        rows={3}
                        placeholder="e.g. I want to visit the Louvre on day 2. We need a wheelchair accessible hotel..."
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                        value={formData.specialRequirements}
                        onChange={e => updateForm('specialRequirements', e.target.value)}
                      />
                      <button 
                        onClick={handleVoiceInput}
                        className={`absolute bottom-3 right-3 p-2 rounded-full ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'} transition-colors`}
                        title="Use Voice Input"
                      >
                        <Mic className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-6 flex justify-between">
                  <button 
                    onClick={prevStep}
                    className="flex items-center gap-2 px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 rounded-xl font-medium transition-all"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button 
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-70"
                  >
                    {isGenerating ? (
                      <><Loader2 className="h-5 w-5 animate-spin" /> Generating Magic...</>
                    ) : (
                      <><Sparkles className="h-5 w-5" /> Generate Trip</>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

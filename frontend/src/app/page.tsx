'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Map, Plane, Compass, Sparkles, CheckCircle, ArrowRight, ShieldCheck, Heart } from 'lucide-react';

export default function LandingPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 50 } }
  };

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-20 pb-32 px-4 sm:px-6 lg:px-8">
        {/* Background decorative elements */}
        <div className="absolute top-0 inset-x-0 h-full overflow-hidden z-0">
          <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-500/20 blur-[120px]" />
          <div className="absolute top-[20%] -right-[10%] w-[40%] h-[40%] rounded-full bg-pink-500/20 blur-[120px]" />
        </div>

        <motion.div 
          className="relative z-10 text-center max-w-5xl mx-auto"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-medium text-sm mb-8">
            <Sparkles className="h-4 w-4" />
            <span>AI-Powered Travel Architecture</span>
          </motion.div>
          
          <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-display font-extrabold tracking-tight mb-8">
            Plan your dream trip in <br className="hidden md:block" />
            <span className="text-gradient">seconds, not weeks.</span>
          </motion.h1>
          
          <motion.p variants={itemVariants} className="text-lg md:text-xl text-slate-600 dark:text-slate-300 mb-10 max-w-2xl mx-auto leading-relaxed">
            Tell us where you want to go, your budget, and your vibe. Our AI builds a highly personalized, complete day-wise itinerary instantly.
          </motion.p>
          
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/create-trip" 
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-semibold text-lg shadow-xl shadow-indigo-600/30 hover:scale-105 transition-all duration-200"
            >
              Start Planning Free <ArrowRight className="h-5 w-5" />
            </Link>
            <Link 
              href="#how-it-works" 
              className="inline-flex items-center justify-center px-8 py-4 glass-panel border-slate-200 dark:border-slate-800 rounded-2xl font-semibold text-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200"
            >
              See How It Works
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-slate-50 dark:bg-slate-900 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">Everything you need for the perfect trip</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">Stop juggling dozens of tabs. We combine flights, hotels, routing, and budgeting into one intelligent dashboard.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Map, title: 'Smart Day-wise Routing', desc: 'Optimized geographical routing so you spend less time in transit and more time exploring.' },
              { icon: ShieldCheck, title: 'Budget Optimizer', desc: 'Real-time cost tracking and estimations tailored precisely to your selected budget limit.' },
              { icon: Compass, title: 'Local Secrets', desc: 'Discover hidden gems and local favorites that standard travel guides miss out on.' }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -5 }}
                className="glass-panel p-8 rounded-3xl"
              >
                <div className="h-12 w-12 rounded-2xl bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mb-6">
                  <feature.icon className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-5xl font-display font-bold mb-6">How RoamAI Works</h2>
              <p className="text-slate-600 dark:text-slate-400 mb-8 text-lg">Three simple steps to your next unforgettable journey.</p>
              
              <div className="space-y-8">
                {[
                  { step: 1, title: 'Describe Your Trip', desc: 'Enter your destination, dates, budget, and select your specific interests and dietary needs.' },
                  { step: 2, title: 'AI Architect Magic', desc: 'Our advanced models fetch live data, compute routes, and curate hotel and dining experiences.' },
                  { step: 3, title: 'Review & Travel', desc: 'Get a beautiful interactive dashboard. Edit expenses, share with friends, or download as PDF.' }
                ].map((item) => (
                  <div key={item.step} className="flex gap-4">
                    <div className="flex-shrink-0 mt-1 h-10 w-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-600/30">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2">{item.title}</h4>
                      <p className="text-slate-600 dark:text-slate-400">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-[2.5rem] transform rotate-3 scale-[1.02] opacity-20 blur-xl" />
              <div className="glass-panel-heavy p-2 rounded-[2.5rem] relative shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80" 
                  alt="Travel App Preview" 
                  className="rounded-[2rem] w-full h-[500px] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">Simple, transparent pricing</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">Start planning for free, upgrade when you need advanced features.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Tier */}
            <div className="glass-panel p-8 rounded-3xl border border-slate-200 dark:border-slate-800">
              <h3 className="text-2xl font-bold mb-2">Basic Wanderer</h3>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-5xl font-bold">$0</span>
                <span className="text-slate-500 dark:text-slate-400">/ forever</span>
              </div>
              <ul className="space-y-4 mb-8">
                {['3 AI Trips per month', 'Basic day-wise itinerary', 'Standard hotel recommendations', 'Export to PDF'].map((feat, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-indigo-500" />
                    <span className="text-slate-600 dark:text-slate-300">{feat}</span>
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="block w-full py-4 text-center rounded-xl glass-panel border font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                Start for Free
              </Link>
            </div>

            {/* Pro Tier */}
            <div className="relative p-8 rounded-3xl bg-slate-900 dark:bg-indigo-950 border border-indigo-500 text-white shadow-2xl shadow-indigo-500/20 transform md:-translate-y-4">
              <div className="absolute top-0 right-8 transform -translate-y-1/2 bg-indigo-500 text-white px-3 py-1 rounded-full text-sm font-bold tracking-wide uppercase">
                Most Popular
              </div>
              <h3 className="text-2xl font-bold mb-2">Pro Explorer</h3>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-5xl font-bold">$12</span>
                <span className="text-indigo-200">/ month</span>
              </div>
              <ul className="space-y-4 mb-8">
                {['Unlimited AI Trips', 'Interactive AI Chat Assistant', 'Live Flight & Hotel Links', 'Advanced Expense Tracking', 'Collaborative planning'].map((feat, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-indigo-400" />
                    <span className="text-slate-200">{feat}</span>
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="block w-full py-4 text-center rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold transition-colors">
                Upgrade to Pro
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

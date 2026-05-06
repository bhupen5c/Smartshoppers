/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import ShoppingList from './components/ShoppingList';
import PlanDashboard from './components/PlanDashboard';
import PlanDetail from './components/PlanDetail';
import { ShoppingItem, ShoppingPlan } from './types';
import { generateShoppingStrategies } from './services/geminiService';
import { ShoppingBag, ChevronRight, Sparkles, Loader2, ArrowLeft, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [plans, setPlans] = useState<ShoppingPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<ShoppingPlan | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [view, setView] = useState<'input' | 'plans' | 'detail'>('input');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationName, setLocationName] = useState<string>('Detecting location...');

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ lat: latitude, lng: longitude });
          setLocationName(`${latitude.toFixed(2)}, ${longitude.toFixed(2)}`);
          
          // Basic heuristic for display
          if (latitude < -33 && latitude > -34) setLocationName("Sydney Area, NSW");
          else if (latitude < -37 && latitude > -38) setLocationName("Melbourne Area, VIC");
          else if (latitude < -27 && latitude > -28) setLocationName("Brisbane Area, QLD");
        },
        (error) => {
          console.error("Location error:", error);
          setLocationName("Australia (Generic)");
        }
      );
    }
  }, []);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const result = await generateShoppingStrategies(items, location || undefined);
      setPlans(result);
      setView('plans');
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectPlan = (plan: ShoppingPlan) => {
    setSelectedPlan(plan);
    setView('detail');
  };

  return (
    <div className="min-h-screen bg-sage-bg text-sage-ink font-sans selection:bg-sage-accent/20">
      {/* Decorative Label */}
      <div className="hidden lg:block absolute top-10 right-10 text-[10px] tracking-[0.3em] uppercase opacity-40 font-bold vertical-text rotate-180 select-none">
        Established 2024 / Shopping Efficiency v1.02
      </div>

      {/* Navigation */}
      <nav className="h-24 border-b border-sage-border bg-transparent sticky top-0 z-50 flex items-center justify-between px-12">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black tracking-tighter uppercase">Procura</span>
          <span className="w-2 h-2 bg-sage-accent rounded-full"></span>
        </div>
        
        <div className="hidden md:flex items-center gap-12 text-[10px] font-bold tracking-[0.2em] uppercase">
          <button 
            onClick={() => setView('input')}
            className={`${view === 'input' ? 'text-sage-accent' : 'opacity-50 hover:opacity-100'} transition-all`}
          >
            Smart Plan
          </button>
          <button className="opacity-50 hover:opacity-100 transition-all">Inventory</button>
          <button className="opacity-50 hover:opacity-100 transition-all">Discovery</button>
        </div>

        <div className="hidden sm:flex items-center gap-2 px-4 py-2 border border-sage-ink rounded-full text-[10px] font-bold uppercase tracking-widest">
          <div className={`w-1.5 h-1.5 rounded-full ${location ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`}></div>
          <span>{locationName}</span>
        </div>
      </nav>

      <main className="pb-24">
        <AnimatePresence mode="wait">
          {view === 'input' && (
            <motion.div
              key="input"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-6xl mx-auto px-12"
            >
              <section className="py-20 flex flex-col md:flex-row items-end justify-between gap-16">
                <div className="flex-1 space-y-8">
                  <h1 className="text-7xl md:text-8xl font-serif italic tracking-tight leading-[0.85]">
                    The Smart <br /> 
                    <span className="text-sage-accent">Plan.</span>
                  </h1>
                  <p className="text-lg text-sage-ink/60 max-w-sm font-medium leading-relaxed">
                    Optimised shopping trajectories for the Australian market. Value, speed, and local brand discovery combined.
                  </p>
                </div>
                <div className="w-full md:w-[280px] p-8 bg-sage-surface rounded-[40px] italic text-xs leading-relaxed opacity-70 border border-sage-border">
                  "Efficiency is not just about speed; it's about making choices that align with your lifestyle and local economy."
                </div>
              </section>

              <ShoppingList items={items} setItems={setItems} />

              <div className="mt-16 flex justify-center">
                <button
                  onClick={handleGenerate}
                  disabled={items.length === 0 || isGenerating}
                  className="group relative inline-flex items-center gap-4 bg-sage-ink text-sage-bg px-12 py-5 rounded-full font-bold text-xs uppercase tracking-[0.2em] hover:bg-sage-accent transition-all disabled:opacity-20 disabled:cursor-not-allowed shadow-xl"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing Strategy</span>
                    </>
                  ) : (
                    <>
                      <span>Generate Roadmap</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {view === 'plans' && (
            <motion.div
              key="plans"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-12"
            >
              <div className="max-w-6xl mx-auto px-12 flex items-end justify-between mb-16">
                <div>
                  <button 
                    onClick={() => setView('input')} 
                    className="text-sage-accent hover:underline text-[10px] font-bold uppercase tracking-widest mb-4 flex items-center gap-2"
                  >
                    <ArrowLeft className="w-3 h-3" /> Edit Manifest
                  </button>
                  <h1 className="text-6xl font-serif italic tracking-tight">Available Strategies</h1>
                </div>
                <div className="text-right hidden sm:block">
                  <span className="block text-[10px] uppercase tracking-widest opacity-40 mb-1 font-bold">Generated Routes</span>
                  <span className="text-3xl font-light text-sage-accent">02 Paths</span>
                </div>
              </div>
              <PlanDashboard plans={plans} onSelectPlan={handleSelectPlan} />
            </motion.div>
          )}

          {view === 'detail' && selectedPlan && (
            <motion.div
              key="detail"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <PlanDetail 
                plan={selectedPlan} 
                onBack={() => setView('plans')} 
                userLocation={location || undefined}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Branding */}
      <footer className="mt-auto h-24 px-12 border-t border-sage-border flex items-center justify-between text-[10px] uppercase tracking-[0.2em] opacity-40 font-bold">
        <div className="flex gap-12">
          <span>Optimizing for Cost & Quality</span>
          <span className="hidden sm:inline">Privacy Focus</span>
        </div>
        <div className="flex gap-12">
          <span>Support</span>
          <span>© 2024 PROCURA INC.</span>
        </div>
      </footer>
    </div>
  );
}

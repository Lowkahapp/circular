/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Kitchen, Profile } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Star, Trophy, Flame, Heart, Award, ArrowUp, Send, Check } from 'lucide-react';

interface TopRatedKitchensProps {
  onOpenBio: (kitchen: Kitchen) => void;
}

export default function TopRatedKitchens({ onOpenBio }: TopRatedKitchensProps) {
  const { kitchens, profiles, orders, batches, meals, currentMetro } = useApp();
  const [boardScope, setBoardScope] = useState<'metro' | 'national'>('metro');
  
  // Localized state for Cheers & Compliments to support real-time interaction
  const [cheerCounts, setCheerCounts] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('lowkah_kitchen_cheers');
    if (saved) return JSON.parse(saved);
    // Baseline seed cheers count (reviews times ~5 + random factor for organic look)
    const base: Record<string, number> = {};
    kitchens.forEach(k => {
      base[k.id] = (k.reviews_count || 50) * 4 + Math.floor(Math.random() * 32);
    });
    return base;
  });

  const [chefCompliments, setChefCompliments] = useState<Record<string, string[]>>(() => {
    const saved = localStorage.getItem('lowkah_kitchen_compliments');
    if (saved) return JSON.parse(saved);
    // Baseline preset compliments for starting competition feel
    return {
      'k-1': ['Master of Masalas 🌶️', 'Pure Heritage 🏡'],
      'k-2': ['Flavor Alchemist 🧪', 'Authentic Mustard 🐟'],
      'k-3': ['Satvik Purity 🍃', 'Kathiawadi King 👑'],
      'k-4': ['Healing Wholesome 🥗', 'Zero Preservatives 🚫'],
      'k-5': ['Filter Coffee Champion ☕', 'Generational Secret 🤫'],
      'k-6': ['Nizam’s Pride 👑', 'Dum Specialist 🔥'],
    };
  });

  // Animation anchor for individual clicked sparks
  const [activeCheerEffect, setActiveCheerEffect] = useState<string | null>(null);
  const [activeComplimentModal, setActiveComplimentModal] = useState<string | null>(null);

  // Synchronize dynamic cheers & compliments with local storage
  useEffect(() => {
    localStorage.setItem('lowkah_kitchen_cheers', JSON.stringify(cheerCounts));
  }, [cheerCounts]);

  useEffect(() => {
    localStorage.setItem('lowkah_kitchen_compliments', JSON.stringify(chefCompliments));
  }, [chefCompliments]);

  // Compute completed orders based on reviews + any session orders completed
  const getCompletedOrdersCount = (kitchenId: string) => {
    const kitchen = kitchens.find(k => k.id === kitchenId);
    const baseCount = kitchen?.reviews_count || 12;
    
    // Find all matching orders under this kitchen's meals in this session
    const kitchenMeals = meals.filter(m => m.kitchen_id === kitchenId);
    const mealIds = kitchenMeals.map(m => m.id);
    
    const sessionOrdersCount = orders.filter(order => {
      const batch = batches.find(b => b.id === order.batch_id);
      return batch && mealIds.includes(batch.meal_id);
    }).reduce((sum, order) => sum + order.quantity, 0);

    // Dynamic completed orders estimate (typically 1.35x reviews + new purchases)
    return Math.ceil(baseCount * 1.35) + sessionOrdersCount;
  };

  // Process and sort kitchens for leaderboard
  const processedLeaderboard = kitchens
    .map(kitchen => {
      const chefProfile = profiles.find(p => p.id === kitchen.chef_id);
      const rating = kitchen.rating || 4.5;
      const completedOrders = getCompletedOrdersCount(kitchen.id);
      const cheers = cheerCounts[kitchen.id] || 0;
      
      // Calculate a competitive score formula: (Rating * 150) + Completed Orders + (Cheers * 0.5)
      const rankScore = (rating * 150) + completedOrders + (cheers * 0.5);

      return {
        kitchen,
        chefName: chefProfile ? chefProfile.full_name : 'Expert Homemaker',
        avatarUrl: chefProfile?.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
        completedOrders,
        rating,
        cheers,
        rankScore,
        compliments: chefCompliments[kitchen.id] || []
      };
    })
    // Filter based on scoop toggle
    .filter(item => {
      if (boardScope === 'metro') {
        return item.kitchen.metro === currentMetro && item.kitchen.is_active;
      }
      return item.kitchen.is_active; // national list of all active kitchens
    })
    // Sort according to competition score descending
    .sort((a, b) => b.rankScore - a.rankScore);

  const handleCheer = (kitchenId: string) => {
    setCheerCounts(prev => ({
      ...prev,
      [kitchenId]: (prev[kitchenId] || 0) + 1
    }));
    setActiveCheerEffect(kitchenId);
    setTimeout(() => {
      setActiveCheerEffect(null);
    }, 800);
  };

  const handleSendCompliment = (kitchenId: string, compliment: string) => {
    setChefCompliments(prev => {
      const existing = prev[kitchenId] || [];
      if (existing.includes(compliment)) return prev;
      return {
        ...prev,
        [kitchenId]: [...existing, compliment].slice(-4) // Keep only last 4 badges
      };
    });
    setActiveComplimentModal(null);
  };

  const getRankBadge = (idx: number) => {
    switch (idx) {
      case 0:
        return {
          title: 'Champion Hearth 🏆',
          color: 'bg-amber-100 text-amber-900 border-amber-300',
          indicator: '🥇'
        };
      case 1:
        return {
          title: 'Silver Scribe 🥈',
          color: 'bg-slate-100 text-slate-800 border-slate-300',
          indicator: '🥈'
        };
      case 2:
        return {
          title: 'Bronze Kiln 🥉',
          color: 'bg-orange-50 text-orange-950 border-orange-200',
          indicator: '🥉'
        };
      default:
        return {
          title: `Rising Star #${idx + 1}`,
          color: 'bg-brand-cream text-brand-charcoal border-brand-sand',
          indicator: `#${idx + 1}`
        };
    }
  };

  const complimentPresets = [
    'Master of Masalas 🌶️',
    'Homestyle Hero 🏡',
    'Satvik Purity 🍃',
    'Amazing Presentation 🎨',
    'Generational Secret 🤫',
    'Spiciness Perfect 🌶️',
    'Grandma’s Flavor 👵',
    'Cleanest Kitchen ✨'
  ];

  return (
    <div className="bg-white rounded-3xl p-5 md:p-6 border border-brand-sand shadow-xs space-y-4" id="community-leaderboard-section">
      {/* Competiton Heading and Toggles */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-sand/50 pb-4">
        <div className="space-y-1">
          <h3 className="text-base font-black font-serif text-brand-green flex items-center gap-2">
            <Trophy className="w-5 h-5 text-brand-ochre fill-brand-ochre" /> Community Kitchen Leaderboard
          </h3>
          <p className="text-[10px] sm:text-xs text-brand-charcoal/50 font-medium">
            Discover the neighborhood’s champion chefs ranking by meals prepared, ratings, and peer compliments.
          </p>
        </div>

        {/* Local vs National Scope Segment Control */}
        <div className="bg-brand-cream/80 border border-brand-sand p-1 rounded-2xl flex items-center self-start sm:self-auto gap-0.5">
          <button
            onClick={() => setBoardScope('metro')}
            className={`text-[10px] font-black uppercase tracking-wider px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
              boardScope === 'metro'
                ? 'bg-brand-green text-brand-cream shadow-xs'
                : 'text-brand-charcoal/50 hover:text-brand-charcoal'
            }`}
          >
            📍 {currentMetro}
          </button>
          <button
            onClick={() => setBoardScope('national')}
            className={`text-[10px] font-black uppercase tracking-wider px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
              boardScope === 'national'
                ? 'bg-brand-green text-brand-cream shadow-xs'
                : 'text-brand-charcoal/50 hover:text-brand-charcoal'
            }`}
          >
            🇮🇳 India Wide
          </button>
        </div>
      </div>

      {processedLeaderboard.length === 0 ? (
        <div className="bg-brand-cream/30 border border-dashed border-brand-sand rounded-2xl p-8 py-12 text-center">
          <p className="text-xs text-brand-charcoal/40 font-bold">
            No active kitchens recorded in {currentMetro} yet. Switch to National view to see top chefs!
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {processedLeaderboard.map((item, index) => {
            const badge = getRankBadge(index);
            const isLocal = item.kitchen.metro === currentMetro;
            
            return (
              <div
                key={item.kitchen.id}
                className={`relative group bg-white border rounded-2.5xl p-4 transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-xs ${
                  index === 0 
                    ? 'border-brand-ochre/30 bg-gradient-to-r from-amber-50/15 via-white to-white' 
                    : 'border-brand-sand/60'
                }`}
                id={`leaderboard-kitchen-row-${item.kitchen.id}`}
              >
                {/* Score ranking column / badge */}
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 shrink-0 border rounded-full flex items-center justify-center font-black text-xs ${badge.color}`}>
                    {badge.indicator}
                  </div>

                  <div className="flex items-center gap-3">
                    <img
                      src={item.avatarUrl}
                      alt={item.chefName}
                      className="w-12 h-12 rounded-2xl object-cover shrink-0 border border-brand-sand/55 shadow-2xs"
                      referrerPolicy="no-referrer"
                    />
                    
                    <div className="text-left space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 leading-none">
                        <h4 className="text-xs font-black text-brand-charcoal hover:text-brand-green cursor-pointer" onClick={() => onOpenBio(item.kitchen)}>
                          {item.kitchen.kitchen_name}
                        </h4>
                        
                        {/* FSSAI Registration badge */}
                        {item.kitchen.fssai_status === 'verified' && (
                          <span 
                            title="FSSAI Verified Kitchen"
                            className="bg-emerald-50 text-emerald-800 text-[8px] font-black uppercase px-1.5 py-0.5 rounded-md border border-emerald-200"
                          >
                            ✓ FSSAI
                          </span>
                        )}

                        {!isLocal && (
                          <span className="bg-brand-cream text-brand-charcoal/50 text-[8px] font-black uppercase px-1 rounded">
                            {item.kitchen.metro}
                          </span>
                        )}
                      </div>

                      <p className="text-[10px] text-brand-charcoal/45 font-bold">
                        Chef {item.chefName}
                      </p>

                      {/* Display Badges Of Sent Compliments */}
                      {item.compliments.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.compliments.map((badgeText, bIdx) => (
                            <span 
                              key={bIdx} 
                              className="text-[8px] font-black uppercase tracking-tight bg-brand-green-pale text-brand-green border border-brand-green/15 px-1.5 py-0.5 rounded-md animate-in zoom-in-75 duration-150 leading-none select-none"
                            >
                              🎖️ {badgeText}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Performance stats column */}
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 md:justify-end text-left sm:text-right">
                  {/* Rating Info */}
                  <div className="bg-brand-cream/45 border border-brand-sand/65 rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 shrink-0 select-none">
                    <Star className="w-4.5 h-4.5 text-brand-ochre fill-brand-ochre shrink-0" />
                    <div>
                      <p className="text-xs font-black text-brand-charcoal leading-none">
                        {item.rating.toFixed(1)}
                      </p>
                      <p className="text-[8px] text-brand-charcoal/40 font-bold leading-none mt-0.5">
                        {item.kitchen.reviews_count || 12} reviews
                      </p>
                    </div>
                  </div>

                  {/* Meals Served */}
                  <div className="bg-brand-cream/45 border border-brand-sand/65 rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 shrink-0 select-none">
                    <Flame className="w-4.5 h-4.5 text-brand-terracotta fill-brand-terracotta shrink-0 animate-pulse" />
                    <div>
                      <p className="text-xs font-black text-brand-charcoal leading-none">
                        {item.completedOrders}+
                      </p>
                      <p className="text-[8px] text-brand-charcoal/40 font-bold leading-none mt-0.5">
                        orders served
                      </p>
                    </div>
                  </div>

                  {/* interactive Cheers */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleCheer(item.kitchen.id)}
                      className="relative bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/40 p-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 group/btn"
                      title="Cheer for this Chef!"
                      id={`cheer-btn-${item.kitchen.id}`}
                    >
                      <Heart className={`w-3.5 h-3.5 fill-rose-100 group-hover/btn:fill-rose-500 transition-all ${activeCheerEffect === item.kitchen.id ? 'scale-150 animate-bounce' : 'scale-100'}`} />
                      <span className="text-[10px] font-black font-mono">
                        {item.cheers.toLocaleString()}
                      </span>

                      {/* Spark / Rising arrow effect on click */}
                      <AnimatePresence>
                        {activeCheerEffect === item.kitchen.id && (
                          <motion.span
                            initial={{ opacity: 1, y: 0, scale: 0.8 }}
                            animate={{ opacity: 0, y: -24, scale: 1.2 }}
                            exit={{ opacity: 0 }}
                            className="absolute -top-3 left-1/2 -translate-x-1/2 text-[9px] font-black text-rose-600 pointer-events-none select-none flex items-center gap-0.5"
                          >
                            <ArrowUp className="w-2.5 h-2.5 stroke-[4px]" /> +1
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>

                    {/* Send Compliment Badge button */}
                    <button
                      onClick={() => setActiveComplimentModal(item.kitchen.id)}
                      className="bg-brand-green/5 hover:bg-brand-green/10 text-brand-green border border-brand-green/20 p-2 rounded-xl transition cursor-pointer flex items-center gap-1"
                      title="Award Compliment Badge"
                      id={`compliment-btn-${item.kitchen.id}`}
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span className="text-[9px] font-black uppercase tracking-wider hidden sm:inline">Compliment</span>
                    </button>
                  </div>

                  {/* Explore/Order Deep Link */}
                  {isLocal ? (
                    <button
                      onClick={() => onOpenBio(item.kitchen)}
                      className="bg-brand-green text-brand-cream hover:bg-brand-green-hover px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wide leading-none transition shrink-0 md:ml-2 cursor-pointer"
                    >
                      Explore Menu →
                    </button>
                  ) : (
                    <button
                      disabled
                      className="bg-brand-sand/50 text-brand-charcoal/30 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wide leading-none shrink-0 md:ml-2 cursor-not-allowed"
                      title="This kitchen is in another city."
                    >
                      Out of City
                    </button>
                  )}
                </div>

                {/* Sub-Modal / Popover for compliment templates */}
                <AnimatePresence>
                  {activeComplimentModal === item.kitchen.id && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="absolute inset-0 bg-white/95 backdrop-blur-xs z-10 rounded-2.5xl p-4 flex flex-col justify-center space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase text-brand-green flex items-center gap-1">
                          <Award className="w-4 h-4 text-brand-ochre fill-brand-ochre" /> Award Compliment Badge to {item.kitchen.kitchen_name}
                        </span>
                        <button 
                          onClick={() => setActiveComplimentModal(null)}
                          className="text-xs font-bold text-brand-charcoal/40 hover:text-brand-charcoal cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {complimentPresets.map((compliment, cIdx) => {
                          const alreadyHas = item.compliments.includes(compliment);
                          return (
                            <button
                              key={cIdx}
                              disabled={alreadyHas}
                              onClick={() => handleSendCompliment(item.kitchen.id, compliment)}
                              className={`p-2 rounded-xl text-[10px] font-bold text-center border transition-all truncate flex items-center justify-center gap-1 ${
                                alreadyHas
                                  ? 'bg-brand-sand/30 border-brand-sand text-brand-charcoal/30 cursor-not-allowed'
                                  : 'bg-brand-cream/40 border-brand-sand hover:border-brand-green hover:bg-white cursor-pointer active:scale-95'
                              }`}
                            >
                              {alreadyHas && <Check className="w-3 h-3 text-brand-green shrink-0" />}
                              {compliment}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { RecipeStory, Kitchen } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, X, ChevronLeft, ChevronRight, Sparkles, ChefHat, ShoppingCart, Loader2 } from 'lucide-react';

export default function RecipeStoryFeed() {
  const { stories, kitchens, currentMetro, addToCart, profiles, meals } = useApp();
  const [activeStoryIdx, setActiveStoryIdx] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastTimeRef = useRef<number>(Date.now());
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Filter stories corresponding to kitchens in the current metro first
  const activeMetroStories = stories.filter(story => {
    const kitchen = kitchens.find(k => k.chef_id === story.chef_id);
    return kitchen && kitchen.is_active && kitchen.metro === currentMetro;
  });

  // If active metro has zero stories, use all stories so the feed is never sterile
  const displayStories = activeMetroStories.length > 0 ? activeMetroStories : stories;

  // Handle auto-advancing and progress calculation
  useEffect(() => {
    if (activeStoryIdx === null) {
      setProgress(0);
      return;
    }

    if (!isPlaying) {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
      return;
    }

    const currentStory = displayStories[activeStoryIdx];
    const durationMs = (currentStory?.duration_sec || 15) * 1000;
    const intervalMs = 100; // tick every 100ms
    lastTimeRef.current = Date.now();

    progressTimerRef.current = setInterval(() => {
      setProgress(prev => {
        const nextProgress = prev + (intervalMs / durationMs) * 100;
        if (nextProgress >= 100) {
          // Go to next story or close if last
          if (activeStoryIdx < displayStories.length - 1) {
            setActiveStoryIdx(activeStoryIdx + 1);
            return 0;
          } else {
            setActiveStoryIdx(null);
            return 0;
          }
        }
        return nextProgress;
      });
    }, intervalMs);

    return () => {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
    };
  }, [activeStoryIdx, isPlaying, displayStories]);

  // Synchronize playing states with video tag
  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying, activeStoryIdx]);

  const handleOpenStory = (index: number) => {
    setActiveStoryIdx(index);
    setIsPlaying(true);
    setProgress(0);
  };

  const handleCloseStory = () => {
    setActiveStoryIdx(null);
    setIsPlaying(false);
  };

  const handlePrevStory = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (activeStoryIdx !== null && activeStoryIdx > 0) {
      setActiveStoryIdx(activeStoryIdx - 1);
      setProgress(0);
      setIsPlaying(true);
    }
  };

  const handleNextStory = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (activeStoryIdx !== null) {
      if (activeStoryIdx < displayStories.length - 1) {
        setActiveStoryIdx(activeStoryIdx + 1);
        setProgress(0);
        setIsPlaying(true);
      } else {
        handleCloseStory();
      }
    }
  };

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleAddToCartFromStory = (story: RecipeStory, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!story.meal_id) return;
    
    const kitchen = kitchens.find(k => k.chef_id === story.chef_id);
    if (kitchen) {
      addToCart(story.meal_id, kitchen.id);
      
      // Temporary animation state
      const btn = e.currentTarget;
      const originalText = btn.innerHTML;
      btn.innerHTML = `<span class="flex items-center gap-1">🟢 Added to Cart!</span>`;
      btn.classList.add('bg-emerald-600');
      
      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.classList.remove('bg-emerald-600');
      }, 1500);
    }
  };

  if (displayStories.length === 0) return null;

  return (
    <div className="space-y-3" id="recipe-stories-container">
      {/* Horizontal Story Bubble Feed Header */}
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm font-black font-serif text-brand-green flex items-center gap-1.5 uppercase tracking-wide">
          <Sparkles className="w-4 h-4 text-brand-ochre fill-brand-ochre animate-pulse" /> Live Kitchen process stories
        </h3>
        <span className="text-[10px] font-mono text-brand-charcoal/40 bg-brand-cream border border-brand-sand/55 px-2 py-0.5 rounded-lg select-none">
          30s clips
        </span>
      </div>

      {/* Grid horizontal flex for stories */}
      <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-none snap-x mask-right">
        {displayStories.map((story, index) => {
          const kitchen = kitchens.find(k => k.chef_id === story.chef_id);
          const activeMetroMatch = kitchen?.metro === currentMetro;
          
          return (
            <button
              key={story.id}
              onClick={() => handleOpenStory(index)}
              className="flex flex-col items-center gap-1.5 focus:outline-none cursor-pointer shrink-0 snap-start py-1"
              id={`story-bubble-${story.id}`}
            >
              <div className="relative">
                {/* Rainbow/Green gradient story ring */}
                <div className={`absolute -inset-[3px] rounded-full p-[2.5px] transition-all duration-300 ${
                  activeStoryIdx === index 
                    ? 'bg-brand-charcoal/20' 
                    : 'bg-gradient-to-tr from-brand-ochre via-brand-terracotta to-brand-green animate-gradient scale-100 hover:scale-105'
                }`}>
                  <div className="bg-white rounded-full p-[2px]">
                    <img
                      src={story.chef_avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150'}
                      alt={story.chef_name}
                      className="w-14 h-14 rounded-full object-cover border border-brand-sand/50 shadow-xs"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
                
                {/* Live process badge */}
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-brand-green text-brand-cream text-[8px] font-black uppercase px-2 py-0.5 rounded-full border border-white tracking-widest shadow-2xs select-none leading-none scale-90">
                  Live
                </span>
              </div>
              
              <div className="mt-1 text-center">
                <p className="text-[11px] font-black text-brand-charcoal leading-tight max-w-[76px] truncate">
                  {story.chef_name}
                </p>
                <p className="text-[9px] font-semibold text-brand-green truncate max-w-[76px] leading-tight">
                  {kitchen?.kitchen_name || 'Home Kitchen'}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Story Video Presentation View Overlay Modal */}
      <AnimatePresence>
        {activeStoryIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 backdrop-blur-sm z-50 flex items-center justify-center p-0 sm:p-4 touch-none"
            onClick={handleCloseStory}
            id="recipe-story-modal-player"
          >
            {/* Main story panel */}
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 26, stiffness: 210 }}
              className="relative w-full h-full sm:h-[80vh] sm:max-h-[750px] sm:max-w-[420px] bg-black sm:rounded-3xl overflow-hidden flex flex-col justify-between shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top progress indicator blocks */}
              <div className="absolute top-0 left-0 right-0 p-3 z-20 space-y-3 bg-gradient-to-b from-black/80 via-black/40 to-transparent">
                {/* Visual ticking segment */}
                <div className="flex gap-1.5 w-full">
                  {displayStories.map((_, idx) => (
                    <div key={idx} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-cream transition-all duration-100 ease-out"
                        style={{
                          width: `${
                            idx < activeStoryIdx
                              ? 100
                              : idx === activeStoryIdx
                              ? progress
                              : 0
                          }%`
                        }}
                      />
                    </div>
                  ))}
                </div>

                {/* Chef banner row inside story */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-left">
                    <img
                      src={displayStories[activeStoryIdx].chef_avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150'}
                      alt={displayStories[activeStoryIdx].chef_name}
                      className="w-10 h-10 rounded-full object-cover border border-white/20 shadow-sm"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h4 className="text-xs font-black text-white leading-tight flex items-center gap-1">
                        <ChefHat className="w-3 h-3 text-brand-ochre shrink-0" /> {displayStories[activeStoryIdx].chef_name}
                      </h4>
                      <p className="text-[10px] text-brand-cream/80 leading-none truncate max-w-[150px]">
                        {displayStories[activeStoryIdx].kitchen_name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Play/Pause control */}
                    <button
                      onClick={handleTogglePlay}
                      className="text-white hover:text-brand-cream/90 bg-white/10 hover:bg-white/20 p-2 rounded-full transition cursor-pointer"
                      title={isPlaying ? 'Pause Story' : 'Play Story'}
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>

                    {/* Exit/Close cross */}
                    <button
                      onClick={handleCloseStory}
                      className="text-white hover:text-brand-cream/90 bg-white/10 hover:bg-white/20 p-2 rounded-full transition cursor-pointer"
                      id="close-story-button"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Looping Content Area */}
              <div className="flex-1 w-full h-full relative flex items-center justify-center bg-zinc-950">
                <video
                  ref={videoRef}
                  src={displayStories[activeStoryIdx].video_url}
                  poster="https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600"
                  loop
                  muted
                  playsInline
                  autoPlay
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onClick={handleTogglePlay}
                />

                {/* Left/Right swipe indicators for accessibility and desktop comfort */}
                <button
                  onClick={handlePrevStory}
                  disabled={activeStoryIdx === 0}
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/45 p-2 rounded-full text-white/70 hover:text-white hover:bg-black/60 transition disabled:opacity-0 disabled:cursor-not-allowed cursor-pointer z-10"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  onClick={handleNextStory}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/45 p-2 rounded-full text-white/70 hover:text-white hover:bg-black/60 transition cursor-pointer z-10"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Bottom Caption & Add to Cart Action Callouts */}
              <div className="p-4 pt-8 bg-gradient-to-t from-black via-black/85 to-transparent text-left space-y-3 z-10">
                <p className="text-xs font-semibold text-brand-cream/90 leading-relaxed">
                  {displayStories[activeStoryIdx].caption}
                </p>

                {displayStories[activeStoryIdx].meal_id && (
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 flex items-center justify-between gap-3 border border-white/15 animate-in fade-in duration-200">
                    <div className="min-w-0">
                      <span className="text-[8px] font-black uppercase text-brand-ochre tracking-widest block leading-none mb-0.5">
                        Hand-Crafted Offering
                      </span>
                      <h5 className="text-[11px] font-black text-white truncate leading-tight">
                        {displayStories[activeStoryIdx].meal_title || 'Signature Dish'}
                      </h5>
                    </div>

                    <button
                      onClick={(e) => handleAddToCartFromStory(displayStories[activeStoryIdx], e)}
                      className="bg-brand-green text-brand-cream hover:bg-brand-green-hover text-[10px] font-black uppercase p-2.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" /> Buy Portion
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

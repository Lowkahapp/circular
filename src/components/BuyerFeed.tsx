/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Meal, Kitchen, Batch, DietaryTag, FeastBundle } from '../types';
import ChefBioSheet from './ChefBioSheet';
import MealBookingOverlay from './MealBookingOverlay';
import { Search, MapPin, Sparkles, Filter, Leaf, ShieldAlert, ChevronRight, Clock, Star, Users, ArrowUpDown, Share2, Check } from 'lucide-react';
import ActiveOrdersTracker from './ActiveOrdersTracker';
import LoyaltyPointsCard from './LoyaltyPointsCard';
import CommunityImpactFeed from './CommunityImpactFeed';
import RecipeStoryFeed from './RecipeStoryFeed';
import TopRatedKitchens from './TopRatedKitchens';
import DishDiscussion from './DishDiscussion';

interface BuyerFeedProps {
  onAddToCart: (mealId: string, kitchenId: string) => void;
  onSwitchToChefView?: () => void;
}

export default function BuyerFeed({ onAddToCart, onSwitchToChefView }: BuyerFeedProps) {
  const { 
    kitchens, 
    meals, 
    batches, 
    profiles, 
    userLocation, 
    addToCart, 
    currentMetro, 
    updateCartQuantity, 
    setCurrentMetro, 
    addNotification,
    currentUser,
    subscribeToClubPass,
    feastBundles
  } = useApp();

  // Booking overlay state
  const [selectedMealForBooking, setSelectedMealForBooking] = useState<{ meal: Meal; kitchen: Kitchen; batch: Batch } | null>(null);

  // Deep Link Social Sharing & Highlights state
  const [copiedMealId, setCopiedMealId] = useState<string | null>(null);
  const [highlightedMealId, setHighlightedMealId] = useState<string | null>(null);

  // Search, geofenced proximity, and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [maxDistance, setMaxDistance] = useState<number>(5); // Default geofence: within 5 km
  const [selectedCuisine, setSelectedCuisine] = useState<string>('All');
  const [selectedDiet, setSelectedDiet] = useState<DietaryTag | 'All'>('All');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default');

  // AI Semantic Search state
  const [searchMode, setSearchMode] = useState<'normal' | 'ai'>('normal');
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [aiSearchResults, setAiSearchResults] = useState<Array<{ id: string; score: number; reason: string }>>([]);
  const [aiSearchError, setAiSearchError] = useState<string | null>(null);
  const [aiSearchMethod, setAiSearchMethod] = useState<string>('');

  // Copy link helper with robust fallback copy mechanism
  const handleShareMeal = async (mealId: string, mealTitle: string) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?meal=${mealId}`;
    
    // Copy function with iframe protection
    const performCopy = async (text: string): Promise<boolean> => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (err) {
        console.warn("navigator.clipboard API blocked, trying fallback", err);
      }
      
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        const standardSuccessful = document.execCommand('copy');
        document.body.removeChild(textArea);
        return standardSuccessful;
      } catch (err) {
        console.error("Fallback clipboard failed", err);
        document.body.removeChild(textArea);
        return false;
      }
    };

    const copied = await performCopy(shareUrl);
    if (copied) {
      setCopiedMealId(mealId);
      addNotification({
        type: 'general',
        title: 'Deep Link Copied! 🔗',
        message: `Direct link for "${mealTitle}" copied to clipboard. Share with your neighbors!`,
        target_view: 'buyer'
      });
      setTimeout(() => setCopiedMealId(null), 2500);
    }
  };

  // Listen for ?meal= parameter to automatically navigate and highlight
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mealIdParam = params.get('meal');
    if (mealIdParam) {
      const targetMeal = meals.find(m => m.id === mealIdParam);
      if (targetMeal) {
        const kitchenOfMeal = kitchens.find(k => k.id === targetMeal.kitchen_id);
        
        // Match metro configuration dynamically so items don't hide
        if (kitchenOfMeal && kitchenOfMeal.metro !== currentMetro) {
          setCurrentMetro(kitchenOfMeal.metro);
        }

        // Expand geofence matching to ensure visibility
        setMaxDistance(15);
        setSelectedDiet('All');
        setSelectedCuisine('All');
        setSearchQuery('');
        setSearchMode('normal');

        // Scroll smooth and animate highlight frame with recursive timeout
        const tryHighlightAndScroll = (attempts = 0) => {
          const cardNode = document.getElementById(`meal-card-${mealIdParam}`);
          if (cardNode) {
            cardNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setHighlightedMealId(mealIdParam);
            setTimeout(() => setHighlightedMealId(null), 4000);
          } else if (attempts < 10) {
            // Wait for dynamic React render
            setTimeout(() => tryHighlightAndScroll(attempts + 1), 150);
          }
        };

        // Fire scrolling attempt
        setTimeout(() => tryHighlightAndScroll(), 250);
      }
    }
  }, [meals, kitchens]);

  // Selected chef for Chef Bio Sheet
  const [selectedChefKitchen, setSelectedChefKitchen] = useState<{ kitchen: Kitchen; chefName: string; avatarUrl: string } | null>(null);

  // Trigger Semantic Search via Backend API
  const triggerAiSearch = async (queryToSearch: string) => {
    if (!queryToSearch.trim()) {
      setAiSearchResults([]);
      setAiSearchError(null);
      return;
    }

    setIsAiSearching(true);
    setAiSearchError(null);

    // Filter candidates by current metro first to keep search context local and speedy
    const searchCandidates = meals
      .filter(m => {
        const kitchen = kitchens.find(k => k.id === m.kitchen_id);
        return kitchen && kitchen.is_active && kitchen.metro === currentMetro;
      })
      .map(m => {
        const kitchen = kitchens.find(k => k.id === m.kitchen_id);
        const chefProfile = profiles.find(p => p.id === kitchen?.chef_id);
        return {
          mealId: m.id,
          mealTitle: m.title,
          mealDescription: m.description,
          cuisineType: m.cuisine_type,
          dietaryTag: m.dietary_tag,
          price: m.price_in_inr,
          kitchenId: m.kitchen_id,
          kitchenName: kitchen?.kitchen_name || '',
          chefName: chefProfile?.full_name || '',
          kitchenBio: kitchen?.bio || '',
          metro: kitchen?.metro || ''
        };
      });

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: queryToSearch,
          items: searchCandidates,
        }),
      });

      if (!response.ok) {
        throw new Error('Problem evaluating culinary matches. Try text search instead!');
      }

      const data = await response.json();
      setAiSearchResults(data.matches || []);
      setAiSearchMethod(data.method || 'gemini');
    } catch (err: any) {
      console.error('[AI Search Fetch Error]', err);
      setAiSearchError(err.message || 'Failed to connect. Standard text search remains functional.');
    } finally {
      setIsAiSearching(false);
    }
  };

  // Debounced execution of AI search as typing progresses
  useEffect(() => {
    if (searchMode !== 'ai' || !searchQuery.trim()) {
      setAiSearchResults([]);
      return;
    }

    const timer = setTimeout(() => {
      triggerAiSearch(searchQuery);
    }, 850);

    return () => clearTimeout(timer);
  }, [searchQuery, searchMode, currentMetro]);

  // Handle mode switches gracefully
  const handleSearchModeChange = (mode: 'normal' | 'ai') => {
    setSearchMode(mode);
    setAiSearchResults([]);
    setAiSearchError(null);
    if (mode === 'ai' && searchQuery.trim()) {
      triggerAiSearch(searchQuery);
    }
  };

  // Get meals inside the active metro first so we only show relevant regional cuisine buttons
  const activeMetroMeals = meals.filter(m => {
    const kitchen = kitchens.find(k => k.id === m.kitchen_id);
    return kitchen && kitchen.is_active && kitchen.metro === currentMetro;
  });

  // Extract unique regional cuisines for tags based on current metro
  const cuisinesList: string[] = ['All', ...(Array.from(new Set(activeMetroMeals.map(m => m.cuisine_type))) as string[])];

  // Helper to compute remaining servings in an open batch
  const getBatchInfo = (mealId: string): { batch: Batch | undefined; remaining: number } => {
    const openBatch = batches.find(b => b.meal_id === mealId && b.status === 'open');
    if (!openBatch) return { batch: undefined, remaining: 0 };
    return {
      batch: openBatch,
      remaining: Math.max(0, openBatch.max_servings - openBatch.servings_booked)
    };
  };

  // Filter kitchens and meals based on parameters
  const filteredMeals = meals.filter(meal => {
    // 1. Identify associated kitchen
    const kitchen = kitchens.find(k => k.id === meal.kitchen_id);
    if (!kitchen || !kitchen.is_active) return false;

    // 1.5 Metro Filtering
    if (kitchen.metro !== currentMetro) return false;

    // 2. Geofence test: within maxDistance km
    const distance = kitchen.geo_location.distance_km || 0;
    if (distance > maxDistance) return false;

    // 3. Cultural diet filter
    if (selectedDiet !== 'All' && meal.dietary_tag !== selectedDiet) return false;

    // 4. Regional cuisine tag filter
    if (selectedCuisine !== 'All' && meal.cuisine_type !== selectedCuisine) return false;

    // 5. Search query matching
    if (searchMode === 'normal') {
      if (searchQuery) {
        const matchText = `${meal.title} ${meal.description} ${kitchen.kitchen_name} ${meal.cuisine_type}`.toLowerCase();
        if (!matchText.includes(searchQuery.toLowerCase())) return false;
      }
    } else {
      // In AI search mode, list only elements evaluated with a positive score
      if (searchQuery.trim()) {
        const match = aiSearchResults.find(m => m.id === meal.id);
        if (!match || match.score < 1.0) return false;
      }
    }

    return true;
  });

  // Sort filtered meals by price or relevance score If chosen
  const sortedMeals = [...filteredMeals].sort((a, b) => {
    if (sortBy === 'price-asc') {
      return a.price_in_inr - b.price_in_inr;
    }
    if (sortBy === 'price-desc') {
      return b.price_in_inr - a.price_in_inr;
    }
    
    // Sort by AI Relevance score if default sorting is maintained in AI Search mode
    if (searchMode === 'ai' && searchQuery.trim()) {
      const scoreA = aiSearchResults.find(m => m.id === a.id)?.score || 0;
      const scoreB = aiSearchResults.find(m => m.id === b.id)?.score || 0;
      return scoreB - scoreA;
    }

    return 0; // Default
  });

  const getDietColor = (tag: DietaryTag) => {
    switch (tag) {
      case 'Pure Veg':
      case 'Satvik':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200/50';
      case 'Jain (No Root Veg)':
        return 'bg-green-50 text-green-800 border-green-200';
      case 'Eggitarian':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Non-Veg':
        return 'bg-rose-50 text-rose-800 border-rose-250';
      default:
        return 'bg-brand-sand/50 text-brand-charcoal border-brand-sand';
    }
  };

  const getDietIcon = (tag: DietaryTag) => {
    if (tag === 'Pure Veg' || tag === 'Satvik' || tag === 'Jain (No Root Veg)') {
      return '🟢';
    }
    if (tag === 'Eggitarian') {
      return '🟡';
    }
    return '🔴';
  };

  const handleOpenBio = (kitchen: Kitchen) => {
    const chefProfile = profiles.find(p => p.id === kitchen.chef_id);
    setSelectedChefKitchen({
      kitchen,
      chefName: chefProfile ? chefProfile.full_name : 'Expert Homemaker',
      avatarUrl: chefProfile?.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150'
    });
  };

  const handleBookFeastBundle = (bundle: FeastBundle) => {
    let addedCount = 0;
    // Find active batches for each of the tagged meals in the bundle
    bundle.meal_ids.forEach(mealId => {
      const activeBatch = batches.find(b => b.meal_id === mealId && b.status === 'open');
      if (activeBatch) {
        addToCart(mealId, bundle.kitchen_id, activeBatch.meal_time);
        addedCount++;
      } else {
        // Fallback: search for any open batch in metro
        const anyBatch = batches.find(b => b.meal_id === mealId);
        if (anyBatch) {
          addToCart(mealId, bundle.kitchen_id, anyBatch.meal_time);
          addedCount++;
        }
      }
    });

    if (addedCount > 0) {
      addNotification({
        type: 'general',
        title: 'Feast Combo Added! 🍱',
        message: `Successfully booked "${bundle.title}" combo with ${bundle.discount_percentage}% bundle discount! See your cart.`,
        target_view: 'buyer'
      });
    } else {
      addNotification({
        type: 'general',
        title: 'Batch Fully Booked',
        message: `Portions for the meals in "${bundle.title}" are sold out for today. Please message the Chef directly!`,
        target_view: 'buyer'
      });
    }
  };

  return (
    <div className="space-y-6">
      
      {/* LOWKAH CLUB PASS PREMIUM SUBSCRIPTION TIER */}
      <div className="bg-linear-to-r from-brand-green/10 via-brand-sand/30 to-brand-green/20 rounded-3xl p-5 md:p-6 border border-brand-green/20 shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 md:w-48 md:h-48 bg-brand-green/5 rounded-full -mr-10 -mt-10 blur-xl pointer-events-none"></div>
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-green text-brand-cream text-[10px] uppercase font-serif font-black tracking-widest rounded-full">
              <Sparkles className="w-3 h-3 fill-brand-cream" /> CLUB PASS TIER
            </div>
            {currentUser.is_club_member ? (
              <div>
                <h3 className="text-xl md:text-2xl font-serif font-black text-brand-green">
                  Your Ozooba Club Pass is Active! ✨
                </h3>
                <p className="text-xs md:text-sm text-brand-charcoal/70 mt-1">
                  Enjoying **₹0 Free Delivery** on all kitchens and **Priority Home Chef Cooking Slots**. Thank you for supporting indigenous culinary heritage!
                </p>
                <div className="flex gap-4 mt-3 flex-wrap justify-center md:justify-start">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-green bg-brand-green/10 px-2.5 py-1 rounded-lg">
                    <Check className="w-3 h-3" /> Unlimited Free Delivery
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-green bg-brand-green/10 px-2.5 py-1 rounded-lg">
                    <Check className="w-3 h-3" /> Priority Hygiene Audits
                  </span>
                </div>
              </div>
            ) : (
              <div>
                <h3 className="text-xl md:text-2xl font-serif font-black text-brand-charcoal">
                  Introducing the Ozooba Club Pass
                </h3>
                <p className="text-xs md:text-sm text-brand-charcoal/70 mt-1">
                  Like Wonder, elevate your dining experience with other neighbors. Subscribe today to unlock **unlimited delivery fee waivers** from all home kitchens and fast-tracked live preparation priorities!
                </p>
              </div>
            )}
          </div>
          
          {!currentUser.is_club_member && (
            <div className="flex flex-col items-center gap-2 shrink-0">
              <div className="text-center">
                <span className="text-2xl font-black text-brand-green">₹149</span>
                <span className="text-xs text-brand-charcoal/50">/month</span>
              </div>
              <button
                type="button"
                onClick={() => subscribeToClubPass()}
                className="bg-brand-green text-brand-cream hover:bg-brand-green-light px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-wider shadow-md transition-all duration-300 hover:scale-[1.03] cursor-pointer"
                id="btn-subscribe-club-pass"
              >
                Join Ozooba Club Pass
              </button>
              <p className="text-[10px] text-brand-charcoal/40">Cancel anytime. 100% goes to helper-chef validation.</p>
            </div>
          )}
        </div>
      </div>

      {/* CURATED CHEF FEAST BUNDLES - Wonder inspired Multi-Dish Combos */}
      {feastBundles && feastBundles.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg md:text-xl font-serif font-black text-brand-green">
                Curated Feast Combos
              </h3>
              <p className="text-xs text-brand-charcoal/50">
                Chef bundles designed to feed your family with multiple matching home-cooked courses at great discounts.
              </p>
            </div>
            <span className="text-xs font-bold leading-none bg-brand-green/10 text-brand-green px-2.5 py-1.5 rounded-full">
              🔥 Best Value Combo
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {feastBundles.map(bundle => {
              const bundleKitchen = kitchens.find(k => k.id === bundle.kitchen_id);
              if (bundleKitchen && bundleKitchen.metro !== currentMetro) return null; // filter by current metro boundary

              return (
                <div 
                  key={bundle.id}
                  className="bg-white border border-brand-sand rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col md:flex-row"
                  id={`feast-bundle-${bundle.id}`}
                >
                  <div className="relative w-full md:w-2/5 h-48 md:h-auto overflow-hidden">
                    <img 
                      src={bundle.image_url} 
                      alt={bundle.title} 
                      className="w-full h-full object-cover select-none transition duration-500 hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 left-3 bg-red-600 text-white text-[11px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full shadow-xs">
                      Save {bundle.discount_percentage}%
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] font-bold text-brand-green uppercase tracking-wider">
                          {bundleKitchen ? bundleKitchen.kitchen_name : "Home Chef"}
                        </span>
                        <span className="text-neutral-300">•</span>
                        <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest">
                          {bundleKitchen?.metro}
                        </span>
                      </div>
                      <h4 className="font-serif font-black text-brand-charcoal leading-snug text-base md:text-lg">
                        {bundle.title}
                      </h4>
                      <p className="text-xs text-brand-charcoal/70 line-clamp-3">
                        {bundle.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-brand-sand/50">
                      <div>
                        <div className="text-[10px] text-brand-charcoal/40 line-through">
                          ₹{Math.round(bundle.price_in_inr / (1 - bundle.discount_percentage / 100))}
                        </div>
                        <div className="text-xl font-black text-brand-green">
                          ₹{bundle.price_in_inr}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleBookFeastBundle(bundle)}
                        className="bg-brand-green hover:bg-brand-green-light text-brand-cream font-bold px-4.5 py-2.5 rounded-2xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                      >
                        Book Feast Combo
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2.0 RECIPE PROCESS STORIES */}
      <RecipeStoryFeed />
      
      {/* Prominent Search and Geolocation Discovery Bar */}
      <div className="bg-white rounded-3xl p-4 md:p-6 border border-brand-sand shadow-xs">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <h2 className="text-2xl md:text-3xl font-serif font-black text-brand-green leading-tight">
                Home Hearths of {currentMetro}
              </h2>
              <p className="text-xs md:text-sm text-brand-charcoal/60 mt-1 max-w-xl">
                Authentic home meals cooked in limited batches by neighborhood experts in {currentMetro}. No commercial clouds, no chemical enhancers.
              </p>
            </div>

            {/* Elegant Search Switcher */}
            <div className="flex items-center gap-1 p-1 bg-brand-cream border border-brand-sand/50 rounded-2xl w-fit self-center md:self-auto">
              <button
                onClick={() => handleSearchModeChange('normal')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  searchMode === 'normal'
                    ? 'bg-white text-brand-green border border-brand-sand/70 shadow-2xs'
                    : 'text-brand-charcoal/60 hover:text-brand-charcoal'
                }`}
                id="search-mode-normal"
              >
                <Search className="w-3.5 h-3.5" /> Text Search
              </button>
              <button
                onClick={() => handleSearchModeChange('ai')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  searchMode === 'ai'
                    ? 'bg-brand-green text-brand-cream border border-brand-green/10 shadow-sm'
                    : 'text-brand-charcoal/60 hover:text-brand-charcoal'
                }`}
                id="search-mode-ai"
              >
                <Sparkles className={`w-3.5 h-3.5 ${searchMode === 'ai' ? 'animate-pulse' : ''}`} /> Semantic AI Search
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search inputs */}
            <div className="relative md:col-span-7">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-charcoal/40" />
              <input
                type="text"
                placeholder={searchMode === 'ai' ? "Describe your food mood, chef preferences, or diets..." : "Search home-cooked sambar, thali, briyani, or chefs..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (searchMode === 'ai') triggerAiSearch(searchQuery);
                  }
                }}
                className="w-full pl-10 pr-20 py-3 bg-brand-cream border border-brand-sand focus:border-brand-green/40 focus:outline-none rounded-2xl text-sm font-medium"
                id="search-market-feed"
              />
              {searchMode === 'ai' && (
                <button
                  type="button"
                  onClick={() => triggerAiSearch(searchQuery)}
                  disabled={isAiSearching || !searchQuery.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-brand-green text-brand-cream hover:bg-brand-green-hover text-[10px] font-bold px-3 py-1.5 rounded-xl transition disabled:opacity-40 disabled:cursor-not-allowed uppercase tracking-wider cursor-pointer"
                >
                  Match
                </button>
              )}
            </div>

            {/* Geofencing distance selector */}
            <div className="md:col-span-5 flex items-center gap-3 px-3 py-1.5 border border-brand-sand bg-brand-cream rounded-2xl">
              <div className="shrink-0 flex items-center gap-1 text-[11px] font-bold text-brand-charcoal/60 uppercase tracking-wide">
                <MapPin className="w-3.5 h-3.5 text-brand-terracotta" /> Proximity:
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={maxDistance}
                onChange={(e) => setMaxDistance(parseInt(e.target.value))}
                className="w-full accent-brand-green h-1.5 bg-brand-sand rounded-xl cursor-ew-resize"
                id="geofence-range-slider"
              />
              <span className="text-xs font-bold text-brand-green shrink-0 min-w-[40px] text-right">
                {maxDistance} km
              </span>
            </div>
          </div>

          {/* AI Search Loading / Tips Indicators */}
          {searchMode === 'ai' && (
            <div className="pt-3 border-t border-brand-sand/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              {isAiSearching ? (
                <div className="flex items-center gap-2 text-xs font-bold text-brand-green animate-pulse">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-green opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-green"></span>
                  </span>
                  Gemini AI is tasting and matching kitchen recipes...
                </div>
              ) : aiSearchError ? (
                <div className="text-xs font-bold text-rose-600 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" /> {aiSearchError}
                </div>
              ) : (
                <div className="text-[11px] text-brand-charcoal/50 leading-relaxed max-w-xl">
                  ✨ <strong>AI Cravings:</strong> Type any food mood, ingredients, or cooking styles (e.g., <em>"something light for dinner"</em> or <em>"no onion satvik meal"</em>).
                </div>
              )}
              
              {searchQuery.trim() && !isAiSearching && !aiSearchError && (
                <span className="text-[9px] font-mono font-bold text-brand-green bg-brand-green-pale/80 border border-brand-green/10 px-20 py-0.5 rounded-lg shrink-0 self-start sm:self-auto uppercase">
                   AI match context: {aiSearchMethod === 'gemini' ? 'Gemini 3.5' : 'Keyword Match'}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Real-time Order Tracking Stepper */}
      <ActiveOrdersTracker onShowChefView={onSwitchToChefView} />

      {/* Ozooba Points Loyalty Hub */}
      <LoyaltyPointsCard />

      {/* Community Impact Stories */}
      <CommunityImpactFeed />

      {/* Top Rated Kitchens & Community Leaderboard */}
      <TopRatedKitchens onOpenBio={handleOpenBio} />

      {/* Cultural Dietary Filters (Five-fold categorizer) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-brand-charcoal/60 flex items-center gap-1.5 font-sans">
            <Filter className="w-3.5 h-3.5 text-brand-terracotta" /> Cultural Dietary Preferences
          </span>
          {selectedDiet !== 'All' && (
            <button 
              onClick={() => setSelectedDiet('All')}
              className="text-xs font-bold text-brand-terracotta hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'Pure Veg', 'Eggitarian', 'Non-Veg', 'Jain (No Root Veg)', 'Satvik'].map((diet) => {
            const isSelected = selectedDiet === diet;
            return (
              <button
                key={diet}
                onClick={() => setSelectedDiet(diet as any)}
                className={`py-2 px-3.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer ${
                  isSelected
                    ? 'bg-brand-green border-brand-green text-brand-cream shadow-xs'
                    : 'bg-white border-brand-sand text-brand-charcoal/80 hover:bg-brand-sand/30'
                }`}
                id={`diet-filter-${diet.split(' ')[0]}`}
              >
                {diet !== 'All' && <span>{getDietIcon(diet as DietaryTag)}</span>}
                {diet}
              </button>
            );
          })}
        </div>
      </div>

      {/* Regional Cuisine Carousel tags */}
      <div className="space-y-2">
        <span className="text-xs font-black uppercase tracking-wider text-brand-charcoal/60 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-brand-ochre" /> Regional Indian Cuisines
        </span>
        <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-brand-sand">
          {cuisinesList.map((cuisine) => {
            const isSelected = selectedCuisine === cuisine;
            return (
              <button
                key={cuisine}
                onClick={() => setSelectedCuisine(cuisine)}
                className={`flex-none py-1.5 px-3.5 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                  isSelected
                    ? 'bg-brand-green-pale border-brand-green/30 text-brand-green font-bold'
                    : 'bg-white border-brand-sand text-brand-charcoal/60 hover:text-brand-charcoal'
                }`}
                id={`cuisine-filter-${cuisine.split(' ')[0]}`}
              >
                {cuisine}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Meals Explorer Cards */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-lg font-serif font-bold text-brand-green">
              Upcoming Portions Scheduled ({filteredMeals.length})
            </h3>
            <span className="inline-flex text-xs text-brand-charcoal/50 font-semibold items-center gap-1 bg-brand-sand/30 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-green inline-block"></span> Delivery near: {userLocation.address.split(',')[0]}
            </span>
          </div>

          {/* Sort Menu */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label htmlFor="price-sort" className="text-[10px] font-black uppercase tracking-wider text-brand-charcoal/60 flex items-center gap-1 font-sans">
              <ArrowUpDown className="w-3.5 h-3.5 text-brand-terracotta" /> Sort By
            </label>
            <select
              id="price-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs font-bold text-brand-green bg-brand-green-pale border border-brand-green/20 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-green/20 cursor-pointer"
            >
              <option value="default">Default Sort</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {filteredMeals.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-brand-sand">
            <ShieldAlert className="w-10 h-10 mx-auto text-brand-ochre mb-2" />
            <h4 className="font-serif font-bold text-brand-green text-lg">No meals found within geofence</h4>
            <p className="text-xs text-brand-charcoal/50 mt-1 max-w-sm mx-auto">
              Try adjusting your proximity slider to search further out, or clear your cultural dietary selectors.
            </p>
            <button
              onClick={() => {
                setSelectedDiet('All');
                setSelectedCuisine('All');
                setMaxDistance(10);
                setSearchQuery('');
                setSortBy('default');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-brand-green text-brand-cream text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedMeals.map((meal) => {
              const kitchen = kitchens.find(k => k.id === meal.kitchen_id);
              if (!kitchen) return null;
              
              const { batch, remaining } = getBatchInfo(meal.id);
              const chefProfile = profiles.find(p => p.id === kitchen.chef_id);
              const chefName = chefProfile ? chefProfile.full_name : 'Homemaker';

              return (
                <div 
                  key={meal.id}
                  className={`bg-white border rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-500 ${
                    highlightedMealId === meal.id 
                      ? 'ring-4 ring-brand-green/80 ring-offset-4 scale-[1.01] shadow-xl border-brand-green' 
                      : 'border-brand-sand hover:shadow-md'
                  }`}
                  id={`meal-card-${meal.id}`}
                >
                  <div>
                    {/* Image Block */}
                    <div className="relative h-48 bg-brand-sand">
                      <img 
                        src={meal.image_url} 
                        alt={meal.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Dietary Type Floating Badge */}
                      <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider font-sans border uppercase shadow-sm ${getDietColor(meal.dietary_tag)}`}>
                        {getDietIcon(meal.dietary_tag)} <span className="ml-1">{meal.dietary_tag}</span>
                      </span>

                      {/* Distance Float Tag */}
                      <span className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-xs text-brand-cream text-[10px] py-1 px-2.5 rounded-lg font-bold flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-brand-terracotta" /> {kitchen.geo_location.distance_km || 1.2} km
                      </span>
                    </div>

                    {/* Content Block */}
                    <div className="p-4 space-y-3">
                      {/* Kitchen Connection */}
                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => handleOpenBio(kitchen)}
                          className="text-left group flex items-center gap-2"
                          title="View Chef Biography"
                          id={`btn-open-bio-${kitchen.id}`}
                        >
                          <img 
                            src={chefProfile?.avatar_url} 
                            alt={chefProfile?.full_name} 
                            className="w-8 h-8 rounded-full border border-brand-sand object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <p className="text-[11px] font-bold text-brand-charcoal group-hover:text-brand-green leading-none">
                              {kitchen.kitchen_name}
                            </p>
                            <span className="text-[9px] text-brand-charcoal/40 leading-none">
                              By Chef {chefName.split(' ')[0]}
                            </span>
                          </div>
                        </button>
                        
                        <div className="flex items-center text-brand-ochre text-xs font-bold">
                          <Star className="w-3 h-3 fill-brand-ochre mr-0.5" />
                          {kitchen.rating || 4.8}
                        </div>
                      </div>

                      {/* Title & Description */}
                      <div>
                        <h4 className="font-serif font-black text-brand-charcoal text-base leading-snug flex items-start justify-between gap-2">
                          <span>{meal.title}</span>
                          {searchMode === 'ai' && searchQuery.trim() && (
                            (() => {
                              const match = aiSearchResults.find(m => m.id === meal.id);
                              if (match && match.score > 0) {
                                return (
                                  <span className="shrink-0 text-[10px] font-black font-mono text-brand-cream bg-brand-green border border-brand-green/10 px-1.5 py-0.5 rounded-lg flex items-center gap-0.5" title={`${match.score.toFixed(1)}/10 Match Score`}>
                                    <Sparkles className="w-2.5 h-2.5" /> {(match.score * 10).toFixed(0)}% Match
                                  </span>
                                );
                              }
                              return null;
                            })()
                          )}
                        </h4>
                        <p className="text-xs text-brand-charcoal/60 mt-1 line-clamp-2">
                          {meal.description}
                        </p>
                      </div>

                      {/* Nutritional Data Transparency */}
                      <div className="bg-brand-sand/15 border border-brand-sand/40 rounded-2xl p-2.5 flex items-center justify-around text-center" id={`nutritional-panel-${meal.id}`}>
                        <div>
                          <p className="text-[8.5px] text-brand-charcoal/40 uppercase font-black tracking-wider leading-none">Energy</p>
                          <span className="text-[11.5px] font-mono font-black text-brand-green leading-none mt-1 inline-block">
                            {meal.nutritional_data?.calories ?? 450} <span className="text-[8px] font-bold text-brand-charcoal/50 font-sans uppercase">kcal</span>
                          </span>
                        </div>
                        <div className="w-px h-5 bg-brand-sand" />
                        <div>
                          <p className="text-[8.5px] text-[#A66C54] uppercase font-black tracking-wider leading-none">Protein</p>
                          <span className="text-[11.5px] font-mono font-black text-[#A66C54] leading-none mt-1 inline-block">
                            {meal.nutritional_data?.protein_g ?? 12}<span className="text-[8px] font-bold text-[#A66C54]/70 font-sans">g</span>
                          </span>
                        </div>
                        <div className="w-px h-5 bg-brand-sand" />
                        <div>
                          <p className="text-[8.5px] text-emerald-800 uppercase font-black tracking-wider leading-none">Fiber</p>
                          <span className="text-[11.5px] font-mono font-black text-emerald-800 leading-none mt-1 inline-block">
                            {meal.nutritional_data?.fiber_g ?? 5}<span className="text-[8px] font-bold text-emerald-800/75 font-sans">g</span>
                          </span>
                        </div>
                      </div>

                      {/* AI Taste Note Explanation */}
                      {searchMode === 'ai' && searchQuery.trim() && (
                        (() => {
                          const match = aiSearchResults.find(m => m.id === meal.id);
                          if (match && match.reason) {
                            return (
                              <div className="bg-brand-green/5 border border-brand-green/10 rounded-2xl p-2.5 space-y-1 text-left animate-in fade-in duration-300">
                                <span className="text-[9px] font-black uppercase tracking-wider text-brand-green flex items-center gap-1 leading-none">
                                  <Sparkles className="w-3 h-3 text-brand-ochre fill-brand-ochre" /> Taste Match Note
                                </span>
                                <p className="text-[11px] font-semibold text-brand-charcoal/80 leading-relaxed">
                                  {match.reason}
                                </p>
                              </div>
                            );
                          }
                          return null;
                        })()
                      )}

                      {/* Dynamic Batch countdown Meter */}
                      {batch ? (
                        <div className="bg-brand-cream/70 border border-brand-sand/50 rounded-2xl p-2.5 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-sans">
                            <span className="font-bold text-brand-terracotta flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-brand-terracotta animate-ping" />
                              Only {remaining} of {batch.max_servings} left
                            </span>
                            <span className="font-medium text-brand-charcoal/50 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" /> {batch.meal_time} ({batch.delivery_date.split('-')[2]} Jun)
                            </span>
                          </div>
                          
                          {/* Visual progress bar */}
                          <div className="w-full bg-brand-sand h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${
                                remaining <= 2 
                                  ? 'bg-brand-terracotta' 
                                  : remaining <= 5 
                                  ? 'bg-brand-ochre' 
                                  : 'bg-brand-green'
                              }`}
                              style={{ width: `${(remaining / batch.max_servings) * 100}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="bg-brand-sand/30 border border-brand-sand/30 text-center py-2 rounded-2xl text-[11px] text-brand-charcoal/50 font-medium">
                          No meal batches scheduled yet
                        </div>
                      )}

                      {/* Integrated Dish Q&A Q&A Discussion Thread */}
                      <DishDiscussion
                        mealId={meal.id}
                        chefName={chefName}
                        chefAvatar={chefProfile?.avatar_url}
                        kitchenName={kitchen.kitchen_name}
                      />
                    </div>
                  </div>

                  {/* Actions Block */}
                  <div className="p-4 pt-0 flex items-center justify-between gap-3 border-t border-brand-sand/20 mt-2">
                    <div>
                      <span className="text-[10px] text-brand-charcoal/50 block font-medium">Portion Price</span>
                      <p className="text-lg font-black text-brand-green font-sans leading-none">
                        ₹{meal.price_in_inr}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Social Share Deep Link Button */}
                      <button
                        type="button"
                        onClick={() => handleShareMeal(meal.id, meal.title)}
                        className={`p-2.5 rounded-2xl border transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer h-10 ${
                          copiedMealId === meal.id
                            ? 'bg-emerald-105 border-emerald-250 text-emerald-850'
                            : 'bg-brand-cream hover:bg-brand-sand/35 border-brand-sand/80 text-brand-charcoal/80 hover:text-brand-green'
                        }`}
                        title="Share this home-cooked portion deep link!"
                        id={`btn-share-meal-${meal.id}`}
                      >
                        {copiedMealId === meal.id ? (
                          <Check className="w-3.5 h-3.5 shrink-0 animate-in zoom-in duration-200 text-emerald-800" />
                        ) : (
                          <Share2 className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span className="text-[10px] uppercase tracking-wider font-extrabold font-sans leading-none">
                          {copiedMealId === meal.id ? 'Copied' : 'Share'}
                        </span>
                      </button>

                      {batch ? (
                        <button
                          onClick={() => setSelectedMealForBooking({ meal, kitchen, batch })}
                          className="bg-brand-green text-brand-cream hover:bg-brand-green-light px-5 py-2.5 rounded-2xl text-xs font-bold tracking-tight shadow-sm transition-all duration-200 cursor-pointer h-10"
                          id={`btn-add-to-cart-${meal.id}`}
                        >
                          Book Portion
                        </button>
                      ) : (
                        <button
                          disabled
                          className="bg-brand-sand/70 text-brand-charcoal/30 px-5 py-2.5 rounded-2xl text-xs font-bold cursor-not-allowed h-10"
                        >
                          Sold Out
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Render the slide up detail sheet when chef profile is clicked */}
      {selectedChefKitchen && (
        <ChefBioSheet
          kitchen={selectedChefKitchen.kitchen}
          chefName={selectedChefKitchen.chefName}
          avatarUrl={selectedChefKitchen.avatarUrl}
          meals={meals}
          activeBatches={batches}
          onClose={() => setSelectedChefKitchen(null)}
          onAddToCart={(mId, kId) => {
            onAddToCart(mId, kId);
            setSelectedChefKitchen(null); // auto close
          }}
        />
      )}

    </div>
  );
}

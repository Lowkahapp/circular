/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Kitchen, Meal, Batch } from '../types';
import { Award, FileText, MapPin, X, Star, Calendar, Clock, ShoppingCart } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ChefBioSheetProps {
  kitchen: Kitchen;
  chefName: string;
  avatarUrl: string;
  meals: Meal[];
  activeBatches: Batch[];
  onClose: () => void;
  onAddToCart: (mealId: string, kitchenId: string) => void;
}

export default function ChefBioSheet({ 
  kitchen, 
  chefName, 
  avatarUrl, 
  meals, 
  activeBatches, 
  onClose,
  onAddToCart
}: ChefBioSheetProps) {
  
  const { orders, batches, profiles } = useApp();
  
  // Find which meals belong to this kitchen and match with open batches
  const kitchenMeals = meals.filter(m => m.kitchen_id === kitchen.id);

  // Find rated orders for this kitchen
  const kitchenReviews = orders.filter(o => {
    if (o.rating === undefined) return false;
    const b = batches.find(x => x.id === o.batch_id);
    if (!b) return false;
    const m = meals.find(x => x.id === b.meal_id);
    return m && m.kitchen_id === kitchen.id;
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 shadow-2xl backdrop-blur-xs transition-opacity overflow-y-auto">
      <div className="w-full max-w-xl bg-brand-cream min-h-screen relative p-6 md:p-8 animate-in slide-in-from-right duration-350 ease-out flex flex-col justify-between">
        
        {/* Detail Content Container */}
        <div className="space-y-6">
          {/* Header row */}
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-widest text-brand-terracotta bg-brand-terracotta/10 px-2 py-0.5 rounded">
              Verified Home Kitchen
            </span>
            <button 
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-brand-sand/60 text-brand-charcoal transition"
              aria-label="Close sheet"
              id="btn-close-bio-sheet"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Intro Section with Story and Name */}
          <div className="flex items-start gap-4">
            <img 
              src={avatarUrl} 
              alt={chefName} 
              className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-brand-sand"
              referrerPolicy="no-referrer"
            />
            <div>
              <h2 className="text-2xl font-serif font-black text-brand-green leading-tight">
                {kitchen.kitchen_name}
              </h2>
              <p className="text-xs font-semibold text-brand-charcoal/60 mt-0.5">
                Led by Chef {chefName}
              </p>
              
              <div className="flex items-center gap-3 mt-2 text-xs">
                <span className="flex items-center gap-0.5 text-brand-ochre font-bold">
                  <Star className="w-3.5 h-3.5 fill-brand-ochre text-brand-ochre" />
                  {kitchen.rating || 4.8}
                </span>
                <span className="text-brand-charcoal/40">|</span>
                <span className="text-brand-charcoal/70 font-medium">
                  {kitchen.reviews_count || 12} reviews
                </span>
                <span className="text-brand-charcoal/40">|</span>
                <span className="text-brand-charcoal/80 font-bold flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-brand-terracotta" />
                  {kitchen.geo_location.distance_km || 1.2} km away
                </span>
              </div>
            </div>
          </div>

          {/* FSSAI Registration badge for food safety compliance */}
          <div className={`border rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-xs ${
            kitchen.fssai_status === 'verified'
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              : 'bg-brand-green-pale/60 border-brand-green/20'
          }`}>
            <div className="flex items-center gap-2">
              <Award className={`w-5 h-5 shrink-0 ${
                kitchen.fssai_status === 'verified' ? 'text-emerald-600' : 'text-brand-green'
              }`} />
              <div>
                <p className={`text-[10px] font-bold uppercase tracking-wider ${
                  kitchen.fssai_status === 'verified' ? 'text-emerald-700' : 'text-brand-green'
                }`}>
                  FSSAI Food Safety Compliance
                </p>
                <p className="text-xs font-bold text-brand-charcoal tracking-wide">
                  Reg No. {kitchen.fssai_number}
                </p>
              </div>
            </div>
            {kitchen.fssai_status === 'verified' ? (
              <span className="text-[10px] font-black px-2.5 py-1 bg-emerald-600 text-brand-cream rounded-full uppercase tracking-wider shadow-inner">
                🛡️ Verified
              </span>
            ) : (
              <span className="text-[10px] font-semibold px-2 py-0.5 bg-brand-green text-brand-cream rounded-full uppercase">
                active
              </span>
            )}
          </div>

          {/* The Story Paragraph */}
          <div className="space-y-2">
            <h4 className="text-xs font-black uppercase tracking-widest text-brand-charcoal/60 font-sans">
              Kitchen Story &amp; Philosophy
            </h4>
            <p className="text-sm text-brand-charcoal/80 leading-relaxed font-serif italic bg-white p-4 rounded-2xl border border-brand-sand/50">
              "{kitchen.bio}"
            </p>
          </div>

          {/* Kitchen placeholder photo frame */}
          <div className="space-y-2">
            <h4 className="text-xs font-black uppercase tracking-widest text-brand-charcoal/60 font-sans">
              Kitchen Workspace
            </h4>
            <div className="relative group overflow-hidden rounded-2xl h-44 bg-brand-sand border border-brand-sand">
              <img 
                src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600&auto=format&fit=crop&q=80" 
                alt="Workspace"
                className="w-full h-full object-cover brightness-95"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
                <div>
                  <p className="text-xs text-brand-cream/90 font-bold leading-none">
                    Sanitized Daily &amp; FSSAI Inspected
                  </p>
                  <p className="text-[9px] text-brand-cream/75 mt-1">
                    Prepared under meticulous hygienic protocols in local Bangalore home.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Active Culinary Portions */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-widest text-brand-charcoal/60 font-sans">
              Active Menus Scheduled
            </h4>
            <div className="space-y-3">
              {kitchenMeals.map(meal => {
                const batch = activeBatches.find(b => b.meal_id === meal.id && b.status === 'open');
                const left = batch ? batch.max_servings - batch.servings_booked : 0;
                
                return (
                  <div 
                    key={meal.id} 
                    className="p-3.5 bg-white border border-brand-sand rounded-xl flex items-center justify-between gap-4 hover:border-brand-green/30 transition shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <img 
                        src={meal.image_url} 
                        alt={meal.title}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 border border-brand-sand"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <span className={`inline-block text-[8px] font-bold font-sans uppercase px-1.5 py-0.5 rounded mb-1 ${
                          meal.dietary_tag === 'Pure Veg' || meal.dietary_tag === 'Satvik' || meal.dietary_tag === 'Jain (No Root Veg)'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            : meal.dietary_tag === 'Eggitarian'
                            ? 'bg-amber-50 text-amber-700 border border-amber-100'
                            : 'bg-red-50 text-red-700 border border-red-100'
                        }`}>
                          {meal.dietary_tag}
                        </span>
                        <h5 className="text-sm font-bold text-brand-charcoal leading-snug">
                          {meal.title}
                        </h5>
                        <p className="text-xs font-bold text-brand-green mt-0.5 font-sans">
                          ₹{meal.price_in_inr}
                        </p>
                        <p className="text-[10px] text-brand-charcoal/50 mt-1 font-mono">
                          Nutri-Data: {meal.nutritional_data?.calories ?? 450} kcal · {meal.nutritional_data?.protein_g ?? 12}g Pro · {meal.nutritional_data?.fiber_g ?? 5}g Fib
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      {batch ? (
                        <div className="flex flex-col items-end gap-1.5">
                          <span className="text-[9px] font-bold text-brand-terracotta bg-brand-terracotta/10 px-1.5 py-0.5 rounded leading-none flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {left} left ({batch.meal_time})
                          </span>
                          <button
                            onClick={() => onAddToCart(meal.id, kitchen.id)}
                            className="bg-brand-green text-brand-cream hover:bg-brand-green/90 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs transition"
                          >
                            <ShoppingCart className="w-3 h-3" /> Add
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-brand-charcoal/40 bg-brand-sand/50 p-2 rounded block">
                          No active batch
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Neighbors' Star Reviews & Feedback Section */}
          <div className="space-y-3 pt-2" id="neighbors-reviews-section">
            <h4 className="text-xs font-black uppercase tracking-widest text-brand-charcoal/60 font-sans">
              Recent Neighbors' Reviews ({kitchenReviews.length})
            </h4>
            {kitchenReviews.length === 0 ? (
              <div className="p-4 bg-white border border-brand-sand/50 rounded-2xl text-center">
                <p className="text-xs text-brand-charcoal/50 font-sans italic">
                  No verified guest reviews yet. Be the first to order and leave a review!
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {kitchenReviews.map(review => {
                  const reviewer = profiles.find(p => p.id === review.buyer_id);
                  const reviewerName = reviewer ? reviewer.full_name : 'Verified Neighbor';
                  const reviewerAvatar = reviewer?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100';
                  const reviewBatch = batches.find(b => b.id === review.batch_id);
                  const reviewMeal = reviewBatch ? meals.find(m => m.id === reviewBatch.meal_id) : null;

                  return (
                    <div 
                      key={review.id}
                      className="p-3 bg-white border border-brand-sand/60 rounded-2xl space-y-2 text-left"
                      id={`kitchen-review-${review.id}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <img 
                            src={reviewerAvatar} 
                            alt={reviewerName} 
                            className="w-7 h-7 rounded-full object-cover border border-brand-sand/50"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <p className="text-xs font-bold text-brand-charcoal leading-none font-sans">
                              {reviewerName}
                            </p>
                            <span className="text-[9px] text-brand-charcoal/40 font-mono">
                              Verified Buyer
                            </span>
                          </div>
                        </div>

                        <div className="flex text-brand-ochre scale-90">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i}
                              className={`w-3.5 h-3.5 ${i < (review.rating || 5) ? 'fill-brand-ochre text-brand-ochre' : 'text-brand-sand'}`} 
                            />
                          ))}
                        </div>
                      </div>

                      {review.feedback && (
                        <p className="text-xs text-brand-charcoal/80 pl-1 font-serif italic leading-relaxed">
                          "{review.feedback}"
                        </p>
                      )}

                      {reviewMeal && (
                        <p className="text-[10px] text-brand-green bg-brand-green-pale/35 inline-block px-2 py-0.5 rounded font-sans font-bold">
                          Dish: {reviewMeal.title}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Footer controls */}
        <div className="pt-6 border-t border-brand-sand/50 mt-8 text-center text-xs text-brand-charcoal/50 leading-loose">
          <p>
            You are viewing the verified portfolio of {chefName}. Under current FSSAI regulatory rules, home kitchens are licensed to prepare up to 100 meals daily.
          </p>
        </div>

      </div>
    </div>
  );
}

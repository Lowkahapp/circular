import React, { useState } from 'react';
import { Meal, Kitchen, Batch } from '../types';
import { X, Clock, ShoppingCart, HelpCircle, Sparkles, TrendingUp, CheckCircle, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';

interface MealBookingOverlayProps {
  meal: Meal;
  kitchen: Kitchen;
  batch: Batch;
  onClose: () => void;
  onConfirm: (deliverySlot: string, quantity: number) => void;
}

const LUNCH_SLOTS = [
  { id: '12-1230', label: '12:00 PM - 12:30 PM', badge: 'Early Bird', isPopular: true },
  { id: '1230-1', label: '12:30 PM - 01:00 PM', badge: 'Peak Lunch', isPopular: false },
  { id: '1-130', label: '01:00 PM - 01:30 PM', badge: 'Recommended', isPopular: true },
  { id: '130-2', label: '01:30 PM - 02:00 PM', badge: 'Relaxed Hour', isPopular: false },
  { id: '2-230', label: '02:00 PM - 02:30 PM', badge: 'Late Lunch', isPopular: false }
];

const DINNER_SLOTS = [
  { id: '7-730', label: '07:00 PM - 07:30 PM', badge: 'Early Dinner', isPopular: false },
  { id: '730-8', label: '07:30 PM - 08:00 PM', badge: 'Peak Dinner', isPopular: true },
  { id: '8-830', label: '08:00 PM - 08:30 PM', badge: 'Recommended', isPopular: true },
  { id: '830-9', label: '08:30 PM - 09:00 PM', badge: 'Relaxed Hour', isPopular: false },
  { id: '9-930', label: '09:00 PM - 09:30 PM', badge: 'Late Dinner', isPopular: false }
];

export default function MealBookingOverlay({ meal, kitchen, batch, onClose, onConfirm }: MealBookingOverlayProps) {
  const isLunch = batch.meal_time === 'Lunch';
  const slots = isLunch ? LUNCH_SLOTS : DINNER_SLOTS;
  
  const [selectedSlotId, setSelectedSlotId] = useState<string>(slots[2].label); // Default to Recommended
  const [quantity, setQuantity] = useState<number>(1);
  const remaining = Math.max(0, batch.max_servings - batch.servings_booked);

  const handleConfirm = () => {
    // Pass the actual string label or id
    const finalSlot = slots.find(s => s.id === selectedSlotId || s.label === selectedSlotId)?.label || selectedSlotId;
    onConfirm(finalSlot, quantity);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-black/60 backdrop-blur-xs" id={`meal-booking-overlay-${meal.id}`}>
      {/* Container Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="w-full max-w-lg bg-brand-cream border border-brand-sand rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Header Hero Section (Image and title overview) */}
        <div className="relative h-44 bg-brand-sand shrink-0">
          <img 
            src={meal.image_url} 
            alt={meal.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
          
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-black/40 hover:bg-black/60 text-white transition cursor-pointer"
            id="btn-close-meal-booking"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-4 right-4 text-left">
            <span className="text-[9px] font-black uppercase tracking-widest text-brand-cream bg-brand-green px-2 py-0.5 rounded-md">
              {meal.cuisine_type}
            </span>
            <h3 className="text-xl font-serif font-black text-brand-cream mt-1 leading-tight">
              {meal.title}
            </h3>
            <p className="text-xs text-brand-cream/80 truncate font-semibold">
              Prepared fresh by {kitchen.kitchen_name}
            </p>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 md:p-6 space-y-4 overflow-y-auto">
          {/* Chef Bio Snippet */}
          <div className="flex gap-2.5 items-center bg-white/60 border border-brand-sand/50 p-2.5 rounded-2xl">
            <span className="text-xs font-serif italic text-brand-charcoal/70 leading-relaxed text-left flex-1 min-w-0">
              "{meal.description}"
            </span>
          </div>

          {/* Quantity Controls & Portion details */}
          <div className="flex items-center justify-between border-b border-brand-sand/40 pb-3">
            <div className="text-left">
              <span className="text-[10px] font-black uppercase tracking-wider text-brand-charcoal/50 block">PORTIONS SELECTED</span>
              <span className="text-xs font-bold text-brand-charcoal">₹{meal.price_in_inr} per portion</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 bg-brand-cream border border-brand-sand p-1.5 rounded-xl">
                <button
                  type="button"
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="font-black text-brand-charcoal px-3 py-1 bg-white border border-brand-sand/30 rounded-lg hover:bg-brand-sand/20 active:scale-95 transition"
                  id="btn-dec-qty"
                >
                  -
                </button>
                <span className="text-sm font-black text-brand-charcoal min-w-[28px] text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(q => Math.min(remaining, q + 1))}
                  className="font-black text-brand-charcoal px-3 py-1 bg-white border border-brand-sand/30 rounded-lg hover:bg-brand-sand/20 active:scale-95 transition"
                  id="btn-inc-qty"
                >
                  +
                </button>
              </div>
              <span className="text-[9px] text-brand-terracotta font-black tracking-wide bg-brand-terracotta/5 border border-brand-terracotta/10 px-2 py-1 rounded-md">
                Only {remaining} left!
              </span>
            </div>
          </div>

          {/* DISH TIME SCHEDULER */}
          <div className="space-y-2.5 text-left">
            <div>
              <span className="inline-flex items-center gap-1 text-[10px] uppercase font-black tracking-widest text-brand-green bg-brand-green-pale/70 px-2 rounded-md">
                <Clock className="w-3.5 h-3.5" /> Scheduled Delivery Slot
              </span>
              <h4 className="text-sm font-serif font-black text-brand-green mt-1">
                Select a 30-Minute Delivery Window
              </h4>
              <p className="text-[10px] text-brand-charcoal/50 font-bold leading-normal">
                Ozooba chefs cook and dispatch portions incrementally to ensure warm arrival. Let us know when you would like yours dispatched.
              </p>
            </div>

            {/* Time Slots Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" id="time-picker-slots-grid">
              {slots.map((item) => {
                const isSelected = selectedSlotId === item.label || selectedSlotId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedSlotId(item.id)}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition relative cursor-pointer group ${
                      isSelected
                        ? 'bg-brand-green border-brand-green text-brand-cream shadow-md'
                        : 'bg-white border-brand-sand hover:border-brand-green/30 text-brand-charcoal hover:bg-brand-sand/10'
                    }`}
                    id={`time-slot-${item.id}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-black tracking-tight">{item.label}</span>
                      {isSelected && <CheckCircle className="w-3.5 h-3.5 text-brand-cream shrink-0 ml-1.5" />}
                    </div>
                    
                    <div className="flex items-center justify-between mt-1 w-full">
                      <span className={`text-[9px] font-black uppercase tracking-wider ${
                        isSelected ? 'text-brand-cream/80' : 'text-brand-charcoal/40'
                      }`}>
                        {item.badge}
                      </span>
                      {item.isPopular && (
                        <span className={`text-[8px] font-extrabold px-1.5 py-0.2 rounded-md ${
                          isSelected ? 'bg-white/20 text-brand-cream' : 'bg-brand-green-pale text-brand-green'
                        }`}>
                          🔥 Fast Slot
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-brand-green-pale/35 border border-brand-green/15 rounded-2xl p-3 flex gap-2.5 items-start">
            <Sparkles className="w-4 h-4 text-brand-ochre fill-brand-ochre shrink-0 mt-0.5" />
            <div className="text-[10px] text-brand-charcoal/70 leading-normal font-medium">
              <strong>Freshness guarantee:</strong> Selected slot secures your dispatch block. Delivery time is calibrated so that food exits the home stove exactly 15 minutes before your time slot opens.
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-brand-sand/50 bg-white/50 flex items-center justify-between gap-4 shrink-0">
          <div>
            <span className="text-[10px] text-brand-charcoal/40 block font-bold font-sans">ESTIMATED COST</span>
            <span className="text-xl font-black text-brand-green font-sans leading-none">
              ₹{meal.price_in_inr * quantity}
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="bg-brand-green hover:bg-brand-green-light text-brand-cream border-0 font-bold text-xs py-3 px-6 rounded-2xl flex items-center gap-1.5 transition active:scale-98 shadow-md cursor-pointer"
            id="btn-confirm-delivery-time"
          >
            <ShoppingCart className="w-4 h-4" />
            Keep Slot &amp; Book Portion
          </button>
        </div>
      </motion.div>
    </div>
  );
}

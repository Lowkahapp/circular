/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Order, Meal, Kitchen, OrderStatus } from '../types';
import { 
  Check, 
  ChefHat, 
  Package, 
  MapPin, 
  Clock, 
  Bike, 
  ShoppingBag, 
  TrendingUp, 
  HelpCircle,
  Sparkles,
  RefreshCw,
  Eye,
  CheckCircle2,
  AlertCircle,
  Star
} from 'lucide-react';

interface ActiveOrdersTrackerProps {
  onShowChefView?: () => void;
}

export default function ActiveOrdersTracker({ onShowChefView }: ActiveOrdersTrackerProps) {
  const { orders, meals, kitchens, batches, currentUser, updateOrderStatus, submitOrderFeedback } = useApp();
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});

  // Real-time ticking clock for hot portions packaging countdowns
  const [tickerTime, setTickerTime] = React.useState(new Date());
  React.useEffect(() => {
    const handle = setInterval(() => {
      setTickerTime(new Date());
    }, 1000);
    return () => clearInterval(handle);
  }, []);

  const getFreshnessCountdownText = (packedAtStr?: string) => {
    if (!packedAtStr) {
      return { progressPercent: 100, text: 'Waiting for chef to stamp packed status...' };
    }
    const packedAt = new Date(packedAtStr);
    const lifespanSeconds = 45 * 60; // 45 minute thermal lock validity
    const expiresAt = new Date(packedAt.getTime() + lifespanSeconds * 1000);
    const diffMs = expiresAt.getTime() - tickerTime.getTime();
    
    if (diffMs <= 0) {
      return { progressPercent: 0, text: 'Portions Delivered Warm (Excellent thermal nutrition)' };
    }
    
    const remainingSeconds = Math.max(0, Math.floor(diffMs / 1000));
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    
    const progressPercent = Math.round((remainingSeconds / lifespanSeconds) * 100);
    return {
      progressPercent,
      text: `${mins}:${secs < 10 ? '0' : ''}${secs} remaining inside thermal insulation lock`
    };
  };

  // Get active/recent orders belonging to this buyer (excluding Dispatched if we only want live ones, 
  // or including everything but highlighting active ones)
  const buyerOrders = orders.filter(o => o.buyer_id === currentUser.id);

  if (buyerOrders.length === 0) {
    return null; // Don't show anything if buyer hasn't placed any orders
  }

  const toggleExpand = (id: string) => {
    setExpandedOrders(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Helper mapping of status to details
  const stepsList = [
    { 
      key: 'pending' as OrderStatus, 
      label: 'Order Placed', 
      desc: 'Order received & portion locked',
      icon: ShoppingBag,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      activeColor: 'bg-blue-600',
      lineColor: 'border-blue-500'
    },
    { 
      key: 'preparing' as OrderStatus, 
      label: 'Kitchen Preparing', 
      desc: 'Homemaker active in kitchen',
      icon: ChefHat,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      activeColor: 'bg-purple-600',
      lineColor: 'border-purple-500'
    },
    { 
      key: 'driver_en_route' as OrderStatus, 
      label: 'Driver En Route', 
      desc: 'Eco-packed & in transit',
      icon: Bike,
      color: 'text-brand-ochre',
      bgColor: 'bg-amber-100',
      activeColor: 'bg-brand-ochre',
      lineColor: 'border-amber-500'
    },
    { 
      key: 'delivered' as OrderStatus, 
      label: 'Delivered', 
      desc: 'Portion handover complete',
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
      activeColor: 'bg-emerald-600',
      lineColor: 'border-emerald-500'
    }
  ];

  const getActiveStepIndex = (status: OrderStatus): number => {
    switch (status) {
      case 'Pending Payment':
      case 'Confirmed':
      case 'pending':
        return 0;
      case 'Preparing':
      case 'preparing':
        return 1;
      case 'Ready for Pickup':
      case 'driver_en_route':
        return 2;
      case 'Dispatched':
      case 'delivered':
        return 3;
      default:
        return 0;
    }
  };

  const advanceStatusDemo = (orderId: string, currentStatus: OrderStatus) => {
    const livePipeline: OrderStatus[] = ['pending', 'preparing', 'driver_en_route', 'delivered'];
    const legacyPipeline: OrderStatus[] = ['Pending Payment', 'Confirmed', 'Preparing', 'Ready for Pickup', 'Dispatched'];
    
    // Check if it's currently on the legacy scale
    if (legacyPipeline.includes(currentStatus)) {
      const idx = legacyPipeline.indexOf(currentStatus);
      if (idx !== -1 && idx < legacyPipeline.length - 1) {
        updateOrderStatus(orderId, legacyPipeline[idx + 1]);
      } else {
        updateOrderStatus(orderId, 'Pending Payment');
      }
    } else {
      // Modern live pipeline scale
      const idx = livePipeline.indexOf(currentStatus);
      if (idx !== -1 && idx < livePipeline.length - 1) {
        updateOrderStatus(orderId, livePipeline[idx + 1]);
      } else {
        updateOrderStatus(orderId, 'pending');
      }
    }
  };

  return (
    <div className="space-y-4" id="active-orders-tracker-block">
      {/* Tracker Header */}
      <div className="flex items-center justify-between border-b border-brand-sand/40 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-brand-terracotta shrink-0 animate-pulse" />
          <h3 className="text-sm font-black uppercase tracking-wider text-brand-green flex items-center gap-1 font-sans">
            <TrendingUp className="w-4 h-4 text-brand-terracotta" /> Track My Live Portions ({buyerOrders.length})
          </h3>
        </div>
        <span className="text-[10px] bg-brand-green/5 text-brand-green border border-brand-green/20 font-bold px-2.5 py-0.5 rounded-full">
          Real-time updates
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {buyerOrders.map((o) => {
          // Lookups
          const batch = batches.find(b => b.id === o.batch_id);
          const meal = batch ? meals.find(m => m.id === batch.meal_id) : null;
          const kitchen = meal ? kitchens.find(k => k.id === meal.kitchen_id) : null;
          
          if (!meal || !kitchen || !batch) return null;

          const activeStepIndex = getActiveStepIndex(o.order_status);
          const isFinished = o.order_status === 'Dispatched' || o.order_status === 'delivered';
          const isExpanded = expandedOrders[o.id] !== false; // Default expanded

          return (
            <div 
              key={o.id}
              className="bg-white border border-brand-sand rounded-3xl overflow-hidden shadow-xs transition-all duration-300"
              id={`tracker-card-${o.id}`}
            >
              {/* Order summary header */}
              <div 
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-sand/20 bg-brand-cream/10"
              >
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-2xl bg-brand-sand overflow-hidden shrink-0 border border-brand-sand/50">
                    <img 
                      src={meal.image_url} 
                      alt={meal.title} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="referrer" 
                    />
                  </div>
                  <div>
                    <h4 className="font-serif font-black text-brand-charcoal text-sm leading-tight">
                      {meal.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <p className="text-[11px] text-brand-charcoal/50 font-medium">
                        Portion from <span className="font-bold text-brand-green">{kitchen.kitchen_name}</span> • {o.quantity} Qty
                      </p>
                      {o.delivery_slot && (
                        <span className="inline-flex items-center gap-1 bg-brand-green-pale text-brand-green border border-brand-green/20 text-[9px] font-sans font-black px-1.5 py-0.5 rounded-md" id={`tracker-delivery-slot-${o.id}`}>
                          <Clock className="w-2.5 h-2.5 text-brand-green" /> Scheduled: {o.delivery_slot}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center sm:text-right gap-2 sm:gap-0 sm:flex-col shrink-0">
                  <div className="text-[10px] font-mono text-brand-charcoal/40 font-bold">
                    ORDER ID: {o.id}
                  </div>
                  <div className="text-xs font-black text-brand-green font-sans">
                    Paid ₹{o.total_price} • {batch.meal_time} Portion ({batch.delivery_date.split('-')[2]} Jun)
                  </div>
                </div>
              </div>

              {/* Progress Stepper Block */}
              {isExpanded && (
                <div className="p-5 md:p-6 space-y-6">
                  
                  {/* Stepper Graphic */}
                  <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-4 px-1" id={`stepper-graphic-${o.id}`}>
                    
                    {/* Horizontal Connector bar (Desktop) */}
                    <div className="hidden md:block absolute top-[18px] left-[3%] right-[3%] h-0.5 bg-brand-sand -z-0">
                      <div 
                        className="h-full bg-brand-green transition-all duration-500 rounded-full"
                        style={{ width: `${(activeStepIndex / (stepsList.length - 1)) * 100}%` }}
                      />
                    </div>

                    {/* Vertical Connector bar (Mobile) */}
                    <div className="md:hidden absolute left-[18px] top-4 bottom-4 w-0.5 bg-brand-sand -z-0">
                      <div 
                        className="w-full bg-brand-green transition-all duration-500 rounded-full"
                        style={{ height: `${(activeStepIndex / (stepsList.length - 1)) * 100}%` }}
                      />
                    </div>

                    {stepsList.map((step, idx) => {
                      const StepIcon = step.icon;
                      
                      const isCompleted = idx < activeStepIndex;
                      const isActive = idx === activeStepIndex;
                      const isUpcoming = idx > activeStepIndex;

                      let circleClass = '';
                      let labelClass = 'text-brand-charcoal/40';
                      let descClass = 'text-brand-charcoal/30';

                      if (isCompleted) {
                        circleClass = 'bg-brand-green hover:bg-brand-green-hover text-brand-cream border-brand-green shadow-xs scale-105';
                        labelClass = 'text-brand-green font-bold';
                        descClass = 'text-brand-charcoal/60';
                      } else if (isActive) {
                        circleClass = `${step.bgColor} ${step.color} border-brand-green scale-110 ring-4 ring-brand-green/10 font-bold text-lg animate-pulse`;
                        labelClass = `${step.color} font-black`;
                        descClass = 'text-brand-charcoal/80 font-medium';
                      } else {
                        circleClass = 'bg-white text-brand-charcoal/30 border-brand-sand';
                        labelClass = 'text-brand-charcoal/50 font-semibold';
                        descClass = 'text-brand-charcoal/40';
                      }

                      return (
                        <div 
                          key={step.key} 
                          className="relative z-10 flex md:flex-col items-center md:text-center md:flex-1 gap-3.5 md:gap-2.5 w-full select-none"
                          id={`step-${step.key}-${o.id}`}
                        >
                          {/* Circle Icon */}
                          <div className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all duration-300 shrink-0 ${circleClass}`}>
                            {isCompleted ? (
                              <Check className="w-4 h-4 text-white stroke-[3px]" />
                            ) : (
                              <StepIcon className="w-4 h-4 shrink-0" />
                            )}
                          </div>

                          {/* Words text */}
                          <div className="text-left md:text-center max-w-xs">
                            <p className={`text-xs uppercase tracking-wider font-sans ${labelClass}`}>
                              {step.label}
                            </p>
                            <span className={`text-[10px] block leading-normal mt-0.5 ${descClass}`}>
                              {step.desc}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Chef Prepared Live Cooking Photo Evidence */}
                  {o.prepared_photo_url && (
                    <div className="p-4 border rounded-2xl bg-white border-brand-sand/65 space-y-2 animate-in fade-in duration-300 text-left" id={`buyer-live-photo-box-${o.id}`}>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-black text-brand-green uppercase tracking-wider font-sans">
                          📸 Freshly Prepared Portion Photo
                        </span>
                        <span className="text-[9px] bg-brand-green-pale text-brand-green font-bold font-sans px-2 py-0.5 rounded-full">
                          Live from Kitchen
                        </span>
                      </div>
                      <div className="relative rounded-xl overflow-hidden border border-brand-sand/50 bg-brand-cream/25">
                        <img 
                          src={o.prepared_photo_url} 
                          alt="Freshly Prepared Portion Proof" 
                          className="object-cover w-full h-48 md:h-56"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <p className="text-[10px] text-brand-charcoal/50 leading-relaxed font-sans mt-1">
                        Chef snapped this photo directly from their cooking counter before food dispatch to assure portion weight, hygiene, and hot presentation.
                      </p>
                    </div>
                  )}

                  {/* PREMIUM HYGIENE CHECKLIST & FRESHNESS COUNTDOWN PANEL */}
                  <div className="p-4 border border-brand-sand rounded-3xl bg-neutral-50/50 space-y-3.5 text-left" id={`hygiene-freshness-shield-${o.id}`}>
                    <div className="flex items-center justify-between border-b border-brand-sand/55 pb-2">
                      <span className="text-xs font-serif font-black text-brand-green flex items-center gap-1">
                        🛡️ Induct Hygiene &amp; Freshness Safe Zone
                      </span>
                      <span className="text-[9px] font-bold text-gray-500 uppercase font-mono bg-white px-2 py-0.5 border border-brand-sand/50 rounded-md">
                        {o.cooked_temperature_f ? `🌡️ ${o.cooked_temperature_f}°F Hot cooking` : '🌡️ Pending check'}
                      </span>
                    </div>

                    {/* Checkbox checkpoints display */}
                    <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                      {[
                        'Counter Sanitized 🧼',
                        'Hairnet & Mask On 😷',
                        'Filtered Water Rinse 🥦',
                        'Eco-cellulose Pack Sealed 📦'
                      ].map(task => {
                        const isVerified = (o.hygiene_checked_tasks || []).includes(task);
                        return (
                          <div 
                            key={task} 
                            className={`flex items-center gap-1.5 p-2 rounded-xl transition-all border ${
                              isVerified 
                                ? 'bg-emerald-50/75 border-emerald-100 text-emerald-800 font-extrabold' 
                                : 'bg-white border-neutral-100 text-brand-charcoal/40 font-medium'
                            }`}
                          >
                            <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 ${
                              isVerified ? 'bg-emerald-600 text-white' : 'border border-neutral-300'
                            }`}>
                              {isVerified && <Check className="w-2.5 h-2.5 stroke-[3px]" />}
                            </span>
                            <span className="truncate">{task}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Freshness Countdown Ticker */}
                    <div className="bg-white border border-brand-sand/65 p-3 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-extrabold text-brand-charcoal/70 uppercase tracking-wider font-sans">
                          ⏳ Optimal Freshness Countdown
                        </span>
                        <span className="text-brand-green font-mono font-black" id={`countdown-timer-${o.id}`}>
                          {getFreshnessCountdownText(o.packed_at_time).text}
                        </span>
                      </div>
                      <div className="w-full bg-neutral-100 h-2 rounded-full overflow-hidden relative">
                        <div 
                          className={`h-full transition-all duration-300 rounded-full ${
                            getFreshnessCountdownText(o.packed_at_time).progressPercent > 70 
                              ? 'bg-brand-green' 
                              : getFreshnessCountdownText(o.packed_at_time).progressPercent > 30 
                                ? 'bg-amber-500' 
                                : 'bg-red-500'
                          }`}
                          style={{ width: `${getFreshnessCountdownText(o.packed_at_time).progressPercent}%` }}
                        />
                      </div>
                      <span className="text-[9px] text-brand-charcoal/40 block leading-tight font-sans">
                        Inspired by Wonder's mobile hot-ovens, our insulated bags ensure USDA culinary safety levels are preserved up to checkout.
                      </span>
                    </div>
                  </div>

                  {/* Informational helpful alert callout based on current status */}
                  <div className="p-3 border rounded-2xl bg-brand-cream/30 border-brand-sand/65 flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-brand-green shrink-0 mt-0.5" />
                    <div className="text-xs text-brand-charcoal/80 space-y-1">
                      {['Confirmed', 'pending'].includes(o.order_status) && (
                        <p>
                          Your reservation is locked in! Chef <span className="font-bold">{kitchen.kitchen_name}</span> matches this menu with strict geofencing. Preparation starts shortly.
                        </p>
                      )}
                      {['Preparing', 'preparing'].includes(o.order_status) && (
                        <p>
                          The fires are lit! Chef in <span className="font-bold">{kitchen.kitchen_name}</span> is grinding organic spices and simmering your portions. Complies with FSSAI hygiene standards.
                        </p>
                      )}
                      {['Ready for Pickup', 'driver_en_route'].includes(o.order_status) && (
                        <p>
                          Freshly plated! Your meal is packed in eco-friendly cellulose containers inside the secure insulated box. Waiting for dispatch handover.
                        </p>
                      )}
                      {['Dispatched', 'delivered'].includes(o.order_status) && (
                        <div className="space-y-1.5">
                          <p>
                            Handover complete! The neighborhood distribution loop partner is in transit. Enjoy the pure home flavors of <span className="font-bold">{kitchen.kitchen_name}</span>!
                          </p>
                          <div className="pt-0.5">
                            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider animate-bounce">
                              ✨ Awarded +{o.quantity * 50} Ozooba Points!
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Rating / Written Feedback Section when order is dispatched or delivered */}
                  {['Dispatched', 'delivered'].includes(o.order_status) && (
                    <div className="border-t border-brand-sand/35 pt-5" id={`feedback-module-${o.id}`}>
                      {o.rating !== undefined ? (
                        <div className="bg-emerald-50/40 border border-emerald-100/70 rounded-2xl p-4 md:p-5 space-y-2.5 animate-in fade-in duration-300 text-left">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] text-emerald-800 font-extrabold uppercase tracking-wider bg-emerald-100/50 px-2.5 py-0.5 rounded-full font-sans">
                                Rated Order
                              </span>
                              <div className="flex text-brand-ochre">
                                {Array.from({ length: 5 }).map((_, idx) => (
                                  <Star 
                                    key={idx} 
                                    className={`w-3.5 h-3.5 ${idx < o.rating! ? 'fill-brand-ochre text-brand-ochre' : 'text-brand-sand-hover/30 text-brand-sand'}`} 
                                  />
                                ))}
                              </div>
                            </div>
                            <span className="text-[10px] font-mono text-brand-charcoal/40 font-bold">
                              {o.feedback_date ? new Date(o.feedback_date).toLocaleDateString([], { day: 'numeric', month: 'short' }) : 'Reviewed'}
                            </span>
                          </div>
                          {o.feedback ? (
                            <p className="text-xs text-brand-charcoal/80 bg-white p-3.5 rounded-xl border border-brand-sand/40 font-serif italic leading-relaxed">
                              "{o.feedback}"
                            </p>
                          ) : (
                            <p className="text-xs text-brand-charcoal/40 font-sans italic pl-1">
                              No written comments submitted.
                            </p>
                          )}
                        </div>
                      ) : (
                        <OrderFeedbackForm 
                          orderId={o.id} 
                          onSubmitFeedback={(ratingValue, feedbackText) => {
                            submitOrderFeedback(o.id, ratingValue, feedbackText);
                          }} 
                        />
                      )}
                    </div>
                  )}

                  {/* Built-in Sandbox Simulation Handshake - To simulate the chef console directly */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 bg-brand-green/5 border border-brand-green/20 rounded-2xl">
                    <div className="flex items-center gap-2 text-left self-start sm:self-auto">
                      <Sparkles className="w-4 h-4 text-brand-ochre shrink-0 animate-pulse" />
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-brand-green block leading-none">DEMO SANDBOX SIMULATION</span>
                        <p className="text-[10px] text-brand-charcoal/50 leading-relaxed mt-0.5">
                          Advance steps directly here to test the live buyer stepper rendering in real time!
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 self-end sm:self-auto shrink-0">
                      <button
                        type="button"
                        onClick={() => advanceStatusDemo(o.id, o.order_status)}
                        className="py-1.5 px-3 rounded-xl bg-brand-green text-brand-cream hover:bg-brand-green-hover text-[10px] font-bold flex items-center gap-1 cursor-pointer transition active:scale-95"
                        id={`btn-sandbox-advance-${o.id}`}
                      >
                        <RefreshCw className="w-3 h-3 animate-spin duration-1500" />
                        <span>Simulate Next Phase</span>
                      </button>
                      
                      {onShowChefView && (
                        <button
                          type="button"
                          onClick={onShowChefView}
                          className="py-1.5 px-3 rounded-xl bg-white border border-brand-sand text-brand-green hover:bg-brand-cream text-[10px] font-bold flex items-center gap-1 cursor-pointer transition"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View Chef Console</span>
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface OrderFeedbackFormProps {
  orderId: string;
  onSubmitFeedback: (rating: number, feedback: string) => void;
}

function OrderFeedbackForm({ orderId, onSubmitFeedback }: OrderFeedbackFormProps) {
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [feedbackText, setFeedbackText] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;
    onSubmitFeedback(rating, feedbackText);
  };

  return (
    <div className="bg-brand-sand/15 border border-brand-sand rounded-2xl p-4 md:p-5 space-y-4 animate-in fade-in duration-350 text-left">
      <div className="space-y-1">
        <h4 className="text-xs font-black uppercase tracking-wider text-brand-green font-sans flex items-center gap-1.5">
          <span>⭐ Share your portion feedback</span>
        </h4>
        <p className="text-[11px] text-brand-charcoal/60 leading-relaxed font-sans">
          Help Chef and neighbors with a recipe rating &amp; homecooking review.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Star Rating selector */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-brand-charcoal/50 uppercase font-black tracking-wider">Rating:</span>
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => {
              const starVal = i + 1;
              const isLit = starVal <= (hoverRating || rating);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setRating(starVal)}
                  onMouseEnter={() => setHoverRating(starVal)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-0.5 rounded-sm focus:outline-none focus:ring-1 focus:ring-brand-green/30 hover:scale-110 transition cursor-pointer"
                  id={`btn-star-rating-${orderId}-${starVal}`}
                >
                  <Star 
                    className={`w-5 h-5 transition-colors ${
                      isLit ? 'fill-brand-ochre text-brand-ochre' : 'text-brand-sand'
                    }`} 
                  />
                </button>
              );
            })}
          </div>
          {rating > 0 && (
            <span className="text-[11px] font-bold text-brand-green ml-1">{rating} out of 5 stars</span>
          )}
        </div>

        {/* Written review textbox */}
        <div className="space-y-1">
          <label htmlFor={`feedback-text-${orderId}`} className="block text-[10px] text-brand-charcoal/50 uppercase font-black tracking-wider">
            Written comment (optional):
          </label>
          <textarea
            id={`feedback-text-${orderId}`}
            rows={2}
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            placeholder="Review organic ingredients, packing hygiene, portion richness, etc..."
            className="w-full p-2.5 bg-white border border-brand-sand rounded-xl text-xs text-brand-charcoal focus:outline-none focus:ring-2 focus:ring-brand-green/30 placeholder:text-brand-charcoal/30 font-medium"
          />
        </div>

        {/* Submit button */}
        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={rating === 0}
            className="px-4 py-2 bg-brand-green hover:bg-brand-green-hover text-brand-cream font-bold text-xs rounded-xl shadow-3xs transition disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            id={`btn-submit-feedback-${orderId}`}
          >
            Submit Feedback Review
          </button>
        </div>
      </form>
    </div>
  );
}

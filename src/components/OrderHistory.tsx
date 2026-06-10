/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Order, Meal, Kitchen } from '../types';
import { 
  History, 
  RotateCcw, 
  ShoppingBag, 
  Utensils, 
  ChevronRight, 
  CheckCircle2, 
  Truck, 
  TrendingUp, 
  AlertCircle, 
  Calendar,
  X,
  PlusCircle,
  Clock,
  ExternalLink,
  Loader2
} from 'lucide-react';

interface OrderHistoryProps {
  onOpenCart?: () => void;
  onCloseParent?: () => void;
}

export default function OrderHistory({ onOpenCart, onCloseParent }: OrderHistoryProps) {
  const { orders, batches, meals, kitchens, addToCart, currentUser } = useApp();
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filter orders for active user
  const userOrders = orders
    .filter(o => o.buyer_id === currentUser.id)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const handleReorder = (meal: Meal, kitchen: Kitchen) => {
    setSuccessMsg(null);
    setErrorMsg(null);

    // See if any open batches exist for this meal
    const activeBatch = batches.find(b => b.meal_id === meal.id && b.status === 'open');

    if (!activeBatch) {
      setErrorMsg(`Chef ${kitchen.kitchen_name} has no open batches scheduled for "${meal.title}" right now. Check back soon or request the chef!`);
      // Auto-clear message after 5 seconds
      setTimeout(() => setErrorMsg(null), 5000);
      return;
    }

    // Add to cart using context action
    addToCart(meal.id, kitchen.id);
    setSuccessMsg(`🎉 Added "${meal.title}" to your cart! You can continue to checkout.`);
    
    // Auto-clear message after 8 seconds
    setTimeout(() => setSuccessMsg(null), 8000);
  };

  const formatOrderDate = (isoString: string) => {
    try {
      const dateObj = new Date(isoString);
      return dateObj.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Date unavailable';
    }
  };

  const getStatusStyle = (status: Order['order_status']) => {
    switch (status) {
      case 'Dispatched':
        return 'text-emerald-800 bg-emerald-50 border-emerald-200';
      case 'Ready for Pickup':
        return 'text-sky-800 bg-sky-50 border-sky-200 animate-pulse';
      case 'Preparing':
        return 'text-amber-800 bg-amber-50 border-amber-200 animate-pulse';
      case 'Confirmed':
        return 'text-brand-green bg-brand-green-pale border-brand-green/20';
      default:
        return 'text-brand-charcoal bg-brand-sand/15 border-brand-sand/30';
    }
  };

  if (currentUser.role !== 'buyer') {
    return (
      <div className="bg-white border border-brand-sand rounded-2xl p-5 text-center text-xs text-brand-charcoal/50 leading-relaxed max-w-md mx-auto">
        <Utensils className="w-8 h-8 text-brand-green/35 mx-auto mb-2" />
        <p>Order history is stored specifically for buyer accounts. Switch to your <strong>🏡 Food Lover</strong> account to view previous orders and repeat orders.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4" id="order-history-dashboard">
      <div className="border-b border-brand-sand/40 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-brand-green">
          <History className="w-4 h-4 text-brand-terracotta" />
          <h4 className="text-xs font-black uppercase tracking-wider">
            Heirloom Meal History ({userOrders.length})
          </h4>
        </div>
        <span className="text-[10px] text-brand-charcoal/50 font-bold">
          Quick repeat feasts
        </span>
      </div>

      {/* Dynamic Notifications */}
      {successMsg && (
        <div className="p-3 border rounded-2xl bg-brand-green-pale border-brand-green/20 text-brand-green text-xs font-semibold leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-200 shadow-2xs">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4.5 h-4.5 shrink-0 text-brand-green mt-0.5 sm:mt-0" />
            <p>{successMsg}</p>
          </div>
          {onOpenCart && (
            <button
              onClick={() => {
                onOpenCart();
                if (onCloseParent) onCloseParent();
              }}
              className="py-1 px-3 bg-brand-green hover:bg-brand-green-hover text-brand-cream text-[10px] font-black uppercase tracking-wider rounded-lg transition shrink-0 self-end sm:self-auto cursor-pointer"
            >
              Go to Cart &rarr;
            </button>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="p-3 border rounded-2xl bg-rose-50 border-rose-250 text-rose-800 text-xs font-semibold leading-relaxed flex items-start gap-2 animate-in fade-in duration-200 shadow-2xs">
          <AlertCircle className="w-4.5 h-4.5 shrink-0 text-rose-600 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      )}

      {/* List / Timeline layout */}
      {userOrders.length === 0 ? (
        <div className="bg-white border border-brand-sand/60 rounded-3xl p-6 text-center space-y-3 shadow-2xs">
          <Utensils className="w-10 h-10 text-brand-green/20 mx-auto" />
          <div className="space-y-1">
            <h5 className="text-sm font-serif font-black text-brand-green">Your Pantry is Clean!</h5>
            <p className="text-xs text-brand-charcoal/50 max-w-xs mx-auto leading-relaxed">
              You haven't ordered any meals yet. Browse high-quality home kitchens, pre-book scheduled batches, and build up your historical order deck to claim bonus loyalty points!
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
          {userOrders.map((order) => {
            // Find relevant batch
            const batch = batches.find(b => b.id === order.batch_id);
            const mealId = batch ? batch.meal_id : null;
            
            // Look up matching meal
            const meal = meals.find(m => m.id === mealId);
            const kitchen = meal ? kitchens.find(k => k.id === meal.kitchen_id) : null;

            if (!meal || !kitchen) return null;

            const isBatchOpen = batches.some(b => b.meal_id === meal.id && b.status === 'open');

            return (
              <div 
                key={order.id}
                className="bg-white border border-brand-sand/65 hover:border-brand-green/15 rounded-2xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition duration-200 shadow-3xs text-left"
                id={`order-history-${order.id}`}
              >
                {/* Meal Info & Metadata */}
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <img 
                    src={meal.image_url} 
                    alt={meal.title} 
                    className="w-12 h-12 rounded-xl object-cover border border-brand-sand/40 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h5 className="text-xs font-serif font-black text-brand-green truncate max-w-[200px] sm:max-w-xs">
                        {meal.title}
                      </h5>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border ${getStatusStyle(order.order_status)}`}>
                        {order.order_status}
                      </span>
                    </div>

                    <p className="text-[10px] text-brand-charcoal/50 font-medium">
                      Kitchen: <span className="font-bold text-brand-green">{kitchen.kitchen_name}</span> &bull; {kitchen.metro}
                    </p>

                    <div className="flex items-center gap-3 text-[10px] text-brand-charcoal/50">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-brand-terracotta/70 shrink-0" /> {formatOrderDate(order.created_at)}
                      </span>
                      <span>
                        Qty: <strong className="text-brand-charcoal">{order.quantity}</strong> (₹{order.total_price})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Repeat Order Quick CTA */}
                <div className="self-stretch sm:self-auto flex sm:flex-col items-center justify-between sm:justify-center gap-2 border-t sm:border-t-0 border-brand-sand/30 pt-2.5 sm:pt-0 shrink-0">
                  <div className="text-left sm:text-right">
                    <span className="text-[9px] font-bold text-brand-charcoal/40 block">Available Now?</span>
                    {isBatchOpen ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-100">
                        ● Chef active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-brand-charcoal/30 bg-brand-sand/10 px-1.5 py-0.5 rounded-md border border-brand-sand/20">
                        Unscheduled
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleReorder(meal, kitchen)}
                    className={`py-1.5 px-3 rounded-lg text-[10px] font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-3xs ${
                      isBatchOpen 
                        ? 'bg-brand-green hover:bg-brand-green-hover text-brand-cream active:scale-95' 
                        : 'bg-brand-sand/15 text-brand-charcoal/30 border border-brand-sand/35 cursor-not-allowed'
                    }`}
                    title={isBatchOpen ? 'Order this meal again instantly!' : 'This meal is not scheduled on any open batches right now.'}
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Repeat Feast</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

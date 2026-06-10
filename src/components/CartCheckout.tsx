/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Trash2, Smartphone, ShieldCheck, CheckCircle2, ArrowRight, ArrowLeft, Clock } from 'lucide-react';

interface CartCheckoutProps {
  onClose: () => void;
}

export default function CartCheckout({ onClose }: CartCheckoutProps) {
  const { cart, meals, updateCartQuantity, removeFromCart, placeOrder, kitchens, currentUser } = useApp();
  
  // Checkout Multi-step control
  // 'cart' -> 'upi' -> 'success'
  const [step, setStep] = useState<'cart' | 'upi' | 'success'>('cart');
  const [selectedUpiApp, setSelectedUpiApp] = useState<'gpay' | 'phonepe' | 'paytm' | 'custom'>('gpay');
  const [customUpiId, setCustomUpiId] = useState('user@okaxis');
  const [isProcessing, setIsProcessing] = useState(false);
  const [placedOrders, setPlacedOrders] = useState<any[]>([]);

  if (cart.length === 0 && step !== 'success') {
    return (
      <div className="fixed inset-0 z-50 flex justify-end bg-black/60 shadow-2xl backdrop-blur-xs">
        <div className="w-full max-w-md bg-brand-cream h-screen relative p-6 flex flex-col justify-between animate-in slide-in-from-right duration-350">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-brand-sand pb-4">
              <h3 className="text-lg font-serif font-bold text-brand-green">Your Earth Cart</h3>
              <button onClick={onClose} className="p-1 rounded-full hover:bg-brand-sand">
                <X className="w-6 h-6 text-brand-charcoal" />
              </button>
            </div>
            <div className="text-center py-16 space-y-3">
              <span className="text-4xl text-brand-terracotta">🍃</span>
              <h4 className="font-serif font-bold text-brand-green text-base">Your cart is empty</h4>
              <p className="text-xs text-brand-charcoal/50 max-w-xs mx-auto leading-relaxed">
                Explore the geofenced home kitchens near you and choose delicious, wholesome dishes to begin.
              </p>
              <button 
                onClick={onClose} 
                className="mt-4 px-4 py-2 bg-brand-green text-brand-cream text-xs font-bold rounded-xl"
              >
                Go back exploring
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Calculate pricing breakdown
  const cartMeals = cart.map(item => {
    const meal = meals.find(m => m.id === item.mealId);
    return {
      ...item,
      meal
    };
  }).filter(item => item.meal !== undefined);

  const subtotal = cartMeals.reduce((total, item) => {
    return total + ((item.meal?.price_in_inr || 0) * item.quantity);
  }, 0);

  const packagingFee = 20; // Eco packing flat
  const marketplaceFee = 15; // Platform maintenance
  const deliveryFee = currentUser.is_club_member ? 0 : 35; // Local delivery zeroed for Club Pass members
  
  // Dynamic loyalty discount reduction
  const loyaltyPointsDiscount = currentUser.active_discount || 0;
  const totalAmount = Math.max(0, subtotal + packagingFee + marketplaceFee + deliveryFee - loyaltyPointsDiscount);

  const handleCheckout = () => {
    setStep('upi');
  };

  const handleUpiPay = () => {
    setIsProcessing(true);
    // Simulate UPI secure handshake
    setTimeout(() => {
      const ordersResult = placeOrder();
      setPlacedOrders(ordersResult);
      setIsProcessing(false);
      setStep('success');
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 shadow-2xl backdrop-blur-xs">
      <div className="w-full max-w-md bg-brand-cream h-screen relative p-6 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-350 ease-out">
        
        {/* Step: CART VIEW */}
        {step === 'cart' && (
          <div className="flex flex-col h-full justify-between">
            <div className="space-y-4 overflow-y-auto pr-1">
              <div className="flex items-center justify-between border-b border-brand-sand pb-4 shrink-0">
                <div>
                  <h3 className="text-lg font-serif font-black text-brand-green leading-none">Your Cart</h3>
                  <span className="text-[10px] text-brand-terracotta font-semibold uppercase font-sans tracking-wide mt-1 block">
                    {cart.length} authentic dishes chosen
                  </span>
                </div>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-brand-sand" id="btn-cart-close">
                  <X className="w-5 h-5 text-brand-charcoal" />
                </button>
              </div>

              {/* Items list */}
              <div className="space-y-3">
                {cartMeals.map((item) => {
                  const m = item.meal!;
                  const itemKitchen = kitchens.find(k => k.id === item.kitchenId);
                  
                  return (
                    <div 
                      key={m.id} 
                      className="p-3 bg-white border border-brand-sand/60 rounded-2xl flex items-center justify-between gap-3 shadow-xs"
                      id={`cart-item-${m.id}`}
                    >
                      <img 
                        src={m.image_url} 
                        alt={m.title}
                        className="w-12 h-12 rounded-xl object-cover border border-brand-sand/50 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      
                      <div className="flex-1 min-w-0 text-left">
                        <p className="text-[9px] text-brand-charcoal/50 leading-none mb-0.5">
                          {itemKitchen?.kitchen_name || 'Home Kitchen'}
                        </p>
                        <h4 className="text-xs font-bold text-brand-charcoal truncate">
                          {m.title}
                        </h4>
                        <div className="flex flex-col gap-0.5 mt-0.5">
                          <p className="text-xs font-black text-brand-green font-sans">
                            ₹{m.price_in_inr} each
                          </p>
                          {item.delivery_slot && (
                            <span className="inline-flex items-center gap-1 bg-brand-green-pale text-brand-green font-sans font-black text-[9px] px-1.5 py-0.5 rounded mt-0.5 w-fit" id={`cart-item-slot-${m.id}`}>
                              <Clock className="w-2.5 h-2.5" /> {item.delivery_slot}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Quantity Controller */}
                      <div className="flex items-center gap-1.5 bg-brand-cream border border-brand-sand px-2 py-1 rounded-lg shrink-0">
                        <button 
                          onClick={() => updateCartQuantity(m.id, item.quantity - 1)}
                          className="text-brand-charcoal font-black hover:text-brand-green text-xs px-1"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold text-brand-charcoal min-w-[14px] text-center">
                          {item.quantity}
                        </span>
                        <button 
                          onClick={() => updateCartQuantity(m.id, item.quantity + 1)}
                          className="text-brand-charcoal font-black hover:text-brand-green text-xs px-1"
                        >
                          +
                        </button>
                      </div>

                      {/* Delete */}
                      <button 
                        onClick={() => removeFromCart(m.id)}
                        className="text-brand-charcoal/40 hover:text-brand-terracotta p-1 shrink-0"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Single Kitchen Warning message */}
              <p className="text-[10px] text-brand-charcoal/40 italic leading-relaxed px-1">
                * Note: Ozooba operates on a direct home kitchen delivery loop. Adding meals from different kitchens replaces items to protect local kitchen pickup cycles.
              </p>

              {/* Price break section */}
              <div className="bg-brand-sand/35 border border-brand-sand/50 rounded-2xl p-4 space-y-2 mt-4 text-xs">
                <div className="flex items-center justify-between text-brand-charcoal/70">
                  <span>Subtotal</span>
                  <span className="font-sans font-bold">₹{subtotal}</span>
                </div>
                <div className="flex items-center justify-between text-brand-charcoal/70">
                  <span>Plated Eco-Packaging Fee</span>
                  <span className="font-sans font-medium">₹{packagingFee}</span>
                </div>
                <div className="flex items-center justify-between text-brand-charcoal/70 grid-cols-2">
                  <span>Platform Marketplace Support</span>
                  <span className="font-sans font-medium">₹{marketplaceFee}</span>
                </div>
                <div className="flex items-center justify-between text-brand-charcoal/70">
                  <span>Local Delivery Partner Trip</span>
                  {currentUser.is_club_member ? (
                    <span className="font-sans font-black text-brand-green bg-brand-green/10 px-2 py-0.5 rounded-lg text-[10px]">
                      Club Pass Waived (₹0)
                    </span>
                  ) : (
                    <span className="font-sans font-medium">₹{deliveryFee}</span>
                  )}
                </div>
                {loyaltyPointsDiscount > 0 && (
                  <div className="flex items-center justify-between text-emerald-700 bg-emerald-50 px-2 py-1.5 rounded-xl border border-emerald-100 font-bold">
                    <span className="flex items-center gap-1">✨ Redeemed Loyalty Discount</span>
                    <span className="font-sans">-₹{loyaltyPointsDiscount}</span>
                  </div>
                )}
                <div className="border-t border-brand-sand/50 my-2 pt-2 flex items-center justify-between text-brand-green font-bold text-sm">
                  <span>Grand Total</span>
                  <span className="font-sans font-black">₹{totalAmount}</span>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-brand-sand shrink-0">
              <button
                onClick={handleCheckout}
                className="w-full bg-brand-green text-brand-cream hover:bg-brand-green/95 py-3.5 rounded-2xl font-bold text-sm shadow-md flex items-center justify-center gap-2 transition"
                id="btn-checkout-proceed"
              >
                Proceed to Pay ₹{totalAmount} <ArrowRight className="w-4 h-4" />
              </button>
              <div className="flex items-center justify-center gap-1.5 mt-2 text-[10px] text-emerald-800 font-bold justify-center font-sans">
                <ShieldCheck className="w-3.5 h-3.5" /> FSSAI-compliant packaging guidelines applied
              </div>
            </div>
          </div>
        )}

        {/* Step: MOCK UPI PORTAL */}
        {step === 'upi' && (
          <div className="flex flex-col h-full justify-between">
            <div className="space-y-5">
              <div className="flex items-center gap-2 border-b border-brand-sand pb-4">
                <button 
                  onClick={() => setStep('cart')}
                  className="p-1 rounded-full hover:bg-brand-sand text-brand-charcoal/60"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h3 className="text-base font-serif font-bold text-brand-green">Secure UPI Checkout</h3>
                  <p className="text-[10px] text-brand-charcoal/50 leading-none">Powered by BHIM UPI Gateway</p>
                </div>
              </div>

              {/* Amount reminder banner */}
              <div className="bg-brand-green-pale/50 border border-brand-green/20 rounded-2xl p-4 text-center">
                <p className="text-[10px] font-sans text-brand-charcoal/60 uppercase tracking-widest font-bold">Paying To Ozooba Marketplace</p>
                <p className="text-2xl font-black text-brand-green font-sans mt-0.5">₹{totalAmount}</p>
              </div>

              {/* App selectors */}
              <div className="space-y-2.5">
                <p className="text-xs font-black uppercase tracking-wider text-brand-charcoal/60">Choose UPI Application</p>
                
                <button
                  type="button"
                  onClick={() => setSelectedUpiApp('gpay')}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition ${
                    selectedUpiApp === 'gpay' 
                      ? 'border-brand-green bg-brand-green-pale/40 font-bold' 
                      : 'border-brand-sand bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-5 h-5 text-indigo-600 shrink-0" />
                    <span className="text-xs text-brand-charcoal font-semibold">Google Pay (gpay@axis)</span>
                  </div>
                  {selectedUpiApp === 'gpay' && <div className="w-4 h-4 rounded-full bg-brand-green flex items-center justify-center text-brand-cream text-[9px] font-black">✓</div>}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedUpiApp('phonepe')}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition ${
                    selectedUpiApp === 'phonepe' 
                      ? 'border-brand-green bg-brand-green-pale/40 font-bold' 
                      : 'border-brand-sand bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-5 h-5 text-purple-600 shrink-0" />
                    <span className="text-xs text-brand-charcoal font-semibold">PhonePe (user@ybl)</span>
                  </div>
                  {selectedUpiApp === 'phonepe' && <div className="w-4 h-4 rounded-full bg-brand-green flex items-center justify-center text-brand-cream text-[9px] font-black">✓</div>}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedUpiApp('paytm')}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition ${
                    selectedUpiApp === 'paytm' 
                      ? 'border-brand-green bg-brand-green-pale/40 font-bold' 
                      : 'border-brand-sand bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-5 h-5 text-cyan-600 shrink-0" />
                    <span className="text-xs text-brand-charcoal font-semibold">Paytm (mobile@paytm)</span>
                  </div>
                  {selectedUpiApp === 'paytm' && <div className="w-4 h-4 rounded-full bg-brand-green flex items-center justify-center text-brand-cream text-[9px] font-black">✓</div>}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedUpiApp('custom')}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition ${
                    selectedUpiApp === 'custom' 
                      ? 'border-brand-green bg-brand-green-pale/40 font-bold' 
                      : 'border-brand-sand bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-5 h-5 text-brand-terracotta shrink-0" />
                    <span className="text-xs text-brand-charcoal font-semibold">Other Custom Virtual Address</span>
                  </div>
                  {selectedUpiApp === 'custom' && <div className="w-4 h-4 rounded-full bg-brand-green flex items-center justify-center text-brand-cream text-[9px] font-black">✓</div>}
                </button>
              </div>

              {selectedUpiApp === 'custom' && (
                <div className="p-3 bg-white border border-brand-sand rounded-xl">
                  <label className="block text-[10px] font-bold text-brand-charcoal/50 uppercase mb-1">Enter UPI ID</label>
                  <input 
                    type="text" 
                    value={customUpiId}
                    onChange={(e) => setCustomUpiId(e.target.value)}
                    className="w-full text-xs font-mono p-2 border border-brand-sand rounded-lg focus:outline-none"
                    placeholder="e.g. mobile@okaxis"
                  />
                </div>
              )}
            </div>

            {/* Bottom pay button */}
            <div className="pt-4 border-t border-brand-sand shrink-0">
              <button
                onClick={handleUpiPay}
                disabled={isProcessing}
                className="w-full bg-brand-green text-brand-cream hover:bg-brand-green/95 py-3.5 rounded-2xl font-bold text-sm shadow-md flex items-center justify-center gap-2 transition disabled:opacity-50"
                id="btn-upi-pay-submit"
              >
                {isProcessing ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-brand-cream border-t-transparent rounded-full animate-spin" />
                    Contacting Bank...
                  </span>
                ) : (
                  <span>Submit Payment (UPI PIN Screen)</span>
                )}
              </button>
              <p className="text-[10px] text-center text-brand-charcoal/40 mt-2 leading-relaxed">
                By ticking pay, you authorize the mock bank escrow setup. All portions booked are updated instantly.
              </p>
            </div>
          </div>
        )}

        {/* Step: SUCCESS DISCHARGE SCREEN */}
        {step === 'success' && (
          <div className="flex flex-col h-full justify-between items-center text-center py-10">
            <div className="my-auto space-y-4">
              <CheckCircle2 className="w-16 h-16 text-brand-green mx-auto animate-bounce" />
              <h3 className="text-2xl font-serif font-black text-brand-green leading-tight">
                Order Received!
              </h3>
              <p className="text-xs text-brand-charcoal/80 max-w-xs mx-auto leading-relaxed">
                Your UPI payment was verified. The home kitchen has been notified and is beginning prep cycles for your meal!
              </p>

              {/* Placed order details summary */}
              <div className="bg-brand-green-pale/40 border border-brand-green/10 rounded-2xl p-4 text-xs space-y-1 text-left">
                <p className="font-bold text-brand-green uppercase tracking-wider text-[9px] mb-1">Receipt details</p>
                {placedOrders.map(o => (
                  <div key={o.id} className="flex justify-between items-center text-[11px]">
                    <span className="text-brand-charcoal/60 truncate max-w-[200px]">Order ID: {o.id}</span>
                    <span className="font-bold text-brand-charcoal font-sans">₹{o.total_price}</span>
                  </div>
                ))}
                <div className="border-t border-brand-sand/50 my-2 pt-1.5 flex justify-between text-brand-charcoal font-bold text-[11px]">
                  <span>Status</span>
                  <span className="text-emerald-700">Confirmed (Paid)</span>
                </div>
              </div>

              <p className="text-[10px] text-brand-charcoal/50 max-w-xs leading-relaxed italic">
                * Transition Notice: These orders map structure-perfectly to standard PostgreSQL/Supabase database tables. Look under "Chef Console" to see this order flow inside the pipeline!
              </p>
            </div>

            <button
              onClick={() => {
                setStep('cart');
                onClose();
              }}
              className="w-full bg-brand-green text-brand-cream hover:bg-brand-green/95 py-3 rounded-2xl font-bold text-xs shadow-xs transition"
              id="btn-success-dismiss"
            >
              Complete Checkout
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

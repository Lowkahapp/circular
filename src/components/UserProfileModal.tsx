/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import OrderHistory from './OrderHistory';
import { 
  X, 
  Award, 
  Coins, 
  Sparkles, 
  Tag, 
  Gift, 
  CheckCircle2, 
  AlertCircle, 
  User, 
  Phone, 
  ShieldCheck, 
  ArrowRight,
  TrendingUp,
  CreditCard,
  History
} from 'lucide-react';

interface UserProfileModalProps {
  onClose: () => void;
  onOpenCart?: () => void;
}

export default function UserProfileModal({ onClose, onOpenCart }: UserProfileModalProps) {
  const { currentUser, redeemPoints } = useApp();
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'loyalty' | 'orders'>('loyalty');

  const points = currentUser.lowkah_points ?? 0;
  const activeDiscount = currentUser.active_discount ?? 0;

  // Tier level calculations
  let tierName = 'Bronze Sprout';
  let tierColor = 'text-amber-700 bg-amber-50 border-amber-200';
  let nextTierPoints = 200;
  
  if (points >= 500) {
    tierName = 'Imperial Feastmaster';
    tierColor = 'text-sky-800 bg-sky-50 border-sky-200';
    nextTierPoints = 1000;
  } else if (points >= 300) {
    tierName = 'Golden Patron';
    tierColor = 'text-yellow-850 bg-yellow-50 border-yellow-200';
    nextTierPoints = 500;
  } else if (points >= 150) {
    tierName = 'Silver Hearth';
    tierColor = 'text-slate-700 bg-slate-50 border-slate-250';
    nextTierPoints = 300;
  }

  const progressPercent = Math.min(100, (points / nextTierPoints) * 100);

  // Discount options
  const discountOffers = [
    {
      id: 'd-25',
      title: '₹25 Meal Coupon',
      points_cost: 50,
      discount_value: 25,
      description: 'Redeem 50 points to deduct ₹25 from your next checkout basket.'
    },
    {
      id: 'd-50',
      title: '₹50 Meal Coupon',
      points_cost: 100,
      discount_value: 50,
      description: 'Redeem 100 points to deduct ₹50 from your next checkout basket.'
    },
    {
      id: 'd-100',
      title: '₹100 Meal Coupon',
      points_cost: 200,
      discount_value: 100,
      description: 'Our maximum value voucher. Deducts ₹100 from your order total.'
    }
  ];

  const handleRedeemDiscount = (offer: typeof discountOffers[0]) => {
    setSuccessMsg(null);
    setErrorMsg(null);

    if (points < offer.points_cost) {
      setErrorMsg(`Insufficient points. You need ${offer.points_cost - points} more Ozooba Points to unlock this coupon.`);
      return;
    }

    const success = redeemPoints(currentUser.id, offer.points_cost, offer.discount_value);
    if (success) {
      setSuccessMsg(`🎉 Success! Redeemed ${offer.points_cost} points. A ₹${offer.discount_value} discount has been added to your profile and will automatically be subtracted at checkout.`);
    } else {
      setErrorMsg('Transaction failed. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div 
        className="w-full max-w-lg bg-brand-cream border border-brand-sand rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200 text-left"
        id="user-profile-loyalty-modal"
      >
        {/* Background Accent Gradients */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-green/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-brand-terracotta/5 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-brand-sand/50 pb-4 mb-5 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="bg-brand-green/10 text-brand-green p-2 rounded-xl">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-serif font-black text-brand-green leading-none">
                My Profile Panel
              </h3>
              <p className="text-[10px] text-brand-terracotta uppercase tracking-wider font-extrabold mt-1">
                Ozooba Earth &amp; Hearth Loyalty Hub
              </p>
            </div>
          </div>
          
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-full hover:bg-brand-sand/50 text-brand-charcoal/60 transition cursor-pointer"
            id="btn-close-profile-modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body Container with customized scrolling */}
        <div className="space-y-6 overflow-y-auto pr-1 flex-1 pb-4 relative z-10">
          
          {/* User Details Block */}
          <div className="bg-white border border-brand-sand/65 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4 shadow-2xs">
            <img 
              src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'} 
              alt={currentUser.full_name} 
              className="w-14 h-14 rounded-full object-cover border-2 border-brand-green/20"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1 text-center sm:text-left space-y-1">
              <h4 className="text-base font-serif font-black text-brand-green leading-none">
                {currentUser.full_name}
              </h4>
              <p className="text-xs text-brand-charcoal/60 flex items-center justify-center sm:justify-start gap-1">
                <Phone className="w-3.5 h-3.5 text-brand-terracotta/75 shrink-0" /> {currentUser.phone_number}
              </p>
              <div className="inline-flex gap-1.5 mt-1">
                <span className="text-[9px] font-bold px-2 py-0.5 bg-brand-green text-brand-cream rounded-full uppercase leading-none">
                  {currentUser.role === 'buyer' ? '🏡 Food Lover (Buyer)' : '🍳 Home Chef'}
                </span>
                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase leading-none border ${tierColor}`}>
                  {tierName}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border border-brand-sand/80 p-1 gap-1 bg-brand-sand/20 rounded-2xl select-none">
            <button
              onClick={() => setActiveTab('loyalty')}
              className={`flex-grow flex-shrink-0 basis-0 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'loyalty'
                  ? 'bg-white text-brand-green shadow-xs border border-brand-sand/40'
                  : 'text-brand-charcoal/50 hover:text-brand-green/80 hover:bg-white/30'
              }`}
              id="tab-profile-loyalty"
            >
              <Award className="w-3.5 h-3.5 shrink-0 text-brand-terracotta" />
              <span>Loyalty Club</span>
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`flex-grow flex-shrink-0 basis-0 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-white text-brand-green shadow-xs border border-brand-sand/40'
                  : 'text-brand-charcoal/50 hover:text-brand-green/80 hover:bg-white/30'
              }`}
              id="tab-profile-orders"
            >
              <History className="w-3.5 h-3.5 shrink-0 text-brand-terracotta" />
              <span>Past Orders</span>
            </button>
          </div>


          {activeTab === 'loyalty' ? (
            <>
              {/* Active Balance Indicator Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* LEDGER CARD */}
                <div className="bg-brand-green/5 border border-brand-green/15 rounded-2xl p-4 flex flex-col justify-between text-center min-h-[110px]">
                  <span className="text-[10px] font-black uppercase text-brand-charcoal/50 block tracking-wider">
                    Accumulated Balance
                  </span>
                  <div className="flex items-center justify-center gap-1.5 my-1.5">
                    <Coins className="w-6 h-6 text-brand-ochre animate-pulse shrink-0" />
                    <span className="text-3xl font-serif font-black text-brand-green leading-none">{points}</span>
                    <Sparkles className="w-4.5 h-4.5 text-brand-ochre shrink-0" />
                  </div>
                  <span className="text-[9.5px] font-black uppercase tracking-wider text-brand-green block">
                    Ozooba Points Active
                  </span>
                </div>

                {/* VOUCHER CARD */}
                <div className="bg-amber-50/40 border border-brand-ochre/20 rounded-2xl p-4 flex flex-col justify-between text-center min-h-[110px]">
                  <span className="text-[10px] font-black uppercase text-brand-charcoal/50 block tracking-wider">
                    Claimed Meal Discounts
                  </span>
                  <div className="flex items-center justify-center gap-2 my-1.5">
                    <Tag className="w-5 h-5 text-brand-terracotta shrink-0" />
                    <span className="text-3xl font-serif font-black text-brand-terracotta leading-none">₹{activeDiscount}</span>
                  </div>
                  {activeDiscount > 0 ? (
                    <span className="text-[9.5px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-150 px-2 py-0.5 rounded-md leading-none self-center">
                      Active at Checkout!
                    </span>
                  ) : (
                    <span className="text-[9.5px] font-semibold text-brand-charcoal/40 block">
                      No discount applied yet
                    </span>
                  )}
                </div>

              </div>

              {/* Tier progress gauge */}
              <div className="space-y-2 border border-brand-sand/50 rounded-2xl p-4 bg-white shadow-2xs">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-brand-charcoal flex items-center gap-1">
                    <TrendingUp className="w-4 h-4 text-brand-green" /> Progress to Next Prestige Tier
                  </span>
                  <span className="font-mono font-bold text-brand-green">{points} / {nextTierPoints} PTS</span>
                </div>
                
                {/* Gauge slider bar */}
                <div className="w-full h-2.5 bg-brand-sand/30 border border-brand-sand/20 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand-green rounded-full transition-all duration-700"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <p className="text-[10px] text-brand-charcoal/50 leading-relaxed pt-0.5">
                  Every completed delivery awards <strong>50 points</strong> automatically! Earn {Math.max(0, nextTierPoints - points)} more points to advance.
                </p>
              </div>

              {/* LOYALTY HUB REDEMPTION SECTION */}
              <div className="space-y-3.5">
                <div className="border-b border-brand-sand/40 pb-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-brand-green flex items-center gap-1.5">
                    <Gift className="w-3.5 h-3.5 text-brand-terracotta" /> Redeem points for meal discounts
                  </h4>
                  <p className="text-[10px] text-brand-charcoal/50 mt-0.5">
                    Redeem your points for cash-deduction coupons. Discounts accumulate and apply instantly to your next order transaction!
                  </p>
                </div>

                {/* Notification triggers */}
                {successMsg && (
                  <div className="p-3.5 border rounded-2xl bg-brand-green-pale border-brand-green/20 text-brand-green text-xs font-semibold leading-relaxed flex items-start gap-2 animate-in fade-in duration-200">
                    <CheckCircle2 className="w-4.5 h-4.5 shrink-0 text-brand-green mt-0.5" />
                    <p>{successMsg}</p>
                  </div>
                )}

                {errorMsg && (
                  <div className="p-3.5 border rounded-2xl bg-rose-50 border-rose-200 text-rose-800 text-xs font-semibold leading-relaxed flex items-start gap-2 animate-in fade-in duration-200">
                    <AlertCircle className="w-4.5 h-4.5 shrink-0 text-rose-600 mt-0.5" />
                    <p>{errorMsg}</p>
                  </div>
                )}

                {/* Voucher listings */}
                <div className="space-y-2.5">
                  {discountOffers.map((offer) => {
                    const canAfford = points >= offer.points_cost;
                    
                    return (
                      <div 
                        key={offer.id}
                        className={`border rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 transition duration-200 ${
                          canAfford 
                            ? 'border-brand-sand bg-white/80 hover:border-brand-green/20 hover:bg-brand-green-pale/5' 
                            : 'border-brand-sand/40 bg-brand-sand/5 opacity-70'
                        }`}
                      >
                        <div className="flex items-start gap-3 flex-1">
                          <div className={`p-2.5 rounded-xl shrink-0 ${
                            canAfford ? 'bg-brand-green-pale text-brand-green' : 'bg-brand-sand/20 text-brand-charcoal/30'
                          }`}>
                            <Tag className="w-5 h-5 stroke-[2.5px]" />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-brand-charcoal">{offer.title}</span>
                              <span className="text-[9px] font-extrabold font-mono text-brand-green bg-brand-green-pale/80 border border-brand-green/10 px-1.5 rounded">
                                {offer.points_cost} PTS
                              </span>
                            </div>
                            <p className="text-[11px] text-brand-charcoal/50 leading-relaxed">
                              {offer.description}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRedeemDiscount(offer)}
                          disabled={!canAfford}
                          className={`py-2 px-4 rounded-xl text-[11px] font-bold transition whitespace-nowrap cursor-pointer shrink-0 ${
                            canAfford 
                              ? 'bg-brand-green text-brand-cream hover:bg-brand-green-hover active:scale-95' 
                              : 'bg-brand-sand/20 text-brand-charcoal/30 cursor-not-allowed border border-brand-sand/30'
                          }`}
                        >
                          Redeem Coupon
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Verification Footnotes */}
              <div className="p-3 bg-brand-sand/15 border border-brand-sand/30 rounded-2xl flex items-start gap-2.5">
                <ShieldCheck className="w-4.5 h-4.5 text-brand-green shrink-0 mt-0.5" />
                <p className="text-[10px] text-brand-charcoal/55 leading-relaxed">
                  Ozooba points are earned purely by supporting verified local kitchen partners. All points balances and active discount coupons are maintained securely per user session state.
                </p>
              </div>
            </>
          ) : (
            <OrderHistory onOpenCart={onOpenCart} onCloseParent={onClose} />
          )}

        </div>

      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Award, 
  Gift, 
  Coffee, 
  Sparkles, 
  Coins, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  Heart
} from 'lucide-react';

export default function LoyaltyPointsCard() {
  const { currentUser, redeemPoints } = useApp();
  const [redeemSuccessMsg, setRedeemSuccessMsg] = useState<string | null>(null);
  const [redeemErrorMsg, setRedeemErrorMsg] = useState<string | null>(null);

  // Fallback to 0 if lowkah_points is undefined
  const points = currentUser.lowkah_points ?? 0;

  // Determine loyalty tier based on points
  let tierName = 'Bronze Sprout';
  let tierColor = 'text-amber-700 bg-amber-50 border-amber-250';
  let nextTierPoints = 200;
  let remainingForNext = nextTierPoints - points;

  if (points >= 500) {
    tierName = 'Imperial Feastmaster';
    tierColor = 'text-sky-800 bg-sky-50 border-sky-300';
    nextTierPoints = 1000;
    remainingForNext = Math.max(0, 1000 - points);
  } else if (points >= 300) {
    tierName = 'Golden Patron';
    tierColor = 'text-yellow-800 bg-yellow-50 border-yellow-200';
    nextTierPoints = 500;
    remainingForNext = 500 - points;
  } else if (points >= 150) {
    tierName = 'Silver Hearth';
    tierColor = 'text-slate-700 bg-slate-50 border-slate-200';
    nextTierPoints = 300;
    remainingForNext = 300 - points;
  }

  // Calculate percentage of tier progress
  const progressPercent = Math.min(100, (points / nextTierPoints) * 100);

  // homeland reward options for redemption
  const rewards = [
    {
      id: 'r-1',
      title: 'Homeland Masala Chai',
      points_cost: 60,
      description: 'Simmered with ginger, direct cardamom from Kerala, and organic raw jaggery.',
      icon: Coffee,
      category: 'Beverage Boost'
    },
    {
      id: 'r-2',
      title: 'Traditional Filter Coffee Shot',
      points_cost: 80,
      description: 'Classic double-strength decoction frothed high with creamy A2 dairy milk.',
      icon: Coffee,
      category: 'Beverage Boost'
    },
    {
      id: 'r-3',
      title: 'Sweet Saffron Almond Milk',
      points_cost: 120,
      description: 'Warm, slow-boiled almond milk infused with real Kashmiri saffron strands.',
      icon: Coffee,
      category: 'Premium Tonic'
    },
    {
      id: 'r-4',
      title: 'Biodegradable Neem Bio-Spoons',
      points_cost: 160,
      description: 'Set of 3 hand-carved, non-toxic organic neem-wood spoons for home feasting.',
      icon: Gift,
      category: 'Eco Tableware'
    },
    {
      id: 'r-5',
      title: '₹100 Homeland Voucher',
      points_cost: 200,
      description: 'A dedicated discount applied on your next scheduled family batch order.',
      icon: Coins,
      category: 'Cash Reward'
    }
  ];

  const handleRedeem = (rewardId: string, title: string, cost: number) => {
    setRedeemSuccessMsg(null);
    setRedeemErrorMsg(null);

    if (points < cost) {
      setRedeemErrorMsg(`Insufficient points. You need ${cost - points} more Ozooba Points to claim ${title}.`);
      return;
    }

    const success = redeemPoints(currentUser.id, cost);
    if (success) {
      setRedeemSuccessMsg(`🎉 Claimed successfully! ${title} is added to your account benefits. Present this badge on delivery.`);
      // Clear message after 6 seconds
      setTimeout(() => {
        setRedeemSuccessMsg(null);
      }, 6000);
    } else {
      setRedeemErrorMsg('Failed to process. Please try again.');
    }
  };

  // Only display if the user role is buyer
  if (currentUser.role !== 'buyer') {
    return (
      <div className="bg-white border border-brand-sand rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row items-center gap-4 text-left">
        <Award className="w-10 h-10 text-brand-green/30" />
        <div>
          <h4 className="text-sm font-bold text-brand-green uppercase tracking-wide">Ozooba Points Hub</h4>
          <p className="text-xs text-brand-charcoal/50 leading-relaxed mt-1">
            Loyalty system is designed specifically for buyers. Switch to the <strong>🏡 Food Lover (Buyer)</strong> profile using the top-right advisor menu to review points and claim premium kitchen bonuses!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-brand-sand rounded-3xl p-5 md:p-6 shadow-xs space-y-6" id="lowkah-points-panel">
      {/* Visual Loyalty Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-sand/30 pb-4">
        <div className="space-y-1 text-left">
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-brand-terracotta shrink-0" />
            <h3 className="text-base font-serif font-black text-brand-green">
              Ozooba Points Loyalty Club
            </h3>
          </div>
          <p className="text-[11px] text-brand-charcoal/60 max-w-lg">
            Every home-prepared portion ordered earns you <strong>50 loyalty points</strong> upon completed delivery. Retain continuous wellness and get rewarded!
          </p>
        </div>

        {/* Level badge */}
        <div className={`self-start sm:self-auto shrink-0 border px-3 py-1.5 rounded-full text-xs font-black tracking-wide flex items-center gap-1.5 ${tierColor}`}>
          <Award className="w-4 h-4 shrink-0" />
          <span>{tierName}</span>
        </div>
      </div>

      {/* Point Counter Display & Gauge Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Large point count */}
        <div className="md:col-span-4 bg-brand-cream/45 border border-brand-sand/65 rounded-2xl p-5 text-center space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-brand-charcoal/50 block">Your Current Balance</span>
          <div className="flex items-center justify-center gap-1">
            <span className="text-4xl font-serif font-black text-brand-green leading-none">{points}</span>
            <Sparkles className="w-5 h-5 text-brand-ochre shrink-0 animate-pulse" />
          </div>
          <span className="text-[10px] font-bold text-brand-terracotta tracking-wide block uppercase">Ozooba Points</span>
        </div>

        {/* Progress gauge toward next tier */}
        <div className="md:col-span-8 space-y-2.5 text-left">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-brand-charcoal">Progress to Next Tier</span>
            <span className="font-mono font-bold text-brand-green">{points} / {nextTierPoints} PTS</span>
          </div>
          {/* Progress bar wrapper */}
          <div className="w-full h-3 bg-brand-sand/40 border border-brand-sand/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-brand-green rounded-full transition-all duration-700"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {remainingForNext > 0 ? (
            <p className="text-[10px] text-brand-charcoal/50 leading-relaxed">
              Earn <strong>{remainingForNext} more points</strong> (order {Math.ceil(remainingForNext / 50)} more portions) to unlock the next prestige status & reward privileges.
            </p>
          ) : (
            <p className="text-[10px] text-emerald-700 font-medium leading-relaxed">
              🎉 Maximum tier initialized! Enjoy superior booking priority and exclusive access to experimental homemaker trials.
            </p>
          )}
        </div>
      </div>

      {/* Rewards Catalog */}
      <div className="space-y-3 pt-2">
        <div className="border-b border-brand-sand/30 pb-2">
          <h4 className="text-xs font-black uppercase tracking-wider text-brand-green text-left flex items-center gap-1">
            <Gift className="w-3.5 h-3.5 text-brand-terracotta" /> Redeem points for organic wellness products
          </h4>
          <p className="text-[10px] text-brand-charcoal/50 text-left mt-0.5">
            Claim any item below to add to your delivery cycle. Points are deducted directly.
          </p>
        </div>

        {/* Status Messages */}
        {redeemSuccessMsg && (
          <div className="p-3.5 border rounded-2xl bg-brand-green-pale border-brand-green/20 text-brand-green text-xs font-semibold leading-relaxed flex items-start gap-2 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-brand-green mt-0.5" />
            <p>{redeemSuccessMsg}</p>
          </div>
        )}

        {redeemErrorMsg && (
          <div className="p-3.5 border rounded-2xl bg-rose-50 border-rose-250 text-rose-800 text-xs font-semibold leading-relaxed flex items-start gap-2 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
            <p>{redeemErrorMsg}</p>
          </div>
        )}

        {/* Reward Selection Bento-Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {rewards.map((reward) => {
            const RewardIcon = reward.icon;
            const canAfford = points >= reward.points_cost;

            return (
              <div 
                key={reward.id}
                className={`border rounded-2xl p-3.5 flex flex-col justify-between text-left transition duration-200 ${
                  canAfford 
                    ? 'border-brand-sand bg-white/80 hover:border-brand-green/45' 
                    : 'border-brand-sand/40 bg-brand-sand/5 opacity-80'
                }`}
                id={`reward-card-${reward.id}`}
              >
                <div className="space-y-2">
                  {/* Category & Badge */}
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-bold text-brand-terracotta uppercase">{reward.category}</span>
                    <span className="text-[10px] font-mono font-black text-brand-green bg-brand-green-pale font-bold px-1.5 py-0.5 rounded-lg border border-brand-green/15 leading-none">
                      {reward.points_cost} PTS
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h5 className="text-xs font-serif font-black text-brand-green leading-tight">
                      {reward.title}
                    </h5>
                    <p className="text-[10px] text-brand-charcoal/50 leading-normal mt-1">
                      {reward.description}
                    </p>
                  </div>
                </div>

                {/* Redeem button */}
                <button
                  type="button"
                  onClick={() => handleRedeem(reward.id, reward.title, reward.points_cost)}
                  className={`w-full mt-3 py-1.5 rounded-xl text-[10px] font-bold transition cursor-pointer text-center ${
                    canAfford 
                      ? 'bg-brand-green text-brand-cream hover:bg-brand-green-hover active:scale-95' 
                      : 'bg-brand-sand/15 text-brand-charcoal/30 border border-brand-sand/35 cursor-not-allowed'
                  }`}
                  id={`btn-redeem-${reward.id}`}
                >
                  {canAfford ? 'Redeem Item' : 'Locked'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

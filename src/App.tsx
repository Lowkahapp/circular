/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Header from './components/Header';
import BuyerFeed from './components/BuyerFeed';
import ChefDashboard from './components/ChefDashboard';
import CartCheckout from './components/CartCheckout';
import ShareStoryModal from './components/ShareStoryModal';
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminCooks from './pages/admin/Cooks';
import { Store, ChefHat, Sparkles, ShieldCheck, Heart } from 'lucide-react';
import { motion } from 'motion/react';

function MarketplaceShell() {
  const [activeView, setActiveView] = useState<'buyer' | 'chef'>('buyer');
  const [showCart, setShowCart] = useState(false);
  const [showShareStory, setShowShareStory] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const { currentUser, hasUnreadForView } = useApp();

  const path = window.location.pathname;

  if (path.startsWith('/admin')) {
    if (path === '/admin/login' || (!isAdminLoggedIn && path !== '/admin/dashboard' && path !== '/admin/cooks')) return <AdminLogin onLogin={() => {
        window.history.pushState({}, '', '/admin/dashboard');
        setIsAdminLoggedIn(true);
    }} />;
    if (path === '/admin/dashboard') return <AdminDashboard />;
    if (path === '/admin/cooks') return <AdminCooks />;
    return <AdminDashboard />;
  }

  return (
    <div className="min-h-screen bg-brand-cream font-sans text-brand-charcoal flex flex-col justify-between" id="applet-shell-root">
      
      {/* Prime Header navigation including geo updates & switcher */}
      <Header 
        onOpenCart={() => setShowCart(true)} 
        activeView={activeView}
        setActiveView={setActiveView}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 md:py-8 pb-24 md:pb-12">
        {activeView === 'buyer' ? (
          <BuyerFeed 
            onAddToCart={() => setShowCart(true)} 
            onSwitchToChefView={() => setActiveView('chef')}
          />
        ) : (
          <ChefDashboard 
            onSwitchToBuyerView={() => setActiveView('buyer')}
            onOpenCart={() => setShowCart(true)}
          />
        )}
      </main>

      {/* Slide-out Cart Drawer */}
      {showCart && (
        <CartCheckout onClose={() => setShowCart(false)} />
      )}
      
      {/* Share Story Modal */}
      {showShareStory && (
        <ShareStoryModal onClose={() => setShowShareStory(false)} />
      )}

      {/* Premium Trust Banner */}
      <footer className="hidden md:block py-6 border-t border-brand-sand bg-brand-sand/15 mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-brand-charcoal/50">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand-green" />
            <span>Ozooba is fully compliant under Indian FSSAI home kitchen guidelines. Up to 100 meals daily per chef.</span>
          </div>
          <div className="flex items-center gap-4 font-semibold">
            <a href="#" className="hover:text-brand-green transition">Hygiene Standards</a>
            <span>•</span>
            <a href="#" className="hover:text-brand-green transition">Chefs Code</a>
            <span>•</span>
            <a href="#" className="hover:text-brand-green transition">Local Support</a>
          </div>
        </div>
      </footer>

      {/* 
        PREMIUM RESPONSIVE MOBILE NAVIGATION BAR 
        Adhering to mobile-first standards with oversized touch points (>44px) 
      */}
      <div 
        className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-brand-sand px-4 py-2 md:hidden flex items-center justify-around shadow-[0_-8px_24px_rgba(0,0,0,0.06)]"
        id="mobile-bottom-navigation"
      >
        <button
          onClick={() => setActiveView('buyer')}
          className={`relative flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-2xl min-w-[70px] min-h-[44px] transition-all duration-200 cursor-pointer ${
            activeView === 'buyer' 
              ? 'text-brand-green font-black bg-brand-green-pale border border-brand-green/15 scale-105' 
              : 'text-brand-charcoal hover:text-brand-green hover:scale-105 hover:bg-brand-sand duration-300'
          }`}
          id="btn-nav-discover"
        >
          {activeView === 'buyer' && hasUnreadForView('buyer') && (
            <motion.div
              className="absolute inset-0 rounded-2xl border border-brand-green/35 pointer-events-none"
              animate={{
                boxShadow: [
                  '0 0 0 0px rgba(27, 67, 50, 0)',
                  '0 0 12px 3px rgba(27, 67, 50, 0.35)',
                  '0 0 0 14px rgba(27, 67, 50, 0)'
                ]
              }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          )}
          {activeView === 'buyer' && (
            <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.75 bg-brand-green rounded-full shadow-xs" />
          )}
          <Store className={`w-5 h-5 transition-transform duration-250 ${activeView === 'buyer' ? 'stroke-[2.5px] text-brand-green' : 'stroke-[1.75px] text-brand-charcoal/75'}`} />
          <span className={`text-[9px] tracking-wider uppercase font-black ${activeView === 'buyer' ? 'text-brand-green' : 'text-brand-charcoal/80'}`}>
            Buy Food
          </span>
        </button>

        <button
          onClick={() => setShowShareStory(true)}
          className="flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-2xl min-w-[70px] min-h-[44px] text-brand-charcoal hover:text-brand-ochre hover:scale-105 hover:bg-brand-sand transition-[background-color,transform] duration-300 cursor-pointer"
          id="btn-nav-share-story"
        >
          <Heart className="w-5 h-5 stroke-[1.75px]" />
          <span className="text-[9px] tracking-wider uppercase font-black text-brand-charcoal/80">
            Share Story
          </span>
        </button>

        <button
          onClick={() => setActiveView('chef')}
          className={`relative flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-2xl min-w-[70px] min-h-[44px] transition-all duration-200 cursor-pointer ${
            activeView === 'chef' 
              ? 'text-brand-green font-black bg-brand-green-pale border border-brand-green/15 scale-105' 
              : 'text-brand-charcoal hover:text-brand-green hover:scale-105 hover:bg-brand-sand duration-300'
          }`}
          id="btn-nav-chef"
        >
          {activeView === 'chef' && hasUnreadForView('chef') && (
            <motion.div
              className="absolute inset-0 rounded-2xl border border-brand-green/35 pointer-events-none"
              animate={{
                boxShadow: [
                  '0 0 0 0px rgba(27, 67, 50, 0)',
                  '0 0 12px 3px rgba(27, 67, 50, 0.35)',
                  '0 0 0 14px rgba(27, 67, 50, 0)'
                ]
              }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          )}
          {activeView === 'chef' && (
            <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.75 bg-brand-green rounded-full shadow-xs" />
          )}
          <div className="relative">
            <ChefHat className={`w-5 h-5 transition-transform duration-250 ${activeView === 'chef' ? 'stroke-[2.5px] text-brand-green' : 'stroke-[1.75px] text-brand-charcoal/75'}`} />
            {currentUser.role === 'chef' && (
              <span className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-brand-terracotta border-2 border-white animate-pulse" />
            )}
          </div>
          <span className={`text-[9px] tracking-wider uppercase font-black ${activeView === 'chef' ? 'text-brand-green' : 'text-brand-charcoal/80'}`}>
            Chef Console
          </span>
        </button>
      </div>

    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MarketplaceShell />
    </AppProvider>
  );
}

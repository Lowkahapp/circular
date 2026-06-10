/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useApp, MetroCity, metroPresets } from '../context/AppContext';
import { MapPin, ShoppingBag, User, Users, ChevronDown, Check, X, Compass, Loader2, Bell, Clock } from 'lucide-react';
import UserProfileModal from './UserProfileModal';

interface HeaderProps {
  onOpenCart: () => void;
  activeView: 'buyer' | 'chef';
  setActiveView: (view: 'buyer' | 'chef') => void;
}

const metroCities: MetroCity[] = ['Bengaluru', 'Mumbai', 'Delhi NCR', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune'];

const localColonies: Record<MetroCity, { label: string; address: string; desc: string }[]> = {
  'Bengaluru': [
    { label: 'Jayanagar Hub', address: '4th Block, Jayanagar, Bengaluru, KA 560011', desc: 'Close to Iyer’s Kitchen' },
    { label: 'Indiranagar Hub', address: '100 Feet Road, Indiranagar, Bengaluru, KA 560038', desc: 'Active residential circle' }
  ],
  'Mumbai': [
    { label: 'Juhu Hub', address: 'Juhu Tara Road, Juhu, Mumbai, MH 400049', desc: 'Close to Kokila Behn’s Thali' },
    { label: 'Bandra Hub', address: 'Pali Hill, Bandra West, Mumbai, MH 400050', desc: 'Artisanal coastal hubs' }
  ],
  'Delhi NCR': [
    { label: 'Vasant Kunj Hub', address: 'Pocket B, Vasant Kunj, New Delhi, DL 110070', desc: 'Close to Vedic Satvik Rasoi' },
    { label: 'Defence Colony', address: 'Def Col Market, New Delhi, DL 110024', desc: 'Traditional north kitchens' }
  ],
  'Chennai': [
    { label: 'Mylapore Hub', address: 'Mada Street, Mylapore, Chennai, TN 600004', desc: 'Close to Traditional Mess' },
    { label: 'Adyar Hub', address: 'Kasturba Nagar, Adyar, Chennai, TN 600020', desc: 'Serene South Chennai' }
  ],
  'Kolkata': [
    { label: 'Salt Lake Hub', address: 'Sector AE, Salt Lake, Kolkata, WB 700091', desc: 'Close to Macher Hearth' },
    { label: 'Ballygunge Hub', address: 'Gariahat Road, Ballygunge, Kolkata, WB 700019', desc: 'Traditional household recipes' }
  ],
  'Hyderabad': [
    { label: 'Gachibowli Hub', address: 'DLF Road, Gachibowli, Hyderabad, TS 500032', desc: 'Close to Nizam’s Hearth' },
    { label: 'Banjara Hills', address: 'Road No. 12, Banjara Hills, Hyderabad, TS 500034', desc: 'Nostalgic slower-cook hub' }
  ],
  'Pune': [
    { label: 'Koregaon Park Hub', address: 'Lane 5, Koregaon Park, Pune, MH 411001', desc: 'Lush organic tree lanes' },
    { label: 'Kothrud Hub', address: 'Ideal Colony, Kothrud, Pune, MH 411038', desc: 'Maharashtrian traditional' }
  ]
};

export default function Header({ onOpenCart, activeView, setActiveView }: HeaderProps) {
  const { 
    currentUser, 
    profiles, 
    switchUser, 
    registerProfile,
    userLocation, 
    setUserLocation, 
    cart,
    currentMetro,
    setCurrentMetro,
    isDetectingLocation,
    detectionError,
    detectedSuccess,
    autoDetectLocation,
    notifications,
    markAllNotificationsAsRead,
    hasUnreadForView
  } = useApp();

  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showLocationDialog, setShowLocationDialog] = useState(false);
  const [showMetroDropdown, setShowMetroDropdown] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
  const [tempAddress, setTempAddress] = useState(userLocation.address);

  // Dynamic Profile Builder States
  const [showAddProfileForm, setShowAddProfileForm] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfilePhone, setNewProfilePhone] = useState('+91 9');
  const [newProfileRole, setNewProfileRole] = useState<'buyer' | 'chef'>('buyer');
  const [newKitchenName, setNewKitchenName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150');

  // Sync state if user auto-detects or switches metro
  useEffect(() => {
    setTempAddress(userLocation.address);
  }, [userLocation.address]);

  const totalCartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const handleSaveLocation = (e: React.FormEvent) => {
    e.preventDefault();
    setUserLocation({
      ...userLocation,
      address: tempAddress
    });
    setShowLocationDialog(false);
  };

  const handleProfileSwitch = (id: string, role: 'buyer' | 'chef') => {
    switchUser(id);
    setActiveView(role);
    setShowProfileDropdown(false);
  };

  const selectSuggestedColony = (address: string) => {
    setTempAddress(address);
  };

  return (
    <header className="sticky top-0 z-40 bg-brand-cream border-b border-brand-sand/50 shadow-xs px-4 py-3 md:py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="bg-brand-green text-brand-cream w-9 h-9 rounded-xl flex items-center justify-center font-serif font-black text-xl tracking-tight shadow-sm md:w-11 md:h-11 md:text-2xl">
            L
          </div>
          <div>
            <h1 className="text-xl font-bold font-serif text-brand-green tracking-tight md:text-2xl leading-none">
              Ozooba
            </h1>
            <p className="text-[10px] text-brand-terracotta tracking-wider font-semibold uppercase font-sans mt-0.5">
              Earth &amp; Hearth
            </p>
          </div>
        </div>

        {/* Center: Indian Metros switcher & Geofenced Address */}
        <div className="hidden sm:flex items-center gap-2">
          {/* Metro Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowMetroDropdown(!showMetroDropdown);
                setShowProfileDropdown(false);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-brand-green/10 hover:bg-brand-green/15 transition text-xs text-brand-green font-bold border border-brand-green/20"
              id="btn-metro-dropdown"
              aria-label="Select City Metro"
            >
              <span>{currentMetro}</span>
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            </button>
            
            {showMetroDropdown && (
              <div 
                className="absolute left-0 mt-2 w-48 bg-brand-cream border border-brand-sand shadow-lg rounded-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-3 duration-200"
                id="metro-dropdown-list"
              >
                <div className="px-2 py-1 text-[10px] font-bold text-brand-terracotta uppercase tracking-[0.05em] border-b border-brand-sand/40 mb-1">
                  Indian Metro Centers
                </div>
                {metroCities.map((metro) => (
                  <button
                    key={metro}
                    onClick={() => {
                      setCurrentMetro(metro);
                      setTempAddress(metroPresets[metro].address);
                      setShowMetroDropdown(false);
                    }}
                    className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-xl text-xs font-semibold transition ${
                      currentMetro === metro 
                        ? 'bg-brand-green-pale text-brand-green' 
                        : 'text-brand-charcoal hover:bg-brand-sand/30'
                    }`}
                  >
                    <span>{metro}</span>
                    {currentMetro === metro && (
                      <Check className="w-3.5 h-3.5 text-brand-green shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Local Area Picker within the active Metro */}
          <button 
            onClick={() => {
              setTempAddress(userLocation.address);
              setShowLocationDialog(true);
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full hover:bg-brand-sand/40 transition text-xs text-brand-charcoal/85 font-semibold border border-brand-sand bg-white/60"
            id="btn-location-selector"
          >
            <MapPin className="w-3.5 h-3.5 text-brand-terracotta shrink-0" />
            <span className="truncate max-w-[140px] md:max-w-[220px]">
              {userLocation.address}
            </span>
            <ChevronDown className="w-3 h-3 text-brand-green/70 shrink-0" />
          </button>
        </div>

        {/* Right: Controls & Role / User Switcher */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Mobile view switchers */}
          <div className="hidden md:flex bg-brand-sand/40 p-1 rounded-xl border border-brand-sand text-xs font-semibold font-sans">
            <button
              onClick={() => setActiveView('buyer')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeView === 'buyer' 
                  ? 'bg-brand-green text-brand-cream shadow-xs' 
                  : 'text-brand-charcoal/70 hover:text-brand-charcoal'
              }`}
            >
              Order Home Food
            </button>
            <button
              onClick={() => setActiveView('chef')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeView === 'chef' 
                  ? 'bg-brand-green text-brand-cream shadow-xs' 
                  : 'text-brand-charcoal/70 hover:text-brand-charcoal'
              }`}
            >
              Chef Console
            </button>
          </div>

          {/* Quick Simulated Role Toggle */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileDropdown(!showProfileDropdown);
                setShowMetroDropdown(false);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-brand-sand/30 hover:bg-brand-sand/60 transition border border-brand-sand/50 text-xs font-medium"
              id="btn-profile-dropdown"
            >
              <img 
                src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80'} 
                alt={currentUser.full_name}
                className="w-5 h-5 rounded-full object-cover border border-brand-green/30"
                referrerPolicy="no-referrer"
              />
              <span className="max-w-[80px] truncate hidden lg:inline text-brand-charcoal font-semibold">
                {currentUser.full_name.split(' ')[0]}
              </span>
              <span className="text-[10px] font-bold py-0.5 px-1.5 rounded bg-brand-green-pale text-brand-green uppercase font-sans">
                {currentUser.role}
              </span>
              {currentUser.role === 'buyer' && (
                <span className="text-[10px] font-black py-0.5 px-1.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-sans flex items-center gap-0.5 select-none">
                  ✨ {currentUser.lowkah_points ?? 0} PTS
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5 text-brand-green/50" />
            </button>

            {showProfileDropdown && (
              <div 
                className={`absolute right-0 mt-2 ${showAddProfileForm ? 'w-80 sm:w-96' : 'w-72'} bg-brand-cream border border-brand-sand shadow-lg rounded-2xl p-3 z-50 transition-all duration-300 animate-in fade-in slide-in-from-top-3`}
                id="profile-picker-container"
              >
                <div className="px-2 py-1.5 border-b border-brand-sand/50 mb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-brand-terracotta font-serif font-semibold text-xs uppercase tracking-wider">
                      <Users className="w-3.5 h-3.5" /> Market Sandbox Tool
                    </div>
                    {showAddProfileForm && (
                      <span className="text-[9px] bg-brand-terracotta/10 text-brand-terracotta px-2 py-0.5 rounded-full font-black uppercase tracking-wider scale-90">
                        BUILDER
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-brand-charcoal/60 mt-0.5">
                    Switch user profiles to view active buyer flows or real-time home bếp management panel.
                  </p>
                </div>

                <div className="space-y-1 max-h-[180px] overflow-y-auto pr-1">
                  {profiles.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleProfileSwitch(p.id, p.role)}
                      className={`w-full flex items-center justify-between text-left p-2 rounded-xl transition ${
                        p.id === currentUser.id 
                          ? 'bg-brand-green-pale text-brand-green border border-brand-green/20' 
                          : 'hover:bg-brand-sand/40'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <img 
                          src={p.avatar_url}
                          alt={p.full_name} 
                          className="w-8 h-8 rounded-full object-cover shrink-0 border border-brand-sand"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <div className="text-xs font-bold text-brand-charcoal leading-none flex items-center gap-1.5">
                            {p.full_name}
                            {p.id === currentUser.id && <span className="text-[10px] font-normal text-brand-green/70">(Active)</span>}
                          </div>
                          <div className="text-[10px] text-brand-charcoal/50 font-medium mt-0.5 uppercase tracking-wide flex items-center gap-1.5">
                            <span>{p.role === 'chef' ? '🍳 Home Chef' : '🏡 Food Lover (Buyer)'}</span>
                            {p.role === 'buyer' && (
                              <span className="text-[9px] font-bold text-amber-800 bg-amber-50 px-1.5 rounded border border-amber-250 leading-none">
                                {p.lowkah_points ?? 0} PTS
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {p.id === currentUser.id && (
                        <Check className="w-4 h-4 text-brand-green shrink-0" />
                      )}
                    </button>
                  ))}
                </div>

                {/* Collapsible Profile Builder form */}
                <div className="border-t border-brand-sand/55 mt-2 pt-2">
                  {!showAddProfileForm ? (
                    <button
                      onClick={() => {
                        setShowAddProfileForm(true);
                        // default values
                        setNewProfileRole('buyer');
                        setSelectedAvatar('https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150');
                      }}
                      className="w-full text-center py-2 bg-brand-sand/30 hover:bg-brand-sand/60 text-brand-charcoal text-xs font-black rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer border border-brand-sand/40 mb-2"
                      id="btn-show-add-profile"
                    >
                      <span>+ Register Custom Profile</span>
                    </button>
                  ) : (
                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newProfileName.trim()) return;
                        
                        const newP = registerProfile({
                          full_name: newProfileName,
                          phone_number: newProfilePhone,
                          role: newProfileRole,
                          avatar_url: selectedAvatar
                        }, newProfileRole === 'chef' ? newKitchenName : undefined);
                        
                        // Switch & load view instantly
                        handleProfileSwitch(newP.id, newP.role);
                        
                        // Reset form
                        setNewProfileName('');
                        setNewProfilePhone('+91 9');
                        setNewKitchenName('');
                        setShowAddProfileForm(false);
                      }}
                      className="space-y-2.5 text-left bg-white/70 border border-brand-sand/40 rounded-xl p-2.5 mb-2 shadow-inner"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase text-brand-terracotta tracking-wider">
                          Create Custom Profile
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowAddProfileForm(false)}
                          className="text-[10px] text-brand-charcoal/50 hover:text-brand-charcoal font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      {/* Name input */}
                      <div>
                        <label className="block text-[9px] font-black text-brand-charcoal/60 uppercase mb-0.5">
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={newProfileName}
                          onChange={(e) => {
                            setNewProfileName(e.target.value);
                            if (newProfileRole === 'chef' && !newKitchenName) {
                              setNewKitchenName(`${e.target.value.split(' ')[0]}’s Heritage Kitchen`);
                            }
                          }}
                          placeholder="e.g. Kokila Behn"
                          className="w-full px-2 py-1 bg-white border border-brand-sand/70 rounded-lg text-xs focus:ring-1 focus:ring-brand-green/30 outline-none text-brand-charcoal font-medium font-sans"
                        />
                      </div>

                      {/* Phone input */}
                      <div>
                        <label className="block text-[9px] font-black text-brand-charcoal/60 uppercase mb-0.5">
                          Phone Number
                        </label>
                        <input
                          type="text"
                          required
                          value={newProfilePhone}
                          onChange={(e) => setNewProfilePhone(e.target.value)}
                          placeholder="+91 9XXXXXXXXX"
                          className="w-full px-2 py-1 bg-white border border-brand-sand/70 rounded-lg text-xs focus:ring-1 focus:ring-brand-green/30 outline-none text-brand-charcoal font-medium font-mono"
                        />
                      </div>

                      {/* Role switch action */}
                      <div>
                        <label className="block text-[9px] font-black text-brand-charcoal/60 uppercase mb-1">
                          Marketplace Role
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setNewProfileRole('buyer');
                              setSelectedAvatar('https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150');
                            }}
                            className={`py-1 text-[10px] font-black tracking-wide rounded-lg border transition cursor-pointer ${
                              newProfileRole === 'buyer'
                                ? 'bg-brand-green text-brand-cream border-brand-green'
                                : 'bg-white text-brand-charcoal/60 border-brand-sand hover:bg-brand-sand/30'
                            }`}
                          >
                            🏡 Customer
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setNewProfileRole('chef');
                              setSelectedAvatar('https://images.unsplash.com/photo-1581299894007-aaa50297cf16?w=150');
                              if (newProfileName && !newKitchenName) {
                                setNewKitchenName(`${newProfileName.split(' ')[0]}’s Heritage Kitchen`);
                              }
                            }}
                            className={`py-1 text-[10px] font-black tracking-wide rounded-lg border transition cursor-pointer ${
                              newProfileRole === 'chef'
                                ? 'bg-brand-green text-brand-cream border-brand-green'
                                : 'bg-white text-brand-charcoal/60 border-brand-sand hover:bg-brand-sand/30'
                            }`}
                          >
                            🍳 Home Chef
                          </button>
                        </div>
                      </div>

                      {/* Kitchen name field */}
                      {newProfileRole === 'chef' && (
                        <div className="animate-in slide-in-from-top-1 duration-200">
                          <label className="block text-[9px] font-black text-brand-charcoal/60 uppercase mb-0.5">
                            Chef Kitchen Name
                          </label>
                          <input
                            type="text"
                            required
                            value={newKitchenName}
                            onChange={(e) => setNewKitchenName(e.target.value)}
                            placeholder="e.g. Kokila Behn’s Kitchen"
                            className="w-full px-2 py-1 bg-white border border-brand-sand/70 rounded-lg text-xs focus:ring-1 focus:ring-brand-green/30 outline-none text-brand-charcoal font-medium font-sans"
                          />
                        </div>
                      )}

                      {/* Preset avatar circles */}
                      <div>
                        <label className="block text-[9px] font-black text-brand-charcoal/60 uppercase mb-1">
                          Select Avatar preset
                        </label>
                        <div className="flex gap-2.5 justify-start items-center">
                          {[
                            { url: 'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?w=150', label: '👩‍🍳' },
                            { url: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=150', label: '👨‍🍳' },
                            { url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', label: '👩' },
                            { url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', label: '👨' }
                          ].map((av, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSelectedAvatar(av.url)}
                              className={`relative rounded-full border p-0.5 transition cursor-pointer hover:scale-105 active:scale-95 ${
                                selectedAvatar === av.url ? 'border-brand-green ring-2 ring-brand-green/20' : 'border-brand-sand'
                              }`}
                            >
                              <img
                                src={av.url}
                                alt={av.label}
                                className="w-7 h-7 rounded-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                              <span className="absolute -bottom-1 -right-1 text-[8px] bg-white rounded-full px-0.5 border border-brand-sand shadow-3xs select-none">
                                {av.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Register button submit */}
                      <button
                        type="submit"
                        className="w-full text-center py-2 bg-brand-green text-brand-cream hover:bg-brand-green-hover rounded-xl text-xs font-black transition shadow-xs cursor-pointer block"
                        id="btn-submit-register-profile"
                      >
                        Register &amp; Select
                      </button>
                    </form>
                  )}

                  <button
                    onClick={() => {
                      setShowProfileModal(true);
                      setShowProfileDropdown(false);
                    }}
                    className="w-full text-center py-2 bg-brand-green hover:bg-brand-green-hover text-brand-cream rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                    id="btn-open-loyalty-hub"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>View Profile &amp; Loyalty Hub</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Cart Bag Icon with indicator */}
          {activeView === 'buyer' && (
            <button
              onClick={onOpenCart}
              className="relative p-2 rounded-lg hover:bg-brand-sand/45 transition border border-brand-sand/30 bg-white"
              id="btn-cart-toggle"
              aria-label="Toggle Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5 text-brand-green shrink-0" />
              {totalCartCount > 0 && (
                <div className="absolute -top-1 -right-1 bg-brand-terracotta text-brand-cream text-[10px] font-bold font-sans w-5 h-5 rounded-full flex items-center justify-center animate-pulse shadow-sm">
                  {totalCartCount}
                </div>
              )}
            </button>
          )}

          {/* Unread Notifications Bell Button */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotificationsDropdown(!showNotificationsDropdown);
                setShowProfileDropdown(false);
                setShowMetroDropdown(false);
              }}
              className="relative p-2 rounded-lg hover:bg-brand-sand/45 transition border border-brand-sand/30 bg-white cursor-pointer"
              id="btn-notifications-toggle"
              aria-label="Toggle Notifications Panel"
            >
              <Bell className={`w-5 h-5 text-brand-green shrink-0 ${notifications.filter(n => n.target_view === activeView && !n.is_read).length > 0 ? 'animate-bounce' : ''}`} />
              {notifications.filter(n => n.target_view === activeView && !n.is_read).length > 0 && (
                <div className="absolute -top-0.5 -right-0.5 bg-brand-terracotta text-brand-cream text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-sm border border-white animate-pulse">
                  {notifications.filter(n => n.target_view === activeView && !n.is_read).length}
                </div>
              )}
            </button>

            {/* Notifications Dropdown Panel */}
            {showNotificationsDropdown && (
              <div 
                className="absolute right-0 mt-2 w-80 sm:w-96 bg-brand-cream border border-brand-sand shadow-lg rounded-2xl p-4 z-50 animate-in fade-in slide-in-from-top-3 duration-200"
                id="notifications-dropdown-menu"
              >
                <div className="flex items-center justify-between border-b border-brand-sand pb-2 mb-2">
                  <h4 className="text-xs font-black uppercase text-brand-green tracking-wider flex items-center gap-1.5">
                    🔔 {activeView === 'buyer' ? 'Neighborhood Updates' : 'Kitchen Order Board'}
                  </h4>
                  {notifications.filter(n => n.target_view === activeView && !n.is_read).length > 0 && (
                    <button
                      onClick={() => {
                        markAllNotificationsAsRead(activeView);
                        setShowNotificationsDropdown(false);
                      }}
                      className="text-[10px] font-bold text-brand-terracotta hover:underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {notifications.filter(n => n.target_view === activeView).length === 0 ? (
                    <div className="text-center py-8 text-brand-charcoal/40 text-xs font-semibold">
                      All caught up! No recent status logs.
                    </div>
                  ) : (
                    [...notifications]
                      .filter(n => n.target_view === activeView)
                      .map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-3 rounded-xl border text-[11px] leading-relaxed transition-all text-left ${
                            notification.is_read 
                              ? 'bg-white/40 border-brand-sand/40 text-brand-charcoal/60' 
                              : 'bg-white border-brand-green/15 text-brand-charcoal font-medium shadow-2xs relative'
                          }`}
                        >
                          {!notification.is_read && (
                            <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-brand-terracotta" />
                          )}
                          <div className="font-extrabold text-brand-charcoal text-xs mb-1">
                            {notification.title}
                          </div>
                          <div>{notification.message}</div>
                          <div className="text-[9px] text-brand-charcoal/40 font-bold mt-1.5 flex items-center gap-1 justify-start">
                            <Clock className="w-3 h-3 text-brand-terracotta/50" /> {new Date(notification.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Geofencing Location Updater modal / popup */}
      {showLocationDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div 
            className="w-full max-w-md bg-brand-cream border border-brand-sand rounded-3xl p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200"
            id="location-picker-modal"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-serif font-bold text-brand-green">
                Simulate Delivery Location
              </h3>
              <button 
                onClick={() => setShowLocationDialog(false)}
                className="p-1.5 rounded-full hover:bg-brand-sand/50 text-brand-charcoal/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Instant Geolocation Scanner */}
            <div className="mb-5 p-4 border border-brand-green/20 bg-brand-green/5 rounded-2xl">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold text-brand-green uppercase tracking-[0.05em] flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5 text-brand-terracotta shrink-0 animate-pulse" /> Auto-Detect Geolocation
                </span>
                {isDetectingLocation && (
                  <span className="text-[10px] text-brand-green font-medium animate-pulse">Scanning GPS...</span>
                )}
              </div>
              <p className="text-[11px] text-brand-charcoal/60 leading-relaxed mb-3">
                Scan your browser coordinates to auto-match the nearest supported home-kitchen cluster.
              </p>
              <button
                type="button"
                onClick={() => autoDetectLocation(false)}
                disabled={isDetectingLocation}
                className="w-full py-2.5 px-4 rounded-xl bg-brand-green text-brand-cream hover:bg-brand-green/95 font-bold text-xs tracking-wide flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
              >
                {isDetectingLocation ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Scanning Location...</span>
                  </>
                ) : (
                  <>
                    <Compass className="w-3.5 h-3.5" />
                    <span>Scan Browser GPS</span>
                  </>
                )}
              </button>

              {detectedSuccess && (
                <div className="mt-2.5 p-2 bg-brand-green-pale border border-brand-green/10 rounded-xl text-[10px] text-brand-green font-semibold text-center flex items-center justify-center gap-1.5 animate-in fade-in duration-300">
                  <Check className="w-3 h-3 text-brand-green shrink-0" />
                  <span>Verified! Nearest hub found &amp; mapped.</span>
                </div>
              )}

              {detectionError && (
                <div className="mt-2.5 p-2 bg-brand-terracotta/10 border border-brand-terracotta/15 rounded-xl text-[10px] text-brand-terracotta font-semibold text-center leading-normal animate-in fade-in duration-300">
                  ⚠ {detectionError}
                </div>
              )}
            </div>
            
            <form onSubmit={handleSaveLocation} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal/60 mb-1.5">
                  Simulate Colony / Landmark / Society Road
                </label>
                <input 
                  type="text" 
                  value={tempAddress} 
                  onChange={(e) => setTempAddress(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white border border-brand-sand focus:outline-none focus:ring-2 focus:ring-brand-green/25 text-sm"
                  placeholder="Apartment name, street, colony..."
                  required
                />
              </div>

              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-brand-terracotta mb-2">
                  Popular Suburbs in {currentMetro}
                </span>
                
                <div className="grid grid-cols-1 gap-2 max-h-[140px] overflow-y-auto pr-1">
                  {localColonies[currentMetro]?.map((colony, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => selectSuggestedColony(colony.address)}
                      className={`p-2.5 border text-left rounded-xl transition ${
                        tempAddress === colony.address 
                          ? 'bg-brand-green-pale border-brand-green text-brand-green' 
                          : 'border-brand-sand/80 hover:bg-white/60 bg-white/35'
                      }`}
                    >
                      <p className="text-xs font-bold leading-none">{colony.label}</p>
                      <span className="text-[10px] text-brand-charcoal/50 leading-relaxed block mt-0.5 truncate">{colony.address}</span>
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-[11px] text-brand-charcoal/50 italic leading-relaxed">
                * Note: Updates will recalibrate culinary kitchen delivery travel distance circles.
              </p>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-brand-green text-brand-cream hover:bg-brand-green/90 font-bold tracking-tight text-sm shadow-xs transition"
              >
                Save Delivery Address
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Address & Metro Banner */}
      <div className="mt-2 flex items-center justify-center gap-1.5 sm:hidden px-1">
        {/* Mobile Metro Selector Select Input */}
        <div className="relative">
          <select
            value={currentMetro}
            onChange={(e) => {
              const selected = e.target.value as MetroCity;
              setCurrentMetro(selected);
              setTempAddress(metroPresets[selected].address);
            }}
            className="text-xs font-bold text-brand-green bg-brand-green-pale border border-brand-green/20 rounded-full px-2.5 py-1 focus:outline-none appearance-none pr-6 cursor-pointer"
          >
            {metroCities.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-brand-green absolute right-2 top-1.5 pointer-events-none" />
        </div>

        <button 
          onClick={() => {
            setTempAddress(userLocation.address);
            setShowLocationDialog(true);
          }}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-sand/30 border border-brand-sand/50 text-[10px] text-brand-charcoal/80 font-semibold truncate max-w-[180px]"
        >
          <MapPin className="w-3 h-3 text-brand-terracotta shrink-0" />
          <span className="truncate pr-1">{userLocation.address}</span>
        </button>
      </div>

      {showProfileModal && (
        <UserProfileModal onClose={() => setShowProfileModal(false)} />
      )}

    </header>
  );
}

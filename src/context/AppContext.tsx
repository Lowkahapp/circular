/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, Kitchen, Meal, Batch, Order, OrderStatus, DietaryTag, RecipeStory, OzoobaNotification, DiscussionComment, FeastBundle } from '../types';
import { mockProfiles, mockKitchens, mockMeals, mockBatches, mockOrders } from '../mockData';
import { publishOrderChange, supabase } from '../lib/supabase';

export type MetroCity = 'Bengaluru' | 'Mumbai' | 'Delhi NCR' | 'Chennai' | 'Kolkata' | 'Hyderabad' | 'Pune';


export const metroPresets: Record<MetroCity, { address: string; lat: number; lng: number }> = {
  'Bengaluru': {
    address: 'Indiranagar Metro Station, Bengaluru, KA 560038',
    lat: 12.9718,
    lng: 77.6413
  },
  'Mumbai': {
    address: 'Juhu Beach Road, Mumbai, MH 400049',
    lat: 19.1075,
    lng: 72.8263
  },
  'Delhi NCR': {
    address: 'Connaught Place, New Delhi, DL 110001',
    lat: 28.6304,
    lng: 77.2177
  },
  'Chennai': {
    address: 'Kapaleeshwarar Temple, Mylapore, Chennai, TN 600004',
    lat: 13.0336,
    lng: 80.2694
  },
  'Kolkata': {
    address: 'Park Street, Kolkata, WB 700016',
    lat: 22.5488,
    lng: 88.3524
  },
  'Hyderabad': {
    address: 'Mindspace IT Park, Gachibowli, Hyderabad, TS 500032',
    lat: 17.4483,
    lng: 78.3488
  },
  'Pune': {
    address: 'Koregaon Park Road, Pune, MH 411001',
    lat: 18.5362,
    lng: 73.8940
  }
};

export interface CartItem {
  mealId: string;
  quantity: number;
  kitchenId: string;
  delivery_slot?: string;
}

interface AppContextType {
  currentUser: Profile;
  setCurrentUser: (profile: Profile) => void;
  profiles: Profile[];
  kitchens: Kitchen[];
  meals: Meal[];
  batches: Batch[];
  orders: Order[];
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  
  // Metro state
  currentMetro: MetroCity;
  setCurrentMetro: (metro: MetroCity) => void;

  // Buyer controls
  addToCart: (mealId: string, kitchenId: string, delivery_slot?: string) => void;
  removeFromCart: (mealId: string) => void;
  updateCartQuantity: (mealId: string, quantity: number) => void;
  clearCart: () => void;
  placeOrder: () => Order[];
  
  // Chef controls
  toggleKitchenStatus: (kitchenId: string) => void;
  addMeal: (meal: Omit<Meal, 'id'>) => Meal;
  addBatch: (batch: Omit<Batch, 'id' | 'servings_booked'>) => Batch;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updatePreparedPhoto: (orderId: string, photoUrl: string) => void;
  submitOrderFeedback: (orderId: string, rating: number, feedback: string) => void;
  updateFssaiDetails: (
    kitchenId: string,
    fssaiNumber: string,
    status: 'pending' | 'verified' | 'rejected',
    checklist: Kitchen['fssai_checklist']
  ) => void;
  redeemPoints: (profileId: string, amount: number, discountInInr?: number) => boolean;
  
  // User simulation tool
  switchUser: (profileId: string) => void;
  registerProfile: (
    profileData: { full_name: string; phone_number: string; role: 'buyer' | 'chef'; avatar_url?: string },
    kitchenName?: string
  ) => Profile;
  
  // Location Simulation
  userLocation: { address: string; lat: number; lng: number };
  setUserLocation: (loc: { address: string; lat: number; lng: number }) => void;

  // Geolocation detection states
  isDetectingLocation: boolean;
  detectionError: string | null;
  detectedSuccess: boolean;
  autoDetectLocation: (silent?: boolean) => void;

  // Recipe Stories states
  stories: RecipeStory[];
  addStory: (story: Omit<RecipeStory, 'id' | 'created_at'>) => RecipeStory;

  // Notifications states
  notifications: OzoobaNotification[];
  markAllNotificationsAsRead: (view?: 'buyer' | 'chef') => void;
  addNotification: (notification: Omit<OzoobaNotification, 'id' | 'is_read' | 'timestamp'>) => OzoobaNotification;
  hasUnreadForView: (view: 'buyer' | 'chef') => boolean;

  // Dish Discussions states
  discussions: DiscussionComment[];
  addDiscussionComment: (mealId: string, text: string, role?: 'buyer' | 'chef', authorName?: string, authorAvatar?: string) => DiscussionComment;
  likeComment: (commentId: string) => void;

  // New features: Feast Bundles, Club Pass, Interactive Hygiene Trackers
  feastBundles: FeastBundle[];
  addFeastBundle: (bundle: Omit<FeastBundle, 'id' | 'is_active'>) => FeastBundle;
  subscribeToClubPass: () => void;
  updateOrderHygieneTracker: (orderId: string, tasks: string[], temperature?: number) => void;
}

const initialStories: RecipeStory[] = [
  {
    id: 'story-1',
    chef_id: 'u-chef1',
    chef_name: 'Meenakshi Iyer',
    chef_avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    kitchen_name: 'Iyer’s Heritage Kitchen',
    caption: 'Tempering fresh curry leaves & mustard seeds in native wood-pressed gingelly oil! Watch how the aromas release. 🍲✨',
    video_url: 'https://assets.mixkit.co/videos/preview/mixkit-frying-and-pouring-oil-over-food-40919-large.mp4',
    meal_title: 'Authentic Chettinad Sambar Rice & Vazhaipoo Vadai',
    meal_id: 'm-1',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    duration_sec: 14
  },
  {
    id: 'story-2',
    chef_id: 'u-chef2',
    chef_name: 'Debashis Banerjee',
    chef_avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    kitchen_name: 'Macher Hearth (The Bengali Kitchen)',
    caption: 'Grinding yellow mustard on traditional shil-nora. Pure, raw mustard oil gives our Rohu that signature Bengali zing! 🌶️🐟',
    video_url: 'https://assets.mixkit.co/videos/preview/mixkit-chef-preparing-a-salad-and-chopping-vegetables-42778-large.mp4',
    meal_title: 'Shorshe Shola Maach (Mustard Rohu Thali)',
    meal_id: 'm-3',
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    duration_sec: 18
  },
  {
    id: 'story-3',
    chef_id: 'u-chef6',
    chef_name: 'Mirza Baig',
    chef_avatar_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    kitchen_name: 'Nizam’s Safrai Hearth',
    caption: 'Sealing the hand-hammered heavy degh with wet wholewheat dough. Slow "dum" cooking begins on warm hickory charcoal! 🪵🔥',
    video_url: 'https://assets.mixkit.co/videos/preview/mixkit-chef-adding-salt-and-pepper-to-dish-42784-large.mp4',
    meal_title: 'Wood-Fired Mutton Dum Biryani (Kutchi Style)',
    meal_id: 'm-7',
    created_at: new Date(Date.now() - 3600000 * 1).toISOString(),
    duration_sec: 12
  }
];

const initialNotifications: OzoobaNotification[] = [
  {
    id: 'n-1',
    type: 'new_batch',
    title: 'Dinner Batch Open! 🍲',
    message: 'Meenakshi Iyer just scheduled an active portion slot for Authentic Chettinad Sambar Rice & Vazhaipoo Vadai for Dinner tonight!',
    is_read: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 mins ago
    target_view: 'buyer'
  },
  {
    id: 'n-2',
    type: 'compliment',
    title: 'Peer Compliment Awarded! 🎖️',
    message: 'A buyer awarded you the "Master of Masalas 🌶️" badge for your excellent kitchen presentation!',
    is_read: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 mins ago
    target_view: 'chef'
  },
  {
    id: 'n-3',
    type: 'order_update',
    title: 'New Customer Order 🍳',
    message: 'Your kitchen received a new pre-book order for 2 portions of Shorshe Shola Maach!',
    is_read: false,
    timestamp: new Date(Date.now() - 1000 * 3600 * 1.5).toISOString(), // 1.5 hours ago
    target_view: 'chef'
  }
];

const initialDiscussions: DiscussionComment[] = [
  {
    id: 'c-1',
    meal_id: 'm-1',
    author_id: 'u-1',
    author_name: 'Ananya Sharma',
    author_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    author_role: 'buyer',
    text: 'Is the Vazhaipoo Vadai cooked in fresh oil? I have a slight allergy to reused frying oil.',
    created_at: new Date(Date.now() - 1000 * 3600 * 4).toISOString(),
    likes: 3
  },
  {
    id: 'c-2',
    meal_id: 'm-1',
    author_id: 'u-chef1',
    author_name: 'Meenakshi Iyer',
    author_avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    author_role: 'chef',
    text: 'Hello Ananya! Yes, absolutely. I only use fresh, wood-pressed cold-pressed sesame (gingelly) oil for frying. I never reuse frying oil in my kitchen. You are perfectly safe!',
    created_at: new Date(Date.now() - 1000 * 3600 * 3.1).toISOString(),
    likes: 5
  },
  {
    id: 'c-3',
    meal_id: 'm-3',
    author_id: 'u-buyer2',
    author_name: 'Rohan Mehta',
    author_avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    author_role: 'buyer',
    text: 'Oh my goodness, the mustard flavor is so deep and authentic! Does the Thali contain any sweet dishes like Mishti Doi?',
    created_at: new Date(Date.now() - 1000 * 3600 * 6).toISOString(),
    likes: 2
  },
  {
    id: 'c-4',
    meal_id: 'm-3',
    author_id: 'u-chef2',
    author_name: 'Debashis Banerjee',
    author_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    author_role: 'chef',
    text: 'Pranam Rohan! Glad you loved the mustard punch. This specific Thali does not have Mishti Doi, but if you add a note in your book request, I can sneak in a small cup of homestyle Payesh for you!',
    created_at: new Date(Date.now() - 1000 * 3600 * 5.5).toISOString(),
    likes: 4
  },
  {
    id: 'c-5',
    meal_id: 'm-5',
    author_id: 'u-buyer3',
    author_name: 'Dr. Priya Rao',
    author_avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    author_role: 'buyer',
    text: 'Perfect Satvik composition. Is the Khichdi suitable for patients recovering from seasonal flu?',
    created_at: new Date(Date.now() - 1000 * 3600 * 12).toISOString(),
    likes: 8
  },
  {
    id: 'c-6',
    meal_id: 'm-5',
    author_id: 'u-chef4',
    author_name: 'Uday Singh',
    author_avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    author_role: 'chef',
    text: 'Pranam Doctor. Yes, it is highly recommended. The moong is dry-roasted before boiling, which makes it light on the stomach, and we temper it only with ginger and cumin to assist Agni (digestive fire).',
    created_at: new Date(Date.now() - 1000 * 3600 * 11).toISOString(),
    likes: 12
  }
];

const initialFeastBundles: FeastBundle[] = [
  {
    id: 'bundle-1',
    kitchen_id: 'kitchen-chef1', // matches Meenakshi
    title: 'Heritage South Indian Weekend Feast',
    description: 'A grand family set: 4 fluffy steamed Rice Idlis, 2 crispy Medu Vada, aromatic Sambar Rice, and fresh roasted coconut chutney. Serves 2 perfectly!',
    meal_ids: ['m-1'],
    price_in_inr: 299,
    discount_percentage: 15,
    image_url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
    is_active: true
  },
  {
    id: 'bundle-2',
    kitchen_id: 'kitchen-chef2', // matches Debashis
    title: 'Royal Bengali Fish Combo Thali',
    description: 'The ultimate royal treat: standard Rohu fish curry in mustard oil, fine Basmati rice, seasoned cholar dal, and 4 handmade golden luchis.',
    meal_ids: ['m-2'],
    price_in_inr: 380,
    discount_percentage: 20,
    image_url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80',
    is_active: true
  }
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [stories, setStories] = useState<RecipeStory[]>(() => {
    const saved = localStorage.getItem('ozooba_stories');
    return saved ? JSON.parse(saved) : initialStories;
  });

  const [notifications, setNotifications] = useState<OzoobaNotification[]>(() => {
    const saved = localStorage.getItem('ozooba_notifications');
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  const [discussions, setDiscussions] = useState<DiscussionComment[]>(() => {
    const saved = localStorage.getItem('ozooba_discussions');
    return saved ? JSON.parse(saved) : initialDiscussions;
  });

  // Load state from localStorage or load fallback defaults
  const [profiles, setProfiles] = useState<Profile[]>(() => {
    const saved = localStorage.getItem('ozooba_profiles');
    return saved ? JSON.parse(saved) : mockProfiles;
  });

  const [currentUser, setCurrentUser] = useState<Profile>(() => {
    const saved = localStorage.getItem('ozooba_current_user');
    if (saved) return JSON.parse(saved);
    // Default to the buyer
    return mockProfiles.find(p => p.role === 'buyer') || mockProfiles[0];
  });

  const [kitchens, setKitchens] = useState<Kitchen[]>(() => {
    const saved = localStorage.getItem('ozooba_kitchens');
    return saved ? JSON.parse(saved) : mockKitchens;
  });

  const [meals, setMeals] = useState<Meal[]>(() => {
    const saved = localStorage.getItem('ozooba_meals');
    return saved ? JSON.parse(saved) : mockMeals;
  });

  const [batches, setBatches] = useState<Batch[]>(() => {
    const saved = localStorage.getItem('ozooba_batches');
    return saved ? JSON.parse(saved) : mockBatches;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('ozooba_orders');
    return saved ? JSON.parse(saved) : mockOrders;
  });

  const [feastBundles, setFeastBundles] = useState<FeastBundle[]>(() => {
    const saved = localStorage.getItem('ozooba_feast_bundles');
    return saved ? JSON.parse(saved) : initialFeastBundles;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('ozooba_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Current selected metro
  const [currentMetro, setCurrentMetroState] = useState<MetroCity>(() => {
    const saved = localStorage.getItem('ozooba_current_metro');
    return (saved as MetroCity) || 'Bengaluru';
  });

  // Location Simulation (Updates based on selected Metro default)
  const [userLocation, setUserLocation] = useState(() => {
    const saved = localStorage.getItem('ozooba_user_location');
    if (saved) return JSON.parse(saved);
    return metroPresets['Bengaluru'];
  });

  const addNotification = (notificationData: Omit<OzoobaNotification, 'id' | 'is_read' | 'timestamp'>): OzoobaNotification => {
    const id = `n-${Math.random().toString(36).substr(2, 9)}`;
    const newNotification: OzoobaNotification = {
      ...notificationData,
      id,
      is_read: false,
      timestamp: new Date().toISOString()
    };
    setNotifications(prev => [newNotification, ...prev]);
    return newNotification;
  };

  const markAllNotificationsAsRead = (view?: 'buyer' | 'chef') => {
    setNotifications(prev =>
      prev.map(n => {
        if (!view || n.target_view === view) {
          return { ...n, is_read: true };
        }
        return n;
      })
    );
  };

  const hasUnreadForView = (view: 'buyer' | 'chef'): boolean => {
    return notifications.some(n => n.target_view === view && !n.is_read);
  };

  // Geolocation detection states
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [detectionError, setDetectionError] = useState<string | null>(null);
  const [detectedSuccess, setDetectedSuccess] = useState(false);

  // Synchronize localStorage
  useEffect(() => {
    localStorage.setItem('ozooba_profiles', JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    localStorage.setItem('ozooba_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('ozooba_kitchens', JSON.stringify(kitchens));
  }, [kitchens]);

  useEffect(() => {
    localStorage.setItem('ozooba_meals', JSON.stringify(meals));
  }, [meals]);

  useEffect(() => {
    localStorage.setItem('ozooba_batches', JSON.stringify(batches));
  }, [batches]);

  useEffect(() => {
    localStorage.setItem('ozooba_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('ozooba_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('ozooba_current_metro', currentMetro);
  }, [currentMetro]);

  useEffect(() => {
    localStorage.setItem('ozooba_user_location', JSON.stringify(userLocation));
  }, [userLocation]);

  useEffect(() => {
    localStorage.setItem('ozooba_stories', JSON.stringify(stories));
  }, [stories]);

  useEffect(() => {
    localStorage.setItem('ozooba_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('ozooba_discussions', JSON.stringify(discussions));
  }, [discussions]);

  useEffect(() => {
    localStorage.setItem('ozooba_feast_bundles', JSON.stringify(feastBundles));
  }, [feastBundles]);

  // Synchronize orders over Supabase Realtime channel globally
  useEffect(() => {
    console.log('[App Context Realtime] Initializing channel: public:orders');
    
    const channel = (supabase as any)
      .channel('public:orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload: any) => {
        console.log('[App Context Realtime] Received PostgreSQL event payload:', payload);
        
        if (payload.eventType === 'INSERT') {
          const insertedOrder = payload.new as Order;
          if (insertedOrder) {
            setOrders(prev => {
              // Avoid duplicate items in orders state array
              if (prev.some(o => o.id === insertedOrder.id)) return prev;
              return [insertedOrder, ...prev];
            });
          }
        } else if (payload.eventType === 'UPDATE') {
          const updatedOrder = payload.new as Order;
          if (updatedOrder) {
            setOrders(prev => 
              prev.map(o => o.id === updatedOrder.id ? { ...o, ...updatedOrder } : o)
            );
          }
        }
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, []);

  // Actions
  const switchUser = (profileId: string) => {
    const found = profiles.find(p => p.id === profileId);
    if (found) {
      setCurrentUser(found);
    }
  };

  const registerProfile = (
    profileData: { full_name: string; phone_number: string; role: 'buyer' | 'chef'; avatar_url?: string },
    kitchenName?: string
  ): Profile => {
    const id = `u-${Math.random().toString(36).substr(2, 9)}`;
    const newProfile: Profile = {
      ...profileData,
      id,
      ozooba_points: profileData.role === 'buyer' ? 100 : 0,
      active_discount: 0
    };

    setProfiles(prev => [...prev, newProfile]);

    if (profileData.role === 'chef') {
      const kitchenId = `k-${Math.random().toString(36).substr(2, 9)}`;
      const newKitchen: Kitchen = {
        id: kitchenId,
        chef_id: id,
        kitchen_name: kitchenName || `${profileData.full_name}’s Hearth`,
        bio: `Authentic homemade meals crafted with care by Chef ${profileData.full_name}.`,
        fssai_number: Math.floor(10000000000000 + Math.random() * 90000000000000).toString(),
        metro: currentMetro,
        geo_location: {
          lat: userLocation.lat + (Math.random() - 0.5) * 0.02, // slight jitter to differentiate position on map
          lng: userLocation.lng + (Math.random() - 0.5) * 0.02,
          address: userLocation.address
        },
        is_active: true,
        rating: 4.8,
        reviews_count: 1,
        fssai_status: 'verified',
        fssai_checklist: {
          potable_water: true,
          personal_hygiene: true,
          clean_utensils: true,
          pest_control: true,
          separate_storage: true,
          food_grade_packaging: true
        }
      };
      setKitchens(prev => [...prev, newKitchen]);
    }

    return newProfile;
  };

  const setCurrentMetro = (metro: MetroCity) => {
    setCurrentMetroState(metro);
    // Auto-update user location coordinates to represent the center of target metro
    const preset = metroPresets[metro];
    setUserLocation(preset);
  };

  const calculateDistanceInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the earth in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const autoDetectLocation = (silent = false) => {
    if (!navigator.geolocation) {
      if (!silent) {
        setDetectionError('Geolocation is not supported by your browser.');
      }
      return;
    }

    setIsDetectingLocation(true);
    setDetectionError(null);
    setDetectedSuccess(false);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
        // Find nearest metro preset
        let closestMetro: MetroCity = 'Bengaluru';
        let minDistance = Infinity;

        const metros = Object.keys(metroPresets) as MetroCity[];
        metros.forEach((metro) => {
          const preset = metroPresets[metro];
          const dist = calculateDistanceInKm(latitude, longitude, preset.lat, preset.lng);
          if (dist < minDistance) {
            minDistance = dist;
            closestMetro = metro;
          }
        });

        // Threshold of 150 km for supported area
        if (minDistance <= 150) {
          setCurrentMetroState(closestMetro);
          const formattedAddress = `Simulated Near: ${closestMetro} Hub (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;
          setUserLocation({
            address: formattedAddress,
            lat: latitude,
            lng: longitude
          });
          setDetectedSuccess(true);
        } else {
          // Fallback to default (Bengaluru)
          setCurrentMetroState('Bengaluru');
          setUserLocation(metroPresets['Bengaluru']);
          if (!silent) {
            setDetectionError(`You are outside our supported areas. Nearest supported city is ${closestMetro} (~${Math.round(minDistance)} km away). Falling back to Bengaluru.`);
          }
        }
        setIsDetectingLocation(false);
      },
      (error) => {
        setIsDetectingLocation(false);
        // Fallback to default (Bengaluru) if not already set
        const savedMetro = localStorage.getItem('lowkah_current_metro');
        if (!savedMetro) {
          setCurrentMetroState('Bengaluru');
          setUserLocation(metroPresets['Bengaluru']);
        }
        
        let msg = 'Failed to retrieve location.';
        if (error.code === error.PERMISSION_DENIED) {
          msg = 'Location permission denied. Using default (Bengaluru).';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          msg = 'Location unavailable. Using default (Bengaluru).';
        } else if (error.code === error.TIMEOUT) {
          msg = 'Location request timed out. Using default (Bengaluru).';
        }
        if (!silent) {
          setDetectionError(msg);
        }
      },
      { timeout: 7000, enableHighAccuracy: true }
    );
  };

  // Run on mount if no metro is in localStorage already
  useEffect(() => {
    const savedMetro = localStorage.getItem('lowkah_current_metro');
    if (!savedMetro) {
      autoDetectLocation(true);
    }
  }, []);

  const addToCart = (mealId: string, kitchenId: string, delivery_slot?: string) => {
    setCart(prev => {
      // Find if we have different kitchen items in cart
      const differentKitchen = prev.find(item => item.kitchenId !== kitchenId);
      if (differentKitchen) {
        // Enforce single-kitchen constraint: replace cart entirely
        return [{ mealId, quantity: 1, kitchenId, delivery_slot }];
      }
      
      const existing = prev.find(item => item.mealId === mealId);
      if (existing) {
        return prev.map(item => 
          item.mealId === mealId 
            ? { ...item, quantity: item.quantity + 1, delivery_slot: delivery_slot || item.delivery_slot } 
            : item
        );
      }
      return [...prev, { mealId, quantity: 1, kitchenId, delivery_slot }];
    });
  };

  const removeFromCart = (mealId: string) => {
    setCart(prev => prev.filter(item => item.mealId !== mealId));
  };

  const updateCartQuantity = (mealId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(mealId);
      return;
    }
    setCart(prev => 
      prev.map(item => item.mealId === mealId ? { ...item, quantity } : item)
    );
  };

  const clearCart = () => setCart([]);

  const placeOrder = (): Order[] => {
    if (cart.length === 0) return [];
    
    // For each unique meal in our cart, generate an order
    const newCreatedOrders: Order[] = [];
    
    cart.forEach(item => {
      // Find matching batch
      const activeBatch = batches.find(b => b.meal_id === item.mealId && b.status === 'open');
      if (!activeBatch) return;

      const mealObj = meals.find(m => m.id === item.mealId);
      const price = mealObj ? mealObj.price_in_inr : 150;
      
      const orderId = `o-${Math.random().toString(36).substr(2, 9)}`;
      const order: Order = {
        id: orderId,
        buyer_id: currentUser.id,
        batch_id: activeBatch.id,
        quantity: item.quantity,
        total_price: price * item.quantity,
        order_status: 'pending', // Starts as 'pending' for the real-time handoff flow
        created_at: new Date().toISOString(),
        delivery_slot: item.delivery_slot,
        metadata: { 
          delivery_slot: item.delivery_slot,
          kitchen_id: item.kitchenId,
          meal_title: mealObj?.title || 'Tasty Dish',
          buyer_name: currentUser.full_name
        }
      };
      
      newCreatedOrders.push(order);

      // Publish Realtime DB Event via Supabase channel immediately
      publishOrderChange('INSERT', {
        ...order,
        kitchen_id: item.kitchenId,
        meal_title: mealObj?.title || 'Tasty Dish',
        buyer_name: currentUser.full_name
      });

      // Trigger notification for the Chef
      if (mealObj) {
        addNotification({
          type: 'order_update',
          title: 'New Portion Pre-booked! 🍳',
          message: `Your kitchen received a fresh order of ${item.quantity} portions for "${mealObj.title}" from ${currentUser.full_name}!`,
          target_view: 'chef'
        });
      }
      
      // Update servings booked inside batch
      setBatches(prevBatches => 
        prevBatches.map(b => {
          if (b.id === activeBatch.id) {
            const updatedBooked = b.servings_booked + item.quantity;
            return {
              ...b,
              servings_booked: updatedBooked,
              status: updatedBooked >= b.max_servings ? 'sold-out' : b.status
            };
          }
          return b;
        })
      );
    });

    setOrders(prev => [ ...newCreatedOrders, ...prev ]);
    clearCart();

    // Clear active discount code from profiles & active current user state
    if (currentUser.active_discount && currentUser.active_discount > 0) {
      setProfiles(prevProfiles => 
        prevProfiles.map(p => {
          if (p.id === currentUser.id) {
            return { ...p, active_discount: 0 };
          }
          return p;
        })
      );
      setCurrentUser(prevUser => ({ ...prevUser, active_discount: 0 }));
    }

    return newCreatedOrders;
  };

  const toggleKitchenStatus = (kitchenId: string) => {
    setKitchens(prev => 
      prev.map(k => k.id === kitchenId ? { ...k, is_active: !k.is_active } : k)
    );
  };

  const addMeal = (mealData: Omit<Meal, 'id'>): Meal => {
    const id = `m-${Math.random().toString(36).substr(2, 9)}`;
    const newMeal: Meal = {
      ...mealData,
      id
    };
    setMeals(prev => [newMeal, ...prev]);
    return newMeal;
  };

  const addBatch = (batchData: Omit<Batch, 'id' | 'servings_booked'>): Batch => {
    const id = `b-${Math.random().toString(36).substr(2, 9)}`;
    const newBatch: Batch = {
      ...batchData,
      id,
      servings_booked: 0
    };
    setBatches(prev => [newBatch, ...prev]);

    // Construct buyer notification automatically
    const meal = meals.find(m => m.id === batchData.meal_id);
    const kitchen = meal ? kitchens.find(k => k.id === meal.kitchen_id) : null;
    const kitchenLabel = kitchen ? kitchen.kitchen_name : 'Homemaker chef';

    addNotification({
      type: 'new_batch',
      title: 'New Meal Batch Scheduled! 🍲',
      message: `Chef ${kitchenLabel} just scheduled a fresh batch of "${meal ? meal.title : 'their active recipe'}" for pre-booking (${batchData.meal_time})! Buy now before portion slots sell out!`,
      target_view: 'buyer'
    });

    return newBatch;
  };

  const addStory = (storyData: Omit<RecipeStory, 'id' | 'created_at'>): RecipeStory => {
    const id = `story-${Math.random().toString(36).substr(2, 9)}`;
    const newStory: RecipeStory = {
      ...storyData,
      id,
      created_at: new Date().toISOString()
    };
    setStories(prev => [newStory, ...prev]);
    return newStory;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prevOrders => {
      const order = prevOrders.find(o => o.id === orderId);
      if (order && order.order_status !== 'Dispatched' && status === 'Dispatched') {
        const pointsAwarded = order.quantity * 50; // 50 Ozooba points per serving!
        setProfiles(prevProfiles => 
          prevProfiles.map(p => {
            if (p.id === order.buyer_id) {
              const currentPoints = p.ozooba_points || 0;
              const newPoints = currentPoints + pointsAwarded;
              
              // Force-update active user too if they are the buyer
              if (currentUser.id === p.id) {
                setCurrentUser(prevUser => ({ ...prevUser, ozooba_points: newPoints }));
              }
              return { ...p, ozooba_points: newPoints };
            }
            return p;
          })
        );
      }
      
      const updatedOrders = prevOrders.map(o => o.id === orderId ? { ...o, order_status: status } : o);
      
      // Trigger order status change broadcast
      const updatedOrder = updatedOrders.find(o => o.id === orderId);
      if (updatedOrder) {
        publishOrderChange('UPDATE', updatedOrder);
      }
      
      return updatedOrders;
    });
  };

  const updatePreparedPhoto = (orderId: string, photoUrl: string) => {
    setOrders(prevOrders => {
      const updatedOrders = prevOrders.map(o => o.id === orderId ? { ...o, prepared_photo_url: photoUrl } : o);
      const updatedOrder = updatedOrders.find(o => o.id === orderId);
      if (updatedOrder) {
        publishOrderChange('UPDATE', updatedOrder);
      }
      return updatedOrders;
    });
  };

  const addFeastBundle = (bundle: Omit<FeastBundle, 'id' | 'is_active'>) => {
    const newBundle: FeastBundle = {
      ...bundle,
      id: `bundle-${Date.now()}`,
      is_active: true
    };
    setFeastBundles(prev => {
      const updated = [...prev, newBundle];
      return updated;
    });
    addNotification({
      type: 'new_batch',
      title: 'New Feast Bundle Crafted! 🍛',
      message: `Kitchen published a new curated Multi-dish Bundle: "${bundle.title}" at super value pricing!`,
      target_view: 'buyer'
    });
    return newBundle;
  };

  const subscribeToClubPass = () => {
    setProfiles(prevProfiles => {
      return prevProfiles.map(p => {
        if (p.id === currentUser.id) {
          return { ...p, is_club_member: true, club_joined_date: new Date().toISOString() };
        }
        return p;
      });
    });

    setCurrentUser(prev => {
      return { ...prev, is_club_member: true, club_joined_date: new Date().toISOString() };
    });

    addNotification({
      type: 'general',
      title: 'Welcome to Ozooba Club! 🏆',
      message: 'Unlock unlocked: Enjoy unlimited free delivery (₹0 fees) and priority cooking times with your new Club Pass.',
      target_view: 'buyer'
    });
  };

  const updateOrderHygieneTracker = (orderId: string, tasks: string[], temperature?: number) => {
    setOrders(prevOrders => {
      const updatedOrders = prevOrders.map(o => {
        if (o.id === orderId) {
          return {
            ...o,
            hygiene_checked_tasks: tasks,
            cooked_temperature_f: temperature,
            packed_at_time: o.packed_at_time || new Date(Date.now() + 600000).toISOString()
          };
        }
        return o;
      });
      const updatedOrder = updatedOrders.find(o => o.id === orderId);
      if (updatedOrder) {
        publishOrderChange('UPDATE', updatedOrder);
      }
      return updatedOrders;
    });
  };

  const submitOrderFeedback = (orderId: string, rating: number, feedback: string) => {
    setOrders(prevOrders => {
      const updatedOrders = prevOrders.map(o => {
        if (o.id === orderId) {
          return {
            ...o,
            rating,
            feedback,
            feedback_date: new Date().toISOString()
          };
        }
        return o;
      });

      // Find the order to update kitchen scores
      const ratedOrder = updatedOrders.find(o => o.id === orderId);
      if (ratedOrder) {
        // Trigger order update broadcast
        publishOrderChange('UPDATE', ratedOrder);

        // Update the corresponding kitchen review counts and average rating
        const batch = batches.find(b => b.id === ratedOrder.batch_id);
        const meal = batch ? meals.find(m => m.id === batch.meal_id) : null;
        if (meal) {
          setKitchens(prevKitchens => {
            const updatedKitchens = prevKitchens.map(kitchen => {
              if (kitchen.id === meal.kitchen_id) {
                const currentRating = kitchen.rating || 4.8;
                const currentReviewsCount = kitchen.reviews_count || 12;
                
                // Calculate new average rating elegantly
                const newReviewsCount = currentReviewsCount + 1;
                const newRating = Number(((currentRating * currentReviewsCount + rating) / newReviewsCount).toFixed(1));
                
                return {
                  ...kitchen,
                  rating: newRating,
                  reviews_count: newReviewsCount
                };
              }
              return kitchen;
            });
            localStorage.setItem('ozooba_kitchens', JSON.stringify(updatedKitchens));
            return updatedKitchens;
          });

          // Add a notification/compliment for the chef so they know!
          const buyerProfile = profiles.find(p => p.id === ratedOrder.buyer_id);
          const buyerLabel = buyerProfile ? buyerProfile.full_name : 'A neighbor';
          
          addNotification({
            type: 'compliment',
            title: `New ${rating}-Star Order Feedback! ⭐`,
            message: `${buyerLabel} left feedback on "${meal.title}": "${feedback || 'No written comment'}"`,
            target_view: 'chef'
          });
        }
      }

      return updatedOrders;
    });
  };

  const redeemPoints = (profileId: string, amount: number, discountInInr?: number): boolean => {
    let success = false;
    setProfiles(prevProfiles => {
      const updated = prevProfiles.map(p => {
        if (p.id === profileId) {
          const currentPoints = p.ozooba_points || 0;
          if (currentPoints >= amount) {
            const newPoints = currentPoints - amount;
            const currentDiscount = p.active_discount || 0;
            const newDiscount = currentDiscount + (discountInInr || 0);
            success = true;
            if (currentUser.id === p.id) {
              setCurrentUser(prevUser => ({ 
                ...prevUser, 
                ozooba_points: newPoints,
                active_discount: newDiscount
              }));
            }
            return { 
              ...p, 
              ozooba_points: newPoints, 
              active_discount: newDiscount
            };
          }
        }
        return p;
      });
      return updated;
    });
    return success;
  };

  const updateFssaiDetails = (
    kitchenId: string,
    fssaiNumber: string,
    status: 'pending' | 'verified' | 'rejected',
    checklist: Kitchen['fssai_checklist']
  ) => {
    setKitchens(prev =>
      prev.map(k => k.id === kitchenId ? {
        ...k,
        fssai_number: fssaiNumber,
        fssai_status: status,
        fssai_checklist: checklist
      } : k)
    );
  };

  const addDiscussionComment = (
    mealId: string,
    text: string,
    role: 'buyer' | 'chef' = 'buyer',
    authorName?: string,
    authorAvatar?: string
  ): DiscussionComment => {
    const id = `c-${Math.random().toString(36).substr(2, 9)}`;
    const newComment: DiscussionComment = {
      id,
      meal_id: mealId,
      author_id: currentUser.id,
      author_name: authorName || currentUser.full_name,
      author_avatar: authorAvatar || currentUser.avatar_url,
      author_role: role,
      text,
      created_at: new Date().toISOString(),
      likes: 0
    };

    setDiscussions(prev => [newComment, ...prev]);
    return newComment;
  };

  const likeComment = (commentId: string) => {
    setDiscussions(prev =>
      prev.map(c => (c.id === commentId ? { ...c, likes: c.likes + 1 } : c))
    );
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      setCurrentUser,
      profiles,
      kitchens,
      meals,
      batches,
      orders,
      cart,
      setCart,
      currentMetro,
      setCurrentMetro,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      placeOrder,
      toggleKitchenStatus,
      addMeal,
      addBatch,
      updateOrderStatus,
      submitOrderFeedback,
      updateFssaiDetails,
      redeemPoints,
      switchUser,
      registerProfile,
      userLocation,
      setUserLocation,
      isDetectingLocation,
      detectionError,
      detectedSuccess,
      autoDetectLocation,
      stories,
      addStory,
      notifications,
      markAllNotificationsAsRead,
      addNotification,
      hasUnreadForView,
      discussions,
      addDiscussionComment,
      likeComment,
      updatePreparedPhoto,
      feastBundles,
      addFeastBundle,
      subscribeToClubPass,
      updateOrderHygieneTracker
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

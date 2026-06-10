/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import { Meal, Batch, Order, OrderStatus, Kitchen } from '../types';
import ActiveOrderCamera from './ActiveOrderCamera';
import { 
  Plus, 
  ToggleLeft, 
  ToggleRight, 
  Calendar, 
  User, 
  Clock, 
  Check, 
  ChevronRight, 
  ShoppingBag, 
  Loader, 
  PlusCircle, 
  AlertTriangle,
  Award,
  ShieldCheck,
  FileText,
  ExternalLink,
  BookOpen,
  Info,
  Search,
  ChevronLeft,
  TrendingUp,
  Sparkles,
  Filter,
  ArrowUpRight,
  Users,
  RefreshCw,
  Camera,
  Video,
  Trash2
} from 'lucide-react';

interface ChefDashboardProps {
  onSwitchToBuyerView?: () => void;
  onOpenCart?: () => void;
}

export default function ChefDashboard({ onSwitchToBuyerView, onOpenCart }: ChefDashboardProps) {
  const { 
    currentUser, 
    kitchens, 
    meals, 
    batches, 
    orders, 
    toggleKitchenStatus, 
    addMeal, 
    addBatch, 
    updateOrderStatus,
    updateFssaiDetails,
    switchUser,
    profiles,
    stories,
    addStory,
    discussions,
    addDiscussionComment,
    addNotification,
    addToCart,
    updatePreparedPhoto,
    addFeastBundle,
    feastBundles,
    updateOrderHygieneTracker
  } = useApp();

  // Find current chef's kitchen
  const chefKitchen = kitchens.find(k => k.chef_id === currentUser.id);

  // FSSAI Verification states
  const [fssaiFormNumber, setFssaiFormNumber] = useState(chefKitchen?.fssai_number || '');
  const [fssaiChecklist, setFssaiChecklist] = useState({
    potable_water: chefKitchen?.fssai_checklist?.potable_water ?? false,
    personal_hygiene: chefKitchen?.fssai_checklist?.personal_hygiene ?? false,
    clean_utensils: chefKitchen?.fssai_checklist?.clean_utensils ?? false,
    pest_control: chefKitchen?.fssai_checklist?.pest_control ?? false,
    separate_storage: chefKitchen?.fssai_checklist?.separate_storage ?? false,
    food_grade_packaging: chefKitchen?.fssai_checklist?.food_grade_packaging ?? false,
  });
  const [fssaiStatusMsg, setFssaiStatusMsg] = useState<{ text: string; type: 'success' | 'error' | '' }>({ text: '', type: '' });
  const [viewingGuidelines, setViewingGuidelines] = useState(false);

  // Realtime Audio-Visual alert states for incoming pre-orders
  const [activeAlertOrder, setActiveAlertOrder] = useState<any | null>(null);

  // Synthesizer to trigger beautiful double culinary chime alert
  const triggerAudioAlert = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const now = ctx.currentTime;
      
      // Double resonant crystal tone (C5 -> E5)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, now); // C5
      gain1.gain.setValueAtTime(0.12, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.35);
      
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(659.25, now + 0.12); // E5
      gain2.gain.setValueAtTime(0, now);
      gain2.gain.setValueAtTime(0.12, now + 0.12);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.12);
      osc2.stop(now + 0.6);
    } catch (e) {
      console.warn('Audio synthesis failed because of sandbox browser restrictions:', e);
    }
  };

  // Subscribe to real-time public:orders channel via Supabase
  React.useEffect(() => {
    if (!chefKitchen) return;
    
    console.log(`[Chef Realtime] Subscribed to Supabase Channel: public:orders | Kitchen ID: ${chefKitchen.id}`);
    
    const channel = (supabase as any)
      .channel('public:orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload: any) => {
        console.log('[Chef Realtime] Received order change payload:', payload);
        const incoming = payload.new;
        if (!incoming) return;

        const targetKitchenId = incoming.kitchen_id || incoming.metadata?.kitchen_id;
        const isPending = incoming.order_status === 'pending' || incoming.status === 'pending';

        if (isPending && targetKitchenId === chefKitchen.id) {
          triggerAudioAlert();
          setActiveAlertOrder(incoming);
        }
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [chefKitchen?.id]);

  React.useEffect(() => {
    if (chefKitchen) {
      setFssaiFormNumber(chefKitchen.fssai_number || '');
      setFssaiChecklist({
        potable_water: chefKitchen.fssai_checklist?.potable_water ?? false,
        personal_hygiene: chefKitchen.fssai_checklist?.personal_hygiene ?? false,
        clean_utensils: chefKitchen.fssai_checklist?.clean_utensils ?? false,
        pest_control: chefKitchen.fssai_checklist?.pest_control ?? false,
        separate_storage: chefKitchen.fssai_checklist?.separate_storage ?? false,
        food_grade_packaging: chefKitchen.fssai_checklist?.food_grade_packaging ?? false,
      });
      setFssaiStatusMsg({ text: '', type: '' });
    }
  }, [chefKitchen?.id]);

  // Scheduler Form state
  const [schedulerMealId, setSchedulerMealId] = useState('');
  const [schedulerDate, setSchedulerDate] = useState('2026-06-07');
  const [schedulerTime, setSchedulerTime] = useState<'Lunch' | 'Dinner'>('Lunch');
  const [schedulerMaxServings, setSchedulerMaxServings] = useState(15);
  const [schedulerStatusMsg, setSchedulerStatusMsg] = useState('');

  // Add Recipe Form State
  const [showRecipeForm, setShowRecipeForm] = useState(false);
  const [recipeTitle, setRecipeTitle] = useState('');
  const [recipeDesc, setRecipeDesc] = useState('');
  const [recipeCuisine, setRecipeCuisine] = useState('Home-style South Indian');
  const [recipeDiet, setRecipeDiet] = useState<'Pure Veg' | 'Eggitarian' | 'Non-Veg' | 'Jain (No Root Veg)' | 'Satvik'>('Pure Veg');
  const [recipePrice, setRecipePrice] = useState(150);
  const [recipeImage, setRecipeImage] = useState('https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600');
  const [recipeCalories, setRecipeCalories] = useState<number | ''>('');
  const [recipeProtein, setRecipeProtein] = useState<number | ''>('');
  const [recipeFiber, setRecipeFiber] = useState<number | ''>('');

  // Feast Bundles creation states
  const [showFeastForm, setShowFeastForm] = useState(false);
  const [feastTitle, setFeastTitle] = useState('');
  const [feastDesc, setFeastDesc] = useState('');
  const [feastDiscount, setFeastDiscount] = useState(15);
  const [selectedFeastMeals, setSelectedFeastMeals] = useState<string[]>([]);
  const [feastImage, setFeastImage] = useState('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600');
  const [feastStatusMsg, setFeastStatusMsg] = useState('');

  // Recipe Process Story Studio Form State
  const [storyUseTemplate, setStoryUseTemplate] = useState(true);
  const [storyTemplateUrl, setStoryTemplateUrl] = useState('https://assets.mixkit.co/videos/preview/mixkit-frying-and-pouring-oil-over-food-40919-large.mp4');
  const [storyCustomUrl, setStoryCustomUrl] = useState('');
  const [storyCaptionText, setStoryCaptionText] = useState('');
  const [storyTaggedMealId, setStoryTaggedMealId] = useState('');
  const [storySuccessMsg, setStorySuccessMsg] = useState('');
  const [storyErrorMsg, setStoryErrorMsg] = useState('');

  // 🏛️ Completed Orders View active states
  const [activeSubView, setActiveSubView] = useState<'live' | 'completed'>('live');
  const [completedQuery, setCompletedQuery] = useState('');
  const [completedFilterMeal, setCompletedFilterMeal] = useState('all');
  const [completedSort, setCompletedSort] = useState<'newest' | 'oldest' | 'revenue_high' | 'revenue_low'>('newest');
  const [completedPage, setCompletedPage] = useState(1);
  const completedPageSize = 5; // Paginated list of completed orders with total revenue & ingredients
  const [reorderingIds, setReorderingIds] = useState<Record<string, boolean>>({});
  const [activeCameraOrderId, setActiveCameraOrderId] = useState<string | null>(null);

  // Trigger simulated onboarding for buyer if they visit
  if (currentUser.role !== 'chef' || !chefKitchen) {
    const defaultChef = profiles.find(p => p.role === 'chef') || profiles[1];
    return (
      <div className="bg-white rounded-3xl p-8 border border-brand-sand max-w-xl mx-auto text-center space-y-6 shadow-sm">
        <div className="relative w-20 h-20 mx-auto rounded-3xl bg-brand-green-pale flex items-center justify-center text-4xl">
          🍳
          <span className="absolute -bottom-1 -right-1 text-xs">⭐</span>
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-serif font-black text-brand-green">
            Switch to Chef View
          </h3>
          <p className="text-xs text-brand-charcoal/70 leading-relaxed">
            You are currently browsing the app as <span className="font-bold text-brand-green">{currentUser.full_name} (Buyer)</span>.
            In order to operate cooking timers, schedule meal portions, and advance order delivery pipelines, switch to a Home Chef profile.
          </p>
        </div>

        <div className="bg-brand-cream border border-brand-sand/55 p-4 rounded-2xl text-left space-y-3">
          <p className="text-xs font-bold text-brand-charcoal/60 uppercase tracking-wide">Quick Select a Simulated Chef:</p>
          <div className="space-y-2">
            {profiles.filter(p => p.role === 'chef').slice(0, 2).map((chef) => (
              <button
                key={chef.id}
                onClick={() => switchUser(chef.id)}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white border border-brand-sand hover:border-brand-green/30 transition text-left"
              >
                <div className="flex items-center gap-2.5">
                  <img src={chef.avatar_url} alt={chef.full_name} className="w-8 h-8 rounded-full object-cover" referrerPolicy="no-referrer" />
                  <div>
                    <p className="text-xs font-bold text-brand-charcoal leading-none">{chef.full_name}</p>
                    <span className="text-[10px] text-brand-charcoal/50">Chef Premium Partner</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-brand-green" />
              </button>
            ))}
          </div>
        </div>

        <p className="text-[10px] text-brand-charcoal/40 italic">
          * Demo Tip: You can switch back to {currentUser.full_name} at any time using the Sandbox Selector in the top right menu!
        </p>
      </div>
    );
  }

  // Find recipes of this kitchen
  const chefRecipes = meals.filter(m => m.kitchen_id === chefKitchen.id);
  
  // Find scheduled batches of chef meals
  const chefRecipeIds = chefRecipes.map(m => m.id);
  const chefBatches = batches.filter(b => chefRecipeIds.includes(b.meal_id));

  // Find orders associated with chef batches
  const chefBatchIds = chefBatches.map(b => b.id);
  const chefOrders = orders.filter(o => chefBatchIds.includes(o.batch_id)).sort((a,b) => b.created_at.localeCompare(a.created_at));

  // Helper to extract key ingredients based on title and description
  const getIngredientsForMeal = (title: string, description: string): string[] => {
    const result: string[] = [];
    const lowerTitle = title.toLowerCase();
    const lowerDesc = description.toLowerCase();

    if (lowerTitle.includes('sambar') || lowerDesc.includes('sambar')) {
      result.push('Organic Pigeon Peas (Toor Dal)', 'Drumsticks', 'Heirloom Shallots', 'Tamarind Shards', 'Hand-ground Chettinad Sambar Masala');
    }
    if (lowerTitle.includes('roast') || lowerTitle.includes('vazhaipoo') || lowerDesc.includes('patty') || lowerDesc.includes('potato') || lowerDesc.includes('vadai')) {
      result.push('Organic Raw Banana Flower', 'Heirloom Baby Potatoes', 'Fresh Coconut Shavings', 'Fresh Curry Leaves', 'Cold-pressed Mustard Oil');
    }
    if (lowerTitle.includes('maach') || lowerDesc.includes('fish') || lowerDesc.includes('rohu') || lowerDesc.includes('mustard')) {
      result.push('Yamuna Rohu Fish Cut', 'Sharp Yellow Mustard Paste', 'Slit Green Chilies', 'Premium Gobindobhog Rice', 'Kashmiri Turmeric');
    }
    if (lowerTitle.includes('thali') || lowerDesc.includes('kathiawadi') || lowerDesc.includes('eggplant')) {
      result.push('Smoky Eggplant (Ringan)', 'Organic Churned Butter', 'Native Organic Jaggery', 'Cold-pressed Groundnut Oil', 'Milled Bajra Flour');
    }
    if (lowerTitle.includes('biryani') || lowerDesc.includes('saffron') || lowerDesc.includes('dum') || lowerDesc.includes('mutton')) {
      result.push('Double-aged Basmati Rice', 'Kashmiri Saffron Shavings', 'Pure Artisanal Ghee', 'Fresh Mint Leaves', 'Whole Cardamom & Cloves');
    }
    if (lowerTitle.includes('khichdi') || lowerDesc.includes('lentil') || lowerDesc.includes('ghee')) {
      result.push('Organic Yellow Moong Dal', 'Aromatic Basmati Rice', 'Pure Vedic Cow Ghee', 'Whole Cumin Seeds', 'Asafoetida (Hing)');
    }
    if (lowerTitle.includes('kheer') || lowerTitle.includes('payasam') || lowerDesc.includes('milk') || lowerDesc.includes('cardamom')) {
      result.push('Whole A2 Milk', 'Aromatic Basmati Rice', 'Green Cardamom Powder', 'Ghee-roasted Cashew Nuts', 'Subtle Golden Raisins');
    }
    if (lowerTitle.includes('appam') || lowerDesc.includes('fermented')) {
      result.push('Fermented Ponni Rice Flour', 'Fresh Coconut Milk extraction', 'Natural Yeast Cultures', 'Organic Sugar syrup');
    }
    if (lowerTitle.includes('dosa') || lowerTitle.includes('idli') || lowerDesc.includes('podi') || lowerDesc.includes('coffee')) {
      result.push('Fermented Black Gram', 'Premium Parboiled Rice', 'Organic Fenugreek Seeds', 'Premium Gun Powder (Podi)', 'Fine Chicory-blend Coffee Beans');
    }

    if (result.length === 0) {
      const matches = ['paneer', 'mustard oil', 'turmeric', 'ghee', 'cilantro', 'garam masala', 'ginger', 'curry leaves', 'coconut milk'];
      for (const match of matches) {
        if (lowerTitle.includes(match) || lowerDesc.includes(match)) {
          result.push(match.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
        }
      }
    }

    if (result.length === 0) {
      result.push('Cold-pressed Sourcing Oil', 'Artisanal Ground Spices', 'Organic Rock Salt', 'Fresh Coriander Leaves');
    }

    return [...new Set(result)];
  };

  // Filter orders by active vs completed
  const liveOrders = chefOrders.filter(
    (o) => o.order_status !== 'delivered' && o.order_status !== 'Dispatched'
  );

  const rawCompletedOrders = chefOrders.filter(
    (o) => o.order_status === 'delivered' || o.order_status === 'Dispatched'
  );

  // Now process searching, filtering, and sorting for completed orders
  const processedCompletedOrders = rawCompletedOrders.filter((o) => {
    // 1. Search filter (by Order ID, Customer Name, or Recipe Title)
    const batch = chefBatches.find((b) => b.id === o.batch_id);
    const recipe = batch ? chefRecipes.find((r) => r.id === batch.meal_id) : undefined;
    const buyerName = o.metadata?.buyer_name || 'Neighbor Customer';
    
    const matchesSearch = 
      o.id.toLowerCase().includes(completedQuery.toLowerCase()) ||
      buyerName.toLowerCase().includes(completedQuery.toLowerCase()) ||
      (recipe?.title || '').toLowerCase().includes(completedQuery.toLowerCase());

    // 2. Meal select filter
    const matchesMeal = completedFilterMeal === 'all' || (batch?.meal_id === completedFilterMeal);

    return matchesSearch && matchesMeal;
  });

  // Apply sorting
  const sortedCompletedOrders = [...processedCompletedOrders].sort((a, b) => {
    if (completedSort === 'newest') {
      return b.created_at.localeCompare(a.created_at);
    }
    if (completedSort === 'oldest') {
      return a.created_at.localeCompare(b.created_at);
    }
    if (completedSort === 'revenue_high') {
      return b.total_price - a.total_price;
    }
    if (completedSort === 'revenue_low') {
      return a.total_price - b.total_price;
    }
    return 0;
  });

  // Calculate stats based on raw Completed Orders of this chef
  const totalCompletedRevenue = rawCompletedOrders.reduce((sum, o) => sum + o.total_price, 0);
  const totalCompletedCount = rawCompletedOrders.length;
  const uniqueBuyersCount = new Set(rawCompletedOrders.map((o) => o.buyer_id)).size;
  
  // Find top dish
  const dishCounts: Record<string, { title: string; count: number }> = {};
  rawCompletedOrders.forEach((o) => {
    const batch = chefBatches.find((b) => b.id === o.batch_id);
    const recipe = batch ? chefRecipes.find((r) => r.id === batch.meal_id) : undefined;
    if (recipe) {
      if (!dishCounts[recipe.id]) {
        dishCounts[recipe.id] = { title: recipe.title, count: 0 };
      }
      dishCounts[recipe.id].count += o.quantity;
    }
  });
  
  let topDishTitle = 'N/A';
  let topDishCount = 0;
  Object.values(dishCounts).forEach((entry) => {
    if (entry.count > topDishCount) {
      topDishCount = entry.count;
      topDishTitle = entry.title;
    }
  });

  // Handle buyer reordering from Completed Orders view
  const handleReorder = (order: Order, targetMeal: Meal) => {
    setReorderingIds(prev => ({ ...prev, [order.id]: true }));
    
    // Add to cart
    addToCart(targetMeal.id, targetMeal.kitchen_id, order.delivery_slot || order.metadata?.delivery_slot);
    
    // Switch dynamic profile context to simulated buyer so points and cart sync beautifully
    if (currentUser.id !== order.buyer_id) {
      switchUser(order.buyer_id);
    }

    addNotification({
      type: 'general',
      title: 'Reordered successfully! 🛒',
      message: `Added "${targetMeal.title}" back to your cart and switched to your buyer profile so you can place the order!`,
      target_view: 'buyer'
    });

    // Reset indicator and navigate cleanly to buyer views/open drawer
    setTimeout(() => {
      setReorderingIds(prev => ({ ...prev, [order.id]: false }));
      if (onSwitchToBuyerView) {
        onSwitchToBuyerView();
      }
      if (onOpenCart) {
        onOpenCart();
      }
    }, 600);
  };

  // Paginated selection calculation
  const totalCompletedPages = Math.ceil(sortedCompletedOrders.length / completedPageSize) || 1;
  const paginatedCompletedOrders = sortedCompletedOrders.slice(
    (completedPage - 1) * completedPageSize,
    completedPage * completedPageSize
  );

  // Handle batch publication
  const handleScheduleBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulerMealId) {
      setSchedulerStatusMsg('Please select a registered menu recipe first!');
      return;
    }

    addBatch({
      meal_id: schedulerMealId,
      delivery_date: schedulerDate,
      meal_time: schedulerTime,
      max_servings: schedulerMaxServings,
      status: 'open'
    });

    setSchedulerStatusMsg('Success! Portion batch has been published live to neighborhood search feed.');
    // auto-reset
    setTimeout(() => {
      setSchedulerStatusMsg('');
      setSchedulerMealId('');
    }, 3000);
  };

  // Add recipe handler
  const handleAddRecipe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipeTitle || !recipeDesc) return;

    const caloriesVal = recipeCalories === '' ? Math.floor(Math.random() * 200) + 300 : Number(recipeCalories);
    const proteinVal = recipeProtein === '' ? Math.floor(Math.random() * 10) + 8 : Number(recipeProtein);
    const fiberVal = recipeFiber === '' ? Math.floor(Math.random() * 6) + 3 : Number(recipeFiber);

    const created = addMeal({
      kitchen_id: chefKitchen.id,
      title: recipeTitle,
      description: recipeDesc,
      cuisine_type: recipeCuisine,
      dietary_tag: recipeDiet,
      price_in_inr: recipePrice,
      image_url: recipeImage,
      nutritional_data: {
        calories: caloriesVal,
        protein_g: proteinVal,
        fiber_g: fiberVal
      }
    });

    // Pick as default scheduled recipe
    setSchedulerMealId(created.id);
    setShowRecipeForm(false);
    // clear input fields
    setRecipeTitle('');
    setRecipeDesc('');
    setRecipeCalories('');
    setRecipeProtein('');
    setRecipeFiber('');
  };

  const handleCreateFeastBundle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feastTitle || !feastDesc || selectedFeastMeals.length === 0) {
      setFeastStatusMsg('Please select at least one meal and fill in title & description.');
      return;
    }

    const calculatedOriginalPrice = selectedFeastMeals.reduce((sum, id) => {
      const m = meals.find(meal => meal.id === id);
      return sum + (m ? m.price_in_inr : 0);
    }, 0);
    const calculatedDiscountedPrice = Math.round(calculatedOriginalPrice * (1 - feastDiscount / 100));

    addFeastBundle({
      kitchen_id: chefKitchen.id,
      title: feastTitle,
      description: feastDesc,
      meal_ids: selectedFeastMeals,
      price_in_inr: calculatedDiscountedPrice,
      discount_percentage: Number(feastDiscount),
      image_url: feastImage || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600'
    });

    setFeastStatusMsg('Success! Feast combo published to neighbor feeds.');
    setTimeout(() => {
      setFeastStatusMsg('');
      setFeastTitle('');
      setFeastDesc('');
      setSelectedFeastMeals([]);
      setShowFeastForm(false);
    }, 2500);
  };

  // Publish Story handler
  const handlePublishStory = (e: React.FormEvent) => {
    e.preventDefault();
    setStorySuccessMsg('');
    setStoryErrorMsg('');

    const targetVideoUrl = storyUseTemplate ? storyTemplateUrl : storyCustomUrl.trim();
    if (!targetVideoUrl) {
      setStoryErrorMsg('Please select a process video loop template or paste a valid MP4 URL.');
      return;
    }

    if (!storyCaptionText.trim()) {
      setStoryErrorMsg('Please write a quick caption about your kitchen process.');
      return;
    }

    const taggedMeal = chefRecipes.find(r => r.id === storyTaggedMealId);

    addStory({
      chef_id: currentUser.id,
      chef_name: currentUser.full_name,
      chef_avatar_url: currentUser.avatar_url,
      kitchen_name: chefKitchen.kitchen_name,
      caption: storyCaptionText.trim(),
      video_url: targetVideoUrl,
      meal_id: storyTaggedMealId || undefined,
      meal_title: taggedMeal ? taggedMeal.title : undefined,
      duration_sec: 15
    });

    setStorySuccessMsg('🎉 Successfully published! Your kitchen process story is live on the Buyer Discovery Feed!');
    
    // clear fields
    setStoryCaptionText('');
    setStoryCustomUrl('');
    setStoryTaggedMealId('');
    
    setTimeout(() => {
      setStorySuccessMsg('');
    }, 4500);
  };

  // Submit and update FSSAI compliance details
  const handleFssaiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chefKitchen) return;

    // FSSAI 14-digit format check
    const cleanNum = fssaiFormNumber.trim();
    if (!/^\d{14}$/.test(cleanNum)) {
      setFssaiStatusMsg({
        text: 'Invalid FSSAI License Format. Must be exactly 14 numeric digits.',
        type: 'error'
      });
      return;
    }

    // Determine verification status based on checklists and digits
    const allChecked = Object.values(fssaiChecklist).every(val => val === true);
    const newStatus = allChecked ? 'verified' : 'pending';

    updateFssaiDetails(chefKitchen.id, cleanNum, newStatus, fssaiChecklist);

    if (allChecked) {
      setFssaiStatusMsg({
        text: '🎉 FSSAI Verification Approved! Your kitchen status is now marked as Verified under Schedule 4 Standards.',
        type: 'success'
      });
    } else {
      setFssaiStatusMsg({
        text: 'FSSAI License updated! However, please tick off all Schedule 4 compliance checks to achieve "Verified Partner" status.',
        type: 'success'
      });
    }
  };

  const advanceOrderStatus = (orderId: string, currentStatus: OrderStatus) => {
    // If it's part of the new real-time pipeline
    if (['pending', 'preparing', 'driver_en_route', 'delivered'].includes(currentStatus)) {
      const livePipeline: OrderStatus[] = ['pending', 'preparing', 'driver_en_route', 'delivered'];
      const currentIndex = livePipeline.indexOf(currentStatus);
      if (currentIndex >= 0 && currentIndex < livePipeline.length - 1) {
        updateOrderStatus(orderId, livePipeline[currentIndex + 1]);
      }
    } else {
      // Legacy fallback
      const legacyPipeline: OrderStatus[] = ['Pending Payment', 'Confirmed', 'Preparing', 'Ready for Pickup', 'Dispatched'];
      const currentIndex = legacyPipeline.indexOf(currentStatus);
      if (currentIndex >= 0 && currentIndex < legacyPipeline.length - 1) {
        updateOrderStatus(orderId, legacyPipeline[currentIndex + 1]);
      }
    }
  };

  const getStatusBadgeStyle = (status: OrderStatus) => {
    switch (status) {
      // New Realtime Status Styles
      case 'pending':
        return 'bg-amber-100 text-amber-805 border-amber-300 font-bold animate-pulse';
      case 'preparing':
        return 'bg-purple-100 text-purple-800 border-purple-200 font-bold';
      case 'driver_en_route':
        return 'bg-sky-100 text-sky-800 border-sky-200 font-bold';
      case 'delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200 font-bold';
      // Legacy Status Styles
      case 'Pending Payment':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Confirmed':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'Preparing':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Ready for Pickup':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Dispatched':
        return 'bg-emerald-600 text-brand-cream border-emerald-300';
      default:
        return 'bg-brand-sand/55 text-brand-charcoal border-brand-sand/50';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. KITCHEN CONTROL PANEL BANNER */}
      <div className="bg-brand-green text-brand-cream rounded-3xl p-6 shadow-sm border border-brand-green flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
            <span className="text-[10px] uppercase font-bold tracking-widest text-brand-ochre">Live Console</span>
          </div>
          <h2 className="text-2xl font-serif font-black leading-tight">
            {chefKitchen.kitchen_name}
          </h2>
          <p className="text-xs text-brand-cream/70 max-w-md">
            Lead Chef: {currentUser.full_name} | Licensed FSSAI Address under geofencing limits.
          </p>
        </div>

        {/* Accepting Orders Status Toggle */}
        <div className="flex items-center gap-3 bg-brand-green-hover/20 p-3 rounded-2xl border border-brand-cream/10 shrink-0">
          <div>
            <p className="text-xs font-bold leading-none text-right">Kitchen Status</p>
            <span className="text-[10px] text-brand-ochre font-semibold shrink-0">
              {chefKitchen.is_active ? '🔴 Active & Accepting Orders' : '⚪ Closed / Hibernating'}
            </span>
          </div>
          <button 
            onClick={() => toggleKitchenStatus(chefKitchen.id)}
            className="focus:outline-none cursor-pointer"
            id="toggle-kitchen-status"
          >
            {chefKitchen.is_active ? (
              <ToggleRight className="w-11 h-11 text-emerald-400" />
            ) : (
              <ToggleLeft className="w-11 h-11 text-brand-cream/40" />
            )}
          </button>
        </div>
      </div>

      {/* 1.1 CHEF SUB-NAVIGATION TABS */}
      <div className="flex border-b border-brand-sand gap-6" id="chef-sub-nav-tabs">
        <button
          onClick={() => setActiveSubView('live')}
          className={`pb-3 text-xs md:text-sm font-bold uppercase tracking-wider relative transition cursor-pointer flex items-center gap-2 ${
            activeSubView === 'live' 
              ? 'text-brand-green border-b-2 border-brand-green font-extrabold' 
              : 'text-brand-charcoal/50 hover:text-brand-charcoal'
          }`}
          id="chef-tab-live"
        >
          <span>🍳 Operations &amp; Live Kitchen</span>
          {liveOrders.length > 0 && (
            <span className="bg-brand-ochre text-brand-cream text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold animate-pulse">
              {liveOrders.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveSubView('completed')}
          className={`pb-3 text-xs md:text-sm font-bold uppercase tracking-wider relative transition cursor-pointer flex items-center gap-2 ${
            activeSubView === 'completed' 
              ? 'text-brand-green border-b-2 border-brand-green font-extrabold' 
              : 'text-brand-charcoal/50 hover:text-brand-charcoal'
          }`}
          id="chef-tab-completed"
        >
          <span>📊 Completed Orders &amp; Ledger</span>
          {rawCompletedOrders.length > 0 && (
            <span className="bg-brand-green-pale text-brand-green border border-brand-green/20 text-[10px] px-1.5 py-0.5 rounded-full font-semibold font-sans">
              {rawCompletedOrders.length}
            </span>
          )}
        </button>
      </div>

      {activeSubView === 'live' ? (
        <>
          {/* 1.5 FSSAI COMPLIANCE & VERIFICATION SYSTEM */}
      <div className="bg-white border border-brand-sand rounded-3xl p-5 md:p-6 shadow-xs space-y-5" id="chef-fssai-compliance-section">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-sand/30 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <Award className="w-5 h-5 text-brand-terracotta shrink-0" />
              <h3 className="text-base font-serif font-black text-brand-green">
                FSSAI Home Kitchen Verification
              </h3>
            </div>
            <p className="text-[11px] text-brand-charcoal/60 max-w-xl">
              All Ozooba homecooks must comply with FSSAI hygiene guidelines. Submit your 14-digit license and satisfy the Schedule 4 hygiene checklist to activate your green verification badge.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewingGuidelines(!viewingGuidelines)}
              className="py-1.5 px-3 rounded-xl border border-brand-sand text-brand-green hover:bg-brand-cream/40 text-xs font-bold flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{viewingGuidelines ? 'Hide Guidelines Info' : 'FSSAI Handbook'}</span>
            </button>

            {chefKitchen.fssai_status === 'verified' ? (
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold px-3 py-1.5 rounded-full select-none shadow-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-600 fill-emerald-50 animate-bounce" /> Verified Partner
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold px-3 py-1.5 rounded-full select-none animate-pulse">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" /> Verification Needed
              </span>
            )}
          </div>
        </div>

        {/* FSSAI HANDBOOK / GUIDELINES POP-DOWN DRAWER */}
        {viewingGuidelines && (
          <div className="p-4 md:p-5 bg-brand-cream border border-brand-sand/70 rounded-2xl space-y-4 animate-in slide-in-from-top-2 duration-300">
            <div className="flex items-center gap-2 text-brand-green border-b border-brand-sand/50 pb-2">
              <BookOpen className="w-4 h-4" />
              <h4 className="text-xs font-black uppercase tracking-wider">FSSAI Registration Guidelines for Home Caterers</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-brand-charcoal/80 leading-relaxed text-left">
              <div className="space-y-2.5 text-left">
                <h5 className="font-bold text-brand-green flex items-center gap-1"><span className="text-brand-terracotta">1.</span> Registration vs. State License</h5>
                <p>
                  If your annual home food business turnover is <strong>under ₹12 Lakhs</strong>, you only require a basic <strong>FSSAI Registration (Form A)</strong> on the Govt FoSCoS portal for ₹100/year. If turnover exceeds this, you must apply for a <strong>State License (Form B)</strong>.
                </p>
                <h5 className="font-bold text-brand-green flex items-center gap-1"><span className="text-brand-terracotta">2.</span> How to Apply Offline/Online</h5>
                <ul className="list-disc pl-4 space-y-1 text-left">
                  <li>Visit official website: <a href="https://foscos.fssai.gov.in" target="_blank" rel="noopener noreferrer" className="text-brand-terracotta hover:underline font-bold inline-flex items-center gap-0.5">foscos.fssai.gov.in <ExternalLink className="w-2.5 h-2.5 inline" /></a></li>
                  <li>Register user account and select "Apply for Registration/License".</li>
                  <li>Upload Aadhaar Card, Passport Photo, Proof of Kitchen Address, and basic layout sheet.</li>
                </ul>
              </div>
              <div className="space-y-2.5 text-left">
                <h5 className="font-bold text-brand-green flex items-center gap-1"><span className="text-brand-terracotta">3.</span> Schedule 4 Core Standards</h5>
                <p>
                  Schedule 4 lays down foundational sanitary and hygienic protocols for home caterers. FSSAI inspectors look for food-grade steel utensils, potable running water verification, regular medical certificate clearances for cooks, and strict waste disposal schedules.
                </p>
                <div className="bg-white p-3 border border-brand-sand/50 rounded-xl">
                  <span className="text-[10px] font-bold uppercase text-brand-terracotta block tracking-wide text-left">💡 Pro-Tip for Ozooba Cooks</span>
                  <p className="text-[11px] text-brand-charcoal/70 leading-normal mt-1 text-left">
                    Always include your 14-digit FSSAI number in bold on your eco-box labels, alongside cooking times, as mandated by legal traceability standards.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* COMBINED INTERACTIVE SUBMISSION FORM & COMPLIANCE STEPMANAGER */}
        <form onSubmit={handleFssaiSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
          {/* LICENSE NUMBER VALIDATOR CARD */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 md:p-5 border border-brand-sand rounded-2xl space-y-4 bg-brand-sand/10 text-left">
              <label htmlFor="fssai-license-number-input" className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal/70 text-left">
                14-Digit FSSAI License Number
              </label>
              
              <div className="relative">
                <input
                  id="fssai-license-number-input"
                  type="text"
                  maxLength={14}
                  placeholder="e.g. 12421002000344"
                  value={fssaiFormNumber}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, ''); // Numeric only
                    setFssaiFormNumber(val);
                  }}
                  className="w-full text-base font-mono tracking-[0.2em] font-black p-3.5 bg-white border border-brand-sand rounded-xl focus:ring-2 focus:ring-brand-green/20 focus:outline-none"
                  required
                />
                
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-[10px] font-bold text-brand-charcoal/40">
                  {fssaiFormNumber.length}/14
                </span>
              </div>

              <div className="space-y-1 text-[11px] text-brand-charcoal/60 leading-normal bg-white p-3 rounded-xl border border-brand-sand/40 text-left">
                <p className="font-bold text-brand-green flex items-center gap-1.5"><Info className="w-3.5 h-3.5 shrink-0" /> Understanding direct structure:</p>
                <p>• Digit 1: Licence vs Registration indicator</p>
                <p>• Digits 2-3: State Code indicator</p>
                <p>• Digits 4-5: Year of enrollment indicator</p>
              </div>
            </div>
          </div>

          {/* COMPLIANCE CHECKLIST */}
          <div className="lg:col-span-7 space-y-4 text-left">
            <div>
              <span className="text-[10px] font-black uppercase text-brand-terracotta tracking-wider block">SELF-DECLARATION AGREEMENT</span>
              <h4 className="text-xs font-black uppercase text-brand-green tracking-wide mt-0.5">
                FSSAI Schedule 4 Hygiene Checklist
              </h4>
              <p className="text-[11px] text-brand-charcoal/50 leading-relaxed mt-1">
                Satisfy the mandatory FSSAI food preparation safeguards below to qualify for certified partner badges.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {[
                { key: 'potable_water', label: 'Tested Potable Water Only', desc: 'Sourced from filtered/boiled state, tested safe from contaminants.' },
                { key: 'personal_hygiene', label: 'Personal Attire & Hygiene', desc: 'Hairnets, hand soap scrub, nails trimmed, no active kitchen illnesses.' },
                { key: 'clean_utensils', label: 'Sanitized Utensils & Stations', desc: 'Utensils and worktops deep-cleaned before starting portion prep.' },
                { key: 'pest_control', label: 'No Domestic Pest Exposure', desc: 'Strict rodent/insect barriers around cooking area.' },
                { key: 'separate_storage', label: 'Separate Separation Storage', desc: 'Raw items held separate from finished plates, veg separate from non-veg.' },
                { key: 'food_grade_packaging', label: 'Biodegradable Cellulose Pack', desc: 'Enclosed only in certified non-toxic food-grade delivery boxes.' }
              ].map((item) => {
                const checked = (fssaiChecklist as any)[item.key];
                return (
                  <button
                    type="button"
                    key={item.key}
                    onClick={() => {
                      setFssaiChecklist(prev => ({
                        ...prev,
                        [item.key]: !checked
                      }));
                    }}
                    className={`flex items-start text-left p-3 border rounded-xl transition cursor-pointer select-none relative ${
                      checked 
                        ? 'border-brand-green bg-brand-green/5 ring-1 ring-brand-green' 
                        : 'border-brand-sand hover:border-brand-sand-hover bg-white'
                    }`}
                  >
                    <div className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 mr-3.5 transition ${
                      checked 
                        ? 'bg-brand-green border-brand-green text-brand-cream' 
                        : 'border-brand-sand bg-white text-transparent'
                    }`}>
                      <Check className="w-3 h-3 stroke-[3.5px]" />
                    </div>
                    <div>
                      <h5 className="text-[11px] font-bold text-brand-charcoal">{item.label}</h5>
                      <p className="text-[10px] text-brand-charcoal/50 leading-tight mt-0.5">{item.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {fssaiStatusMsg.text && (
              <div className={`p-3.5 border rounded-xl text-xs font-semibold leading-normal animate-in fade-in duration-200 ${
                fssaiStatusMsg.type === 'error'
                  ? 'bg-brand-terracotta/10 border-brand-terracotta/20 text-brand-terracotta'
                  : 'bg-brand-green-pale border-brand-green/20 text-brand-green'
              }`}>
                {fssaiStatusMsg.text}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-brand-green text-brand-cream hover:bg-brand-green-hover rounded-2xl font-bold text-xs tracking-wide uppercase transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Submit Compliance Verification</span>
            </button>
          </div>
        </form>
      </div>

      {/* 2. SCHEDULER & CREATOR ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT CARD: BATCH SCHEDULER */}
        <div className="bg-white border border-brand-sand rounded-3xl p-5 md:p-6 lg:col-span-7 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-brand-sand/40 pb-3">
            <div>
              <h3 className="text-base font-serif font-bold text-brand-green">
                Publish Upcoming Meal Batch
              </h3>
              <p className="text-[10px] text-brand-charcoal/50">Schedule portion countdowns for neighborhood pre-orders</p>
            </div>
            
            <button
              onClick={() => setShowRecipeForm(!showRecipeForm)}
              className="text-xs font-bold text-brand-green hover:text-brand-green-light flex items-center gap-1 bg-brand-green-pale/50 px-2.5 py-1.5 rounded-lg border border-brand-green/10"
              id="btn-toggle-recipe-form"
            >
              <Plus className="w-4 h-4" /> Add Recipe
            </button>
          </div>

          {/* Quick Recipe Add Form Injection */}
          {showRecipeForm && (
            <form onSubmit={handleAddRecipe} className="bg-brand-cream border border-brand-sand p-4 rounded-2xl space-y-3 shrink-0 animate-in fade-in duration-200">
              <h4 className="text-xs font-black text-brand-green uppercase tracking-wider">Register Base Recipe</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-brand-charcoal/50 uppercase font-black">Dish Title</label>
                  <input 
                    type="text" 
                    value={recipeTitle} 
                    onChange={e => setRecipeTitle(e.target.value)}
                    required
                    placeholder="e.g. Grandma's Masala Sambar Thali"
                    className="w-full text-xs p-2 border border-brand-sand rounded-lg bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-brand-charcoal/50 uppercase font-black">Regional Cuisine</label>
                  <input 
                    type="text" 
                    value={recipeCuisine} 
                    onChange={e => setRecipeCuisine(e.target.value)}
                    required
                    placeholder="e.g. Authentic Chettinad"
                    className="w-full text-xs p-2 border border-brand-sand rounded-lg bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-brand-charcoal/50 uppercase font-black">Description</label>
                <textarea 
                  value={recipeDesc} 
                  onChange={e => setRecipeDesc(e.target.value)}
                  required
                  placeholder="Tell neighbors what's special, organic, handground spices, cookware secrets, etc."
                  rows={2}
                  className="w-full text-xs p-2 border border-brand-sand rounded-lg bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] text-brand-charcoal/50 uppercase font-black">Dietary Category</label>
                  <select 
                    value={recipeDiet} 
                    onChange={e => setRecipeDiet(e.target.value as any)}
                    className="w-full text-xs p-2 border border-brand-sand rounded-lg bg-white focus:outline-none"
                  >
                    <option value="Pure Veg">Pure Veg 🟢</option>
                    <option value="Eggitarian">Eggitarian 🟡</option>
                    <option value="Non-Veg">Non-Veg 🔴</option>
                    <option value="Jain (No Root Veg)">Jain 🟢</option>
                    <option value="Satvik">Satvik 🟢</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-brand-charcoal/50 uppercase font-black">Portion Price (₹)</label>
                  <input 
                    type="number" 
                    value={recipePrice} 
                    onChange={e => setRecipePrice(parseInt(e.target.value) || 150)}
                    required
                    min="50"
                    className="w-full text-xs p-2 border border-brand-sand rounded-lg bg-white focus:outline-none"
                  />
                </div>
                <div className="col-span-2 lg:col-span-1">
                  <label className="block text-[10px] text-brand-charcoal/50 uppercase font-black">Photo URL</label>
                  <input 
                    type="text" 
                    value={recipeImage} 
                    onChange={e => setRecipeImage(e.target.value)}
                    className="w-full text-xs p-2 border border-brand-sand rounded-lg bg-white focus:outline-none text-brand-charcoal/50 font-mono"
                  />
                </div>
              </div>

              {/* Nutritional Data Input Block */}
              <div className="border-t border-brand-sand/30 pt-3 space-y-2">
                <span className="block text-[9.5px] font-black tracking-wider text-brand-green uppercase font-sans">
                  🌱 Nutritional Transparency data (optional)
                </span>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[9px] text-brand-charcoal/50 uppercase font-black">Energy (kcal)</label>
                    <input 
                      type="number" 
                      value={recipeCalories} 
                      onChange={e => setRecipeCalories(e.target.value === '' ? '' : parseInt(e.target.value) || 0)}
                      placeholder="e.g. 420"
                      min="0"
                      className="w-full text-xs p-2 border border-brand-sand rounded-lg bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-brand-charcoal/50 uppercase font-black">Protein (g)</label>
                    <input 
                      type="number" 
                      value={recipeProtein} 
                      onChange={e => setRecipeProtein(e.target.value === '' ? '' : parseInt(e.target.value) || 0)}
                      placeholder="e.g. 12"
                      min="0"
                      className="w-full text-xs p-2 border border-brand-sand rounded-lg bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-brand-charcoal/50 uppercase font-black">Dietary Fiber (g)</label>
                    <input 
                      type="number" 
                      value={recipeFiber} 
                      onChange={e => setRecipeFiber(e.target.value === '' ? '' : parseInt(e.target.value) || 0)}
                      placeholder="e.g. 6"
                      min="0"
                      className="w-full text-xs p-2 border border-brand-sand rounded-lg bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowRecipeForm(false)}
                  className="text-xs px-3 py-1.5 border border-brand-sand rounded-lg"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="text-xs px-4 py-1.5 bg-brand-green text-brand-cream font-bold rounded-lg"
                >
                  Save Recipe
                </button>
              </div>
            </form>
          )}

          {/* Main Batches Scheduler form */}
          <form onSubmit={handleScheduleBatch} className="space-y-4">
            
            {/* Select Recipe dropdown */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-brand-charcoal/60 mb-1">
                Select Cook Recipe
              </label>
              {chefRecipes.length === 0 ? (
                <div className="bg-brand-sand/20 border border-dashed border-brand-sand p-3.5 rounded-xl text-center">
                  <p className="text-xs text-brand-charcoal/50 font-medium">No recipes registered. Create one using the 'Add Recipe' button above!</p>
                </div>
              ) : (
                <select
                  value={schedulerMealId}
                  onChange={(e) => setSchedulerMealId(e.target.value)}
                  className="w-full p-3 border border-brand-sand rounded-xl bg-white focus:outline-none text-sm font-medium text-brand-charcoal"
                  id="scheduler-meal-select"
                  required
                >
                  <option value="">-- Choose Menu Template --</option>
                  {chefRecipes.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.title} (₹{r.price_in_inr}) - {r.dietary_tag}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Inputs grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-brand-charcoal/60 mb-1">
                  Delivery Date
                </label>
                <div className="relative">
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-charcoal/40" />
                  <input
                    type="date"
                    value={schedulerDate}
                    onChange={(e) => setSchedulerDate(e.target.value)}
                    className="w-full p-2.5 border border-brand-sand rounded-xl text-xs bg-white focus:outline-none font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-brand-charcoal/60 mb-1">
                  Slot / Meal Time
                </label>
                <select
                  value={schedulerTime}
                  onChange={(e) => setSchedulerTime(e.target.value as any)}
                  className="w-full p-2.5 border border-brand-sand rounded-xl text-xs bg-white focus:outline-none font-medium"
                >
                  <option value="Lunch">Sunday Lunch (12:30 PM)</option>
                  <option value="Dinner">Sunday Dinner (07:30 PM)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-brand-charcoal/60 mb-1">
                  Portion Servings Limit
                </label>
                <input
                  type="number"
                  min="3"
                  max="50"
                  value={schedulerMaxServings}
                  onChange={(e) => setSchedulerMaxServings(parseInt(e.target.value) || 12)}
                  className="w-full p-2.5 border border-brand-sand rounded-xl text-xs bg-white focus:outline-none font-bold"
                  required
                />
              </div>
            </div>

            {schedulerStatusMsg && (
              <div className="p-3 bg-brand-green-pale border border-brand-green/20 rounded-xl text-xs text-brand-green font-semibold">
                {schedulerStatusMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={chefRecipes.length === 0}
              className="w-full py-3 rounded-2xl bg-brand-green text-brand-cream hover:bg-brand-green/95 font-bold text-xs tracking-wide uppercase transition disabled:opacity-40 disabled:cursor-not-allowed"
              id="btn-publish-batch-submit"
            >
              Publish Scheduled Cooking Portion Window
            </button>
          </form>
        </div>

        {/* RIGHT CARD: PORTIONS COUNTDOWN LIST */}
        <div className="bg-brand-sand/35 border border-brand-sand rounded-3xl p-5 lg:col-span-5 space-y-4">
          <div>
            <h3 className="text-base font-serif font-bold text-brand-green">
              Active Pre-order Batches
            </h3>
            <p className="text-[10px] text-brand-charcoal/50">Portions currently listed on customer discovery search</p>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {chefBatches.length === 0 ? (
              <div className="bg-white border rounded-2xl p-8 text-center text-xs text-brand-charcoal/40 font-medium">
                No portion windows scheduled yet. Fill out the scheduler form to post slots!
              </div>
            ) : (
              chefBatches.map(b => {
                const recipe = chefRecipes.find(r => r.id === b.meal_id);
                if (!recipe) return null;
                const remaining = b.max_servings - b.servings_booked;
                
                return (
                  <div key={b.id} className="p-3 bg-white border border-brand-sand/50 rounded-2xl flex items-center justify-between gap-3 shadow-xs">
                    <img src={recipe.image_url} alt={recipe.title} className="w-10 h-10 rounded-xl object-cover shrink-0" referrerPolicy="no-referrer" />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h4 className="text-xs font-bold text-brand-charcoal truncate max-w-[120px]">{recipe.title}</h4>
                        <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded-md scale-90 ${
                          recipe.dietary_tag === 'Pure Veg' || recipe.dietary_tag === 'Jain (No Root Veg)' || recipe.dietary_tag === 'Satvik'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                            : recipe.dietary_tag === 'Non-Veg' 
                              ? 'bg-rose-50 text-rose-800 border border-rose-200' 
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}>
                          {recipe.dietary_tag}
                        </span>
                      </div>
                      <p className="text-[9px] text-brand-charcoal/50 font-medium mt-0.5">
                        📆 {b.delivery_date} | {b.meal_time}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-block text-[10px] font-bold bg-brand-terracotta/10 text-brand-terracotta px-2 py-0.5 rounded leading-none">
                        {remaining} of {b.max_servings} left
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* CHEF FEAST BUNDLES CREATOR & VIEWER */}
      <div className="bg-white border border-brand-sand rounded-3xl p-5 md:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-sand/45 pb-3">
          <div>
            <h3 className="text-base font-serif font-black text-brand-green flex items-center gap-1.5">
              🍱 Curated Feast Combos (Multi-Dish Bundles)
            </h3>
            <p className="text-[10px] text-brand-charcoal/50">
              Bundle multiple recipes together at a discounted price for quick one-click neighborhood bookings (inspired by Wonder).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowFeastForm(!showFeastForm)}
            className="text-xs font-black bg-brand-green text-brand-cream hover:bg-brand-green-light px-3.5 py-2 rounded-xl transition-all shadow-xs cursor-pointer"
          >
            {showFeastForm ? 'Hide Creator' : '+ Setup Feast Combo'}
          </button>
        </div>

        {feastStatusMsg && (
          <div className="p-3.5 rounded-xl border bg-brand-green/15 border-brand-green text-brand-green text-xs font-bold font-sans animate-bounce">
            {feastStatusMsg}
          </div>
        )}

        {showFeastForm && (
          <form onSubmit={handleCreateFeastBundle} className="bg-brand-cream/60 p-4 border border-brand-sand rounded-2xl space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-brand-charcoal/60 mb-1">
                    Feast Combo Title
                  </label>
                  <input
                    type="text"
                    required
                    value={feastTitle}
                    onChange={(e) => setFeastTitle(e.target.value)}
                    placeholder="e.g., Sunday Traditional Veg Thali & Payasam Combo"
                    className="w-full bg-white border border-brand-sand rounded-xl p-2.5 focus:border-brand-green focus:ring-0.5 focus:ring-brand-green text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-brand-charcoal/60 mb-1">
                    Description & Course Information
                  </label>
                  <textarea
                    required
                    value={feastDesc}
                    onChange={(e) => setFeastDesc(e.target.value)}
                    placeholder="Describe the banquet courses, service pairings, and delivery suggestions..."
                    rows={3}
                    className="w-full bg-white border border-brand-sand rounded-xl p-2.5 focus:border-brand-green focus:ring-0.5 focus:ring-brand-green text-xs leading-relaxed"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-brand-charcoal/60 mb-1">
                    Select Portions to Bundle (Must choose at least one)
                  </label>
                  {chefRecipes.length === 0 ? (
                    <p className="text-brand-charcoal/40 italic">Add recipes in the menu below before bundling!</p>
                  ) : (
                    <div className="space-y-1.5 max-h-[120px] overflow-y-auto border border-brand-sand p-2 bg-white rounded-xl">
                      {chefRecipes.map(recipe => {
                        const isChecked = selectedFeastMeals.includes(recipe.id);
                        return (
                          <label key={recipe.id} className="flex items-center gap-2 py-1 hover:bg-neutral-50 px-1 rounded cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                if (isChecked) {
                                  setSelectedFeastMeals(selectedFeastMeals.filter(id => id !== recipe.id));
                                } else {
                                  setSelectedFeastMeals([...selectedFeastMeals, recipe.id]);
                                }
                              }}
                              className="text-brand-green focus:ring-0 rounded"
                            />
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="text-[10px] font-bold text-brand-charcoal truncate">{recipe.title}</span>
                              <span className="text-[10px] text-brand-green font-mono shrink-0 font-black">₹{recipe.price_in_inr}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-brand-charcoal/60 mb-1">
                      Discount Percentage
                    </label>
                    <select
                      value={feastDiscount}
                      onChange={(e) => setFeastDiscount(Number(e.target.value))}
                      className="w-full bg-white border border-brand-sand rounded-xl p-2.5 focus:ring-0.5 focus:ring-brand-green focus:border-brand-green text-xs font-bold"
                    >
                      <option value={5}>5% Off</option>
                      <option value={10}>10% Off</option>
                      <option value={15}>15% Off</option>
                      <option value={20}>20% Off</option>
                      <option value={25}>25% Off</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-brand-charcoal/60 mb-1">
                      Bundle Image Theme
                    </label>
                    <select
                      value={feastImage}
                      onChange={(e) => setFeastImage(e.target.value)}
                      className="w-full bg-white border border-brand-sand rounded-xl p-2.5 focus:ring-0.5 focus:ring-brand-green focus:border-brand-green text-xs font-medium"
                    >
                      <option value="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600">Healthy Garden</option>
                      <option value="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600">Gourmet Spiced</option>
                      <option value="https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600">Fresh Salad Bowl</option>
                      <option value="https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=600">Bountiful Lunch</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-brand-sand flex items-center justify-between">
              <div>
                <span className="text-[10px] text-brand-charcoal/40 block font-bold">COMMUNITY VALUE ENHANCEMENT</span>
                <span className="text-[11.5px] font-medium text-brand-charcoal/80 font-sans">
                  Ingredient Portions Subtotal: <strong className="font-bold">₹{selectedFeastMeals.reduce((sum, id) => {
                    const m = meals.find(meal => meal.id === id);
                    return sum + (m ? m.price_in_inr : 0);
                  }, 0)}</strong>{' '}
                  → Combo Special Rate:{' '}
                  <span className="font-bold text-brand-green">
                    ₹{Math.round(
                      selectedFeastMeals.reduce((sum, id) => {
                        const m = meals.find(meal => meal.id === id);
                        return sum + (m ? m.price_in_inr : 0);
                      }, 0) * (1 - feastDiscount / 100)
                    )}
                  </span>
                </span>
              </div>

              <button
                type="submit"
                className="bg-brand-green text-brand-cream hover:bg-brand-green-light px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-xs transform active:scale-95 transition-all cursor-pointer"
              >
                Publish Feast Combo Live
              </button>
            </div>
          </form>
        )}

        {/* Existing Feast Bundles list of this Chef */}
        <div>
          <p className="text-[10px] font-black uppercase tracking-wider text-brand-charcoal/60 mb-2">
            Active Published Combos
          </p>
          {feastBundles.filter((b) => b.kitchen_id === chefKitchen.id).length === 0 ? (
            <p className="text-[11px] text-brand-charcoal/40 italic pl-1">
              No custom portion bundles currently configured. Set one up to sell combos like traditional multi-dish banquets!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {feastBundles
                .filter((b) => b.kitchen_id === chefKitchen.id)
                .map((b) => (
                  <div key={b.id} className="p-3 border border-brand-sand/70 rounded-2xl flex gap-3 bg-brand-cream/20">
                    <img
                      src={b.image_url}
                      alt={b.title}
                      className="w-14 h-14 object-cover rounded-xl shrink-0 border border-brand-sand/50"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-black text-brand-charcoal truncate">{b.title}</h4>
                      <p className="text-[10px] text-brand-charcoal/60 line-clamp-2 mt-0.5 leading-relaxed">
                        {b.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span className="text-[9px] font-bold text-red-600 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded animate-pulse">
                          {b.discount_percentage}% Combo Discount
                        </span>
                        <span className="text-[10px] font-black text-brand-green font-sans">₹{b.price_in_inr} Combo Rate</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* 2.5 REGISTERED MENU CATALOG & KITCHEN OFFERINGS */}
      <div className="bg-white border border-brand-sand rounded-3xl p-5 md:p-6 shadow-xs space-y-4" id="chef-registered-menu-catalog">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-brand-sand/45 pb-3">
          <div>
            <h3 className="text-base font-serif font-black text-brand-green">
              Your Kitchen Offerings &amp; Recipe Menu
            </h3>
            <p className="text-[10px] text-brand-charcoal/50">These signature recipes can be scheduled for active portion slots anytime.</p>
          </div>
          <span className="text-[10.5px] font-black uppercase text-brand-green bg-brand-green-pale border border-brand-green/10 px-2.5 py-1 rounded-full">
            {chefRecipes.length} Registered {chefRecipes.length === 1 ? 'Dish' : 'Dishes'}
          </span>
        </div>

        {chefRecipes.length === 0 ? (
          <div className="bg-brand-cream/40 border border-dashed border-brand-sand rounded-2xl p-8 text-center text-xs text-brand-charcoal/40 font-semibold">
            No signature kitchen offerings registered yet. Click 'Add Recipe' above to post your first offering!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {chefRecipes.map(recipe => (
              <div 
                key={recipe.id} 
                className="p-4 border border-brand-sand/55 rounded-2xl bg-white hover:border-brand-green/20 hover:shadow-xs transition duration-200 flex flex-col justify-between gap-3 text-left"
                id={`chef-recipe-offering-${recipe.id}`}
              >
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <img src={recipe.image_url || 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600'} alt={recipe.title} className="w-12 h-12 rounded-xl object-cover shrink-0 border border-brand-sand/40" referrerPolicy="no-referrer" />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 leading-none">
                        <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full select-none ${
                          recipe.dietary_tag === 'Pure Veg' || recipe.dietary_tag === 'Jain (No Root Veg)' || recipe.dietary_tag === 'Satvik'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-150' 
                            : recipe.dietary_tag === 'Non-Veg' 
                              ? 'bg-rose-50 text-rose-800 border border-rose-150' 
                              : 'bg-amber-50 text-amber-800 border border-amber-150'
                        }`}>
                          {recipe.dietary_tag === 'Pure Veg' || recipe.dietary_tag === 'Jain (No Root Veg)' || recipe.dietary_tag === 'Satvik' ? '🟢' : recipe.dietary_tag === 'Non-Veg' ? '🔴' : '🟡'} {recipe.dietary_tag}
                        </span>
                        <span className="text-[9.5px] font-black text-brand-terracotta bg-brand-terracotta/5 border border-brand-terracotta/10 px-1.5 py-0.5 rounded-md leading-none">
                          ₹{recipe.price_in_inr}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-brand-charcoal truncate mt-1">{recipe.title}</h4>
                      <p className="text-[9px] text-brand-charcoal/50 font-bold uppercase tracking-wider leading-none">{recipe.cuisine_type}</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-brand-charcoal/65 leading-relaxed line-clamp-2">
                    {recipe.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-brand-sand/30 mt-1">
                  <span className="text-[9px] font-mono text-brand-charcoal/40">ID: {recipe.id.slice(0, 8)}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSchedulerMealId(recipe.id);
                      const selectElem = document.getElementById('scheduler-meal-select');
                      if (selectElem) {
                        selectElem.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        selectElem.focus();
                      }
                    }}
                    className="text-[10px] font-black uppercase tracking-wider text-brand-green hover:text-brand-green-hover flex items-center gap-0.5 cursor-pointer"
                  >
                    Set Slot Portions →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. STAGE-BASED LIVE ORDERS PANEL */}
      <div className="bg-white border border-brand-sand rounded-3xl p-5 md:p-6 space-y-4 shadow-xs">
        <div>
          <h3 className="text-lg font-serif font-bold text-brand-green">
            Culinary Logistics &amp; Order Pipeline
          </h3>
          <p className="text-xs text-brand-charcoal/50">Verify transaction logs and advance neighbor portions through real-time cooking phases</p>
        </div>

        {liveOrders.length === 0 ? (
          <div className="border border-dashed border-brand-sand rounded-3xl p-10 text-center text-xs text-brand-charcoal/40">
            <ShoppingBag className="w-8 h-8 mx-auto text-brand-sand mb-1" />
            <p className="font-bold">No active community orders</p>
            <p className="text-[10px] mt-0.5">When buyers book portions from your scheduled slots, order logs display here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {liveOrders.map((o) => {
              // lookup batch & recipe
              const batch = chefBatches.find(b => b.id === o.batch_id);
              const recipe = batch ? chefRecipes.find(r => r.id === batch.meal_id) : undefined;
              
              const isDispatched = o.order_status === 'Dispatched';

              return (
                <div 
                  key={o.id}
                  className="bg-brand-cream/40 border border-brand-sand/65 rounded-2xl p-4 space-y-3.5"
                  id={`order-pipeline-item-${o.id}`}
                >
                  {/* Top Header Row / Active info & trigger */}
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono font-bold text-brand-charcoal">
                          ID: {o.id}
                        </span>
                        <span className="text-[10px] text-brand-charcoal/40">|</span>
                        <span className="text-[10px] text-brand-charcoal/60 font-semibold font-mono">
                          Time: {new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className={`text-[10px] py-0.5 px-2.5 rounded-full border font-bold ${getStatusBadgeStyle(o.order_status)}`}>
                          {o.order_status}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        {recipe && (
                          <img 
                            src={recipe.image_url} 
                            alt="Dish" 
                            className="w-10 h-10 rounded-xl object-cover border border-brand-sand/50"
                            referrerPolicy="no-referrer"
                          />
                        )}
                        <div>
                          <h4 className="text-xs font-bold text-brand-charcoal leading-snug">
                            {recipe?.title || 'Delicious Authentic Cook'}
                          </h4>
                          <p className="text-[10px] text-brand-charcoal/60">
                            Quantity: <span className="font-bold text-brand-green">{o.quantity} Portions booked</span> | Total Bill: <span className="font-bold">₹{o.total_price}</span>
                          </p>
                          {o.delivery_slot && (
                            <div className="inline-flex items-center gap-1 bg-brand-green-pale text-brand-green font-sans font-black text-[9px] px-1.5 py-0.5 rounded mt-1 shadow-3xs" id={`chef-order-slot-${o.id}`}>
                              <Clock className="w-2.5 h-2.5" /> Scheduled Handover: {o.delivery_slot}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Stage-based interaction advancing tool */}
                    <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
                      {o.order_status !== 'Dispatched' && o.order_status !== 'delivered' ? (
                        <button
                          onClick={() => advanceOrderStatus(o.id, o.order_status)}
                          className="bg-brand-green text-brand-cream hover:bg-brand-green-light px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm transition cursor-pointer"
                          id={`btn-advance-order-${o.id}`}
                        >
                          Advance to: {
                            o.order_status === 'pending' ? '🍳 Accept Pre-order' :
                            o.order_status === 'preparing' ? '🛵 Dispatch Portions' :
                            o.order_status === 'driver_en_route' ? '✅ Mark Delivered' :
                            o.order_status === 'Confirmed' ? '🍳 Preparing' :
                            o.order_status === 'Preparing' ? '📦 Ready for Pickup' :
                            o.order_status === 'Ready for Pickup' ? '🛵 Dispatch Meal' : 'Completed'
                          } 
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <div className="flex items-center gap-1 text-emerald-800 text-xs font-bold bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2">
                          <Check className="w-4 h-4" /> {o.order_status === 'delivered' ? 'Handover Completed 🎉' : 'Portions Dispatched'}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Prepared Photo Camera & Gallery Integration workspace */}
                  <div className="border-t border-brand-sand/50 pt-3 space-y-3" id={`chef-camera-module-${o.id}`}>
                    {o.prepared_photo_url && (
                      <div className="flex items-center gap-3 bg-brand-green/5 border border-brand-green/20 p-2.5 rounded-xl animate-in fade-in duration-200">
                        <img 
                          src={o.prepared_photo_url} 
                          alt="Fresh Portion prep proof" 
                          className="w-12 h-12 rounded-lg object-cover border border-brand-sand bg-white shadow-3xs"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1">
                          <span className="block text-[10px] font-black text-brand-green uppercase tracking-wide">
                            📸 Fresh Portion Photo Attached
                          </span>
                          <span className="block text-[9.5px] text-brand-charcoal/50 leading-relaxed font-sans">
                            Shared on neighbor's active order tracking dashboard for strict hygiene hygiene reassurance.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            updatePreparedPhoto(o.id, '');
                            setActiveCameraOrderId(o.id);
                          }}
                          className="text-[10px] font-bold text-brand-charcoal hover:text-brand-green bg-brand-sand hover:bg-brand-sand/80 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                        >
                          Retake Photo
                        </button>
                      </div>
                    )}

                    {/* Open camera stream editor or show a CTA to snap food */}
                    {activeCameraOrderId === o.id ? (
                      <ActiveOrderCamera
                        orderId={o.id}
                        onPhotoCaptured={(photoUrl) => {
                          updatePreparedPhoto(o.id, photoUrl);
                          setActiveCameraOrderId(null);
                        }}
                        onClose={() => setActiveCameraOrderId(null)}
                      />
                    ) : (
                      !o.prepared_photo_url && (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-brand-cream/15 p-2.5 rounded-xl border border-dashed border-brand-sand">
                          <div className="text-[10.5px] text-brand-charcoal/60 font-sans">
                            <span>Ready to pack? Capture a live plate photo so the neighbor sees their fresh portion!</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveCameraOrderId(o.id)}
                            className="bg-brand-sand hover:bg-brand-sand-hover border border-brand-sand px-3 py-1.5 rounded-xl text-[10.5px] font-bold flex items-center gap-1.5 text-brand-charcoal transition cursor-pointer shrink-0"
                            id={`btn-open-camera-${o.id}`}
                          >
                            <Camera className="w-3.5 h-3.5" />
                            <span>Capture Kitchen Snap</span>
                          </button>
                        </div>
                      )
                    )}
                  </div>

                  {/* Chef Hygiene and Packing Controls (Wonder Inspired) */}
                  <div className="border-t border-brand-sand/50 pt-3.5 space-y-3.5 text-xs text-left" id={`chef-hygiene-controller-${o.id}`}>
                    <p className="font-serif font-black text-brand-green flex items-center gap-1">
                      🛡️ Live Chef Hygiene Audit checklist
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      {[
                        'Counter Sanitized 🧼',
                        'Hairnet & Mask On 😷',
                        'Filtered Water Rinse 🥦',
                        'Eco-cellulose Pack Sealed 📦'
                      ].map(task => {
                        const isChecked = (o.hygiene_checked_tasks || []).includes(task);
                        return (
                          <label key={task} className="flex items-center gap-2 cursor-pointer py-1 bg-white border border-brand-sand/30 rounded-lg px-2 shadow-3xs">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                const currentTasks = o.hygiene_checked_tasks || [];
                                const newTasks = isChecked
                                  ? currentTasks.filter(t => t !== task)
                                  : [...currentTasks, task];
                                updateOrderHygieneTracker(o.id, newTasks, o.cooked_temperature_f || 165, o.packed_at_time);
                              }}
                              className="text-brand-green focus:ring-0 rounded"
                            />
                            <span className={isChecked ? 'line-through text-brand-charcoal/40 font-medium' : 'font-extrabold text-brand-charcoal/80'}>
                              {task}
                            </span>
                          </label>
                        );
                      })}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 items-center pt-2.5 border-t border-brand-sand/40">
                      <div className="flex-1 w-full bg-brand-cream/60 p-2 border border-brand-sand/65 rounded-xl">
                        <label className="block text-[9px] font-black uppercase tracking-wider text-brand-charcoal/50 mb-1">
                          Cooking Portions Temperature: <span className="text-brand-green font-bold">{o.cooked_temperature_f || 165}°F</span>
                        </label>
                        <input
                          type="range"
                          min={140}
                          max={195}
                          value={o.cooked_temperature_f || 165}
                          onChange={(e) => {
                            updateOrderHygieneTracker(o.id, o.hygiene_checked_tasks || [], Number(e.target.value), o.packed_at_time);
                          }}
                          className="w-full accent-brand-green h-1 bg-brand-sand rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between text-[8px] text-brand-charcoal/40 mt-0.5">
                          <span>140°F (Warm)</span>
                          <span>165°F (USDA Safe Zone)</span>
                          <span>195°F (Simmering)</span>
                        </div>
                      </div>

                      <div className="shrink-0 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => {
                            updateOrderHygieneTracker(o.id, o.hygiene_checked_tasks || [], o.cooked_temperature_f || 165, new Date().toISOString());
                          }}
                          className="w-full bg-brand-green hover:bg-brand-green-light text-brand-cream font-bold px-4 py-2.5 rounded-xl text-[10.5px] uppercase tracking-wider shadow-xs hover:scale-[1.02] active:scale-95 transition cursor-pointer"
                        >
                          ⏱️ Stamp Food Packed Time
                        </button>
                        {o.packed_at_time && (
                          <p className="text-[9.5px] text-brand-green font-black text-center mt-1">
                            Stamped {new Date(o.packed_at_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}!
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. DISH DISCUSSION & NEIGHBORHOOD INQUIRIES BOARD */}
      <div className="bg-white border border-brand-sand rounded-3xl p-5 md:p-6 space-y-4 shadow-xs" id="chef-recipe-discussion-board">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-brand-terracotta bg-brand-terracotta/5 border border-brand-terracotta/10 px-2 py-0.5 rounded-md">
            💬 COMMUNITY INTERACTION
          </span>
          <h3 className="text-lg font-serif font-bold text-brand-green mt-1">
            Kitchen Q&amp;A &amp; Taste Inquiries Board
          </h3>
          <p className="text-xs text-brand-charcoal/50">Address buyer questions or respond to cooking feedback about your registered family recipes.</p>
        </div>

        {chefRecipes.length === 0 ? (
          <div className="border border-dashed border-brand-sand rounded-3xl p-10 text-center text-xs text-brand-charcoal/40">
            Register your first signature recipe to enable Q&amp;A discussions.
          </div>
        ) : (
          (() => {
            // Get all comments on chef recipes
            const chefRecipeIdsArr = chefRecipes.map(r => r.id);
            const activeDiscussions = discussions.filter(c => chefRecipeIdsArr.includes(c.meal_id));

            return (
              <div className="space-y-4">
                {activeDiscussions.length === 0 ? (
                  <div className="bg-brand-cream/40 border border-brand-sand rounded-2xl p-6 text-center text-xs text-brand-charcoal/40 font-semibold">
                    No community queries or recipe comments yet. Your buyer feed discussions will stream in here in real-time!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* List of active threads */}
                    <div className="lg:col-span-5 border border-brand-sand/60 rounded-2xl p-4 bg-brand-cream/30 space-y-2 max-h-[300px] overflow-y-auto">
                      <span className="text-[10px] font-black text-brand-charcoal/50 uppercase tracking-widest block mb-2 font-sans">ACTIVE CHAT THREADS</span>
                      {chefRecipes.map(recipe => {
                        const recipeComments = activeDiscussions.filter(c => c.meal_id === recipe.id);
                        const lastComment = recipeComments[recipeComments.length - 1];

                        return (
                          <div 
                            key={recipe.id}
                            className={`p-3 rounded-xl border transition text-left cursor-pointer ${
                              recipeComments.length > 0 
                                ? 'bg-white border-brand-green/20 hover:border-brand-green/45' 
                                : 'bg-white/50 border-brand-sand/40 opacity-70'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11px] font-extrabold text-brand-green truncate">{recipe.title}</span>
                              <span className="bg-brand-green-pale text-brand-green text-[9px] font-black px-1.5 py-0.5 rounded-full shrink-0">
                                {recipeComments.length}
                              </span>
                            </div>
                            {lastComment ? (
                              <p className="text-[10px] text-brand-charcoal/60 truncate mt-1">
                                <strong>{lastComment.author_name}:</strong> {lastComment.text}
                              </p>
                            ) : (
                              <p className="text-[10px] text-brand-charcoal/30 italic mt-1 font-sans">No questions yet</p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Quick Reply & Stream area */}
                    <div className="lg:col-span-7 border border-brand-sand/55 rounded-2xl p-4 bg-white flex flex-col justify-between space-y-4">
                      <span className="text-[10px] font-black text-brand-charcoal/50 uppercase tracking-widest block text-left font-sans">RECENT INQUIRIES STREAM</span>
                      
                      <div className="space-y-3 max-h-[200px] overflow-y-auto pr-1">
                        {[...activeDiscussions].sort((a,b) => b.created_at.localeCompare(a.created_at)).slice(0, 10).map(comment => {
                          const recipeObj = chefRecipes.find(r => r.id === comment.meal_id);
                          const isChefReply = comment.author_role === 'chef';

                          return (
                            <div 
                              key={comment.id} 
                              className={`p-2.5 rounded-xl border text-[11px] leading-relaxed text-left ${
                                isChefReply 
                                  ? 'bg-brand-green/5 border-brand-green/10 ml-8' 
                                  : 'bg-brand-sand/20 border-brand-sand/30 mr-8'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="font-extrabold text-brand-charcoal flex items-center gap-1.5">
                                  {comment.author_name} 
                                  {isChefReply && <span className="text-[8px] bg-brand-green text-brand-cream px-1 py-0.2 rounded font-black uppercase">YOU</span>}
                                  {!isChefReply && recipeObj && (
                                    <span className="text-[9px] text-brand-charcoal/40 font-bold">on "{recipeObj.title}"</span>
                                  )}
                                </span>
                                <span className="text-[9px] text-brand-charcoal/30 font-sans">
                                  {new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-brand-charcoal/80 font-medium">{comment.text}</p>
                              
                              {/* Simple Reply Button inline */}
                              {!isChefReply && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const replyTextName = prompt(`Write a reply back as Chef ${currentUser.full_name}:`);
                                    if (replyTextName?.trim()) {
                                      addDiscussionComment(
                                        comment.meal_id,
                                        replyTextName,
                                        'chef',
                                        currentUser.full_name,
                                        currentUser.avatar_url
                                      );

                                      // Notify buyer
                                      addNotification({
                                        type: 'general',
                                        title: 'Chef Replied to your Query! 💬',
                                        message: `Chef ${currentUser.full_name} (${chefKitchen.kitchen_name}) replied to a question on their recipe. Check it out!`,
                                        target_view: 'buyer'
                                      });
                                    }
                                  }}
                                  className="text-[9px] font-black uppercase text-brand-terracotta hover:underline mt-1.5 block cursor-pointer font-sans"
                                >
                                  ✍️ Direct Reply as Chef
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div className="bg-brand-sand/20 border border-brand-sand/30 p-2 rounded-xl text-[10px] text-brand-charcoal/60 font-semibold flex items-center gap-1 font-sans">
                        👉 <span>Click <strong>"Direct Reply as Chef"</strong> on any buyer message above to type an immediate home chef response!</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()
        )}
      </div>

        </>
      ) : (
        /* ==================== COMPLETED ORDERS LEDGER & ANALYTICS VIEW ==================== */
        <div className="space-y-6" id="chef-completed-orders-ledger">
          
          {/* A. HIGH-POLISHED LEDGER ANALYTICS BAR */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-3 duration-300">
            {/* Net Earnings */}
            <div className="bg-brand-green text-brand-cream border border-brand-green rounded-3xl p-5 flex flex-col justify-between shadow-xs relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition duration-300 pointer-events-none">
                <TrendingUp className="w-16 h-16 text-brand-cream" />
              </div>
              <div className="space-y-1 z-10">
                <span className="text-[9.5px] font-black uppercase tracking-widest text-[#BEE3DB]/80 block font-sans">
                  Total Released Net Revenue
                </span>
                <p className="text-3xl font-mono font-black tracking-tight leading-none text-brand-cream py-1">
                  ₹{totalCompletedRevenue.toLocaleString()}
                </p>
              </div>
              <p className="text-[10px] text-[#BEE3DB]/60 mt-4 flex items-center gap-1 font-sans">
                <span className="text-emerald-300">▲ 100%</span> <span>direct-to-chef payouts</span>
              </p>
            </div>

            {/* Total Portions Handed Over */}
            <div className="bg-white border border-brand-sand/75 rounded-3xl p-5 flex flex-col justify-between shadow-xs">
              <div className="space-y-1">
                <span className="text-[9.5px] font-black uppercase tracking-widest text-brand-charcoal/40 block font-sans">
                  Portions Cooked &amp; Delivered
                </span>
                <h4 className="text-3xl font-serif font-black text-brand-green leading-none py-1">
                  {rawCompletedOrders.reduce((sum, o) => sum + o.quantity, 0)} <span className="font-sans text-xs font-semibold text-brand-charcoal/50">portions</span>
                </h4>
              </div>
              <p className="text-[10px] text-brand-charcoal/50 mt-4 font-sans">
                Across <span className="font-bold text-brand-green">{totalCompletedCount} fully closed pre-orders</span>
              </p>
            </div>

            {/* Happy Community members */}
            <div className="bg-white border border-brand-sand/75 rounded-3xl p-5 flex flex-col justify-between shadow-xs">
              <div className="space-y-1">
                <span className="text-[9.5px] font-black uppercase tracking-widest text-brand-charcoal/40 block font-sans">
                  Community Neighbors Served
                </span>
                <h4 className="text-3xl font-serif font-black text-brand-green leading-none py-1">
                  {uniqueBuyersCount} <span className="font-sans text-xs font-semibold text-brand-charcoal/50">unique houses</span>
                </h4>
              </div>
              <p className="text-[10px] text-brand-charcoal/50 mt-4 font-sans">
                Fostered inside your geofence radius
              </p>
            </div>

            {/* Top Recipe */}
            <div className="bg-[#FAF9F6] border border-brand-sand/75 rounded-3xl p-5 flex flex-col justify-between shadow-xs">
              <div className="space-y-1">
                <span className="text-[9.5px] font-black uppercase tracking-widest text-brand-terracotta block font-bold font-sans">
                  Top performing home dish
                </span>
                <h4 className="text-sm font-bold text-brand-charcoal leading-snug mt-1 truncate">
                  {topDishTitle}
                </h4>
              </div>
              <p className="text-[10px] text-brand-charcoal/50 mt-2 font-sans flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-brand-ochre shrink-0" />
                <span>Accumulated {topDishCount} portion orders total</span>
              </p>
            </div>
          </div>

          {/* B. TABULAR CONTROLS: SEARCH & FILTERS CONTROLS */}
          <div className="bg-[#FAF9F6] border border-brand-sand/60 rounded-3xl p-4 md:p-5 flex flex-col lg:flex-row gap-4 justify-between items-center shadow-3xs" id="ledger-search-filters">
            {/* Search Input */}
            <div className="relative w-full lg:max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-charcoal/40 w-4 h-4" />
              <input
                type="text"
                value={completedQuery}
                onChange={(e) => {
                  setCompletedQuery(e.target.value);
                  setCompletedPage(1); // reset to page 1 on query
                }}
                placeholder="Search completed logs by Customer Name, Order ID, or dish..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-brand-sand/80 bg-white text-xs text-brand-charcoal focus:outline-none focus:ring-2 focus:ring-brand-green/30 placeholder:text-brand-charcoal/30 font-medium"
                id="ledger-search-input"
              />
              {completedQuery && (
                <button 
                  onClick={() => { setCompletedQuery(''); setCompletedPage(1); }}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-brand-charcoal/40 hover:text-brand-charcoal cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Dropdown Filters */}
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
              {/* Recipe filter */}
              <div className="flex items-center gap-1.5 shrink-0 bg-white border border-brand-sand/75 px-3 py-1.5 rounded-2xl" id="ledger-recipe-filter-box">
                <Filter className="w-3.5 h-3.5 text-brand-green shrink-0" />
                <select
                  value={completedFilterMeal}
                  onChange={(e) => {
                    setCompletedFilterMeal(e.target.value);
                    setCompletedPage(1);
                  }}
                  className="text-xs font-semibold text-brand-charcoal/80 bg-transparent focus:outline-none cursor-pointer"
                  id="ledger-filter-select-meal"
                >
                  <option value="all">🍛 All Scheduled Dishes ({chefRecipes.length})</option>
                  {chefRecipes.map((r) => (
                    <option key={r.id} value={r.id}>{r.title}</option>
                  ))}
                </select>
              </div>

              {/* Sort by dropdown */}
              <div className="flex items-center gap-1.5 shrink-0 bg-white border border-brand-sand/75 px-3 py-1.5 rounded-2xl" id="ledger-sort-box">
                <TrendingUp className="w-3.5 h-3.5 text-brand-green shrink-0" />
                <select
                  value={completedSort}
                  onChange={(e) => {
                    setCompletedSort(e.target.value as any);
                    setCompletedPage(1);
                  }}
                  className="text-xs font-semibold text-brand-charcoal/80 bg-transparent focus:outline-none cursor-pointer"
                  id="ledger-sort-select"
                >
                  <option value="newest">🕒 Completed Date: Newest First</option>
                  <option value="oldest">🕒 Completed Date: Oldest First</option>
                  <option value="revenue_high">💰 Total Price: High to Low</option>
                  <option value="revenue_low">💰 Total Price: Low to High</option>
                </select>
              </div>
            </div>
          </div>

          {/* C. CHRONOLOGICAL TABULAR ORDER CARDS OR EMPTY GRID */}
          <div className="space-y-4" id="ledger-results-container">
            {paginatedCompletedOrders.length === 0 ? (
              <div className="bg-white border border-dashed border-brand-sand rounded-3xl p-12 text-center space-y-3">
                <ShoppingBag className="w-10 h-10 mx-auto text-brand-sand/75" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-brand-charcoal">No completed order records matched</h4>
                  <p className="text-[11px] text-brand-charcoal/50 max-w-sm mx-auto">
                    There are no matching completed deliveries with your search parameters.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setCompletedQuery('');
                    setCompletedFilterMeal('all');
                    setCompletedSort('newest');
                    setCompletedPage(1);
                  }}
                  className="px-4 py-2 bg-brand-green-pale text-brand-green border border-brand-green/20 text-xs font-bold rounded-xl hover:bg-brand-green-pale/80 transition cursor-pointer"
                >
                  Reset Filtering Settings
                </button>
              </div>
            ) : (
              <div className="space-y-4" id="ledger-cards-list-view">
                {paginatedCompletedOrders.map((o) => {
                  const batch = chefBatches.find((b) => b.id === o.batch_id);
                  const recipe = batch ? chefRecipes.find((r) => r.id === batch.meal_id) : undefined;
                  const targetMeal = recipe || meals.find((m) => m.title === (o.metadata?.meal_title || recipe?.title)) || (batch ? meals.find((m) => m.id === batch.meal_id) : undefined);
                  const buyerName = o.metadata?.buyer_name || 'Neighbor Customer';
                  const mealTitle = o.metadata?.meal_title || recipe?.title || 'Signature Homecooked Dish';
                  const recipeDesc = recipe?.description || 'Authentic heritage menu recipe cooked under strict geofencing limits.';
                  const listIngredients = getIngredientsForMeal(mealTitle, recipeDesc);

                  return (
                    <div
                      key={o.id}
                      className="bg-white border border-brand-sand/65 hover:border-brand-green/25 rounded-3xl p-5 md:p-6 shadow-3xs hover:shadow-xs transition duration-200 flex flex-col lg:flex-row justify-between gap-6"
                      id={`completed-ledger-card-${o.id}`}
                    >
                      {/* Left: General Info & Recipe specs */}
                      <div className="flex-1 space-y-4 min-w-0">
                        {/* Tags and Timestamps header info */}
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-[10px] font-mono font-black py-0.5 px-2 bg-brand-sand/35 text-brand-charcoal/70 rounded-md">
                            ID: {o.id}
                          </span>
                          <span className="text-brand-charcoal/20">|</span>
                          <span className="text-[10px] text-brand-charcoal/60 font-medium font-sans">
                            Completed Date: <strong className="font-extrabold text-brand-charcoal">
                              {new Date(o.created_at).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}
                            </strong> at {new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className="text-brand-charcoal/20">|</span>
                          <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-50 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full border border-emerald-100 font-sans">
                            ✓ {o.order_status === 'delivered' ? 'Delivered' : 'Dispatched'}
                          </span>
                        </div>

                        {/* Dish title descriptive outline */}
                        <div className="flex items-start gap-4">
                          <img 
                            src={recipe?.image_url || 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600'} 
                            alt={mealTitle}
                            className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-brand-sand/40 bg-brand-cream/55"
                            referrerPolicy="no-referrer"
                          />
                          <div className="space-y-1 flex-1 min-w-0">
                            <h4 className="text-base font-serif font-black text-brand-green leading-snug">
                              {mealTitle}
                            </h4>
                            <p className="text-[11px] text-brand-charcoal/50 leading-relaxed truncate max-w-xl font-sans">
                              {recipeDesc}
                            </p>
                            <p className="text-[11.5px] text-brand-charcoal/65 font-sans">
                              Served to: <strong className="font-extrabold text-brand-charcoal">{buyerName}</strong>
                            </p>
                          </div>
                        </div>

                        {/* Ingredients chips block */}
                        <div className="space-y-2 border-t border-brand-sand/25 pt-3">
                          <div className="flex items-center gap-1.5 text-lime-800 text-[10px] uppercase font-black tracking-wider font-sans">
                            <span>🌱 Core Recipe Ingredients Inspected:</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 pt-0.5" id={`ingredients-chips-order-${o.id}`}>
                            {listIngredients.map((ing, k) => (
                              <span 
                                key={k} 
                                className="bg-brand-green-pale/35 hover:bg-brand-green-pale/55 text-brand-green font-semibold border border-brand-green/15 text-[9.5px] px-2.5 py-1 rounded-full shadow-3xs select-none transition font-sans"
                              >
                                {ing}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right: Payment Ledger specifics */}
                      <div className="w-full lg:w-60 border-t lg:border-t-0 lg:border-l border-brand-sand/45 pt-4 lg:pt-0 lg:pl-6 shrink-0 flex flex-col justify-between gap-4">
                        <div className="space-y-2 text-right lg:text-right">
                          <span className="text-[10px] font-black uppercase tracking-wider text-brand-charcoal/30 block font-sans">
                            Transactional Pricing Breakdown
                          </span>
                          
                          <div className="space-y-1.5 text-xs font-medium">
                            <div className="flex justify-between items-center">
                              <span className="text-brand-charcoal/50">Portions booked:</span>
                              <span className="font-black text-brand-charcoal">{o.quantity} portions</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-brand-charcoal/50">Unit Menu Price:</span>
                              <span className="font-mono">₹{recipe ? recipe.price_in_inr : 160}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-brand-sand/35 pb-1.5">
                              <span className="text-brand-charcoal/50">Scheduled Slot:</span>
                              <span className="text-[10px] font-bold text-brand-green bg-brand-green-pale px-2 py-0.5 rounded font-sans truncate max-w-[120px]">
                                {o.delivery_slot || 'Lunch Slot'}
                              </span>
                            </div>
                            <div className="flex justify-between items-center pt-1 font-sans">
                              <span className="text-brand-charcoal font-bold text-[11px]">Total Net Revenue:</span>
                              <span className="font-mono font-black text-brand-charcoal text-base">
                                ₹{o.total_price}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Micro security ledger banner */}
                        <div className="bg-[#FAF9F6] border border-brand-sand/40 p-2.5 rounded-2xl text-[9px] text-brand-charcoal/45 font-semibold space-y-0.5 font-sans leading-relaxed">
                          <p className="text-emerald-700 font-extrabold flex items-center gap-1 shrink-0">
                            <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> Verified Escrow Completed
                          </p>
                          <p>Portion payment released to Indian Banking interface securely.</p>
                        </div>

                        {/* Interactive Reorder Trigger for Buyers */}
                        {targetMeal && (
                          <button
                            type="button"
                            onClick={() => handleReorder(o, targetMeal)}
                            disabled={reorderingIds[o.id]}
                            className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs shadow-3xs transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 font-sans ${
                              reorderingIds[o.id]
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-brand-green hover:bg-brand-green-hover text-brand-cream font-bold'
                            }`}
                            id={`btn-reorder-completed-${o.id}`}
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${reorderingIds[o.id] ? 'animate-spin' : ''}`} />
                            <span>{reorderingIds[o.id] ? 'Reordering...' : 'Reorder Portion'}</span>
                          </button>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* D. INTERACTIVE PAGINATION PANEL */}
          {sortedCompletedOrders.length > completedPageSize && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-brand-sand/40 pt-4 bg-white p-4 rounded-3xl shadow-3xs" id="ledger-pagination-panel">
              <span className="text-xs text-brand-charcoal/50 font-medium">
                Showing <strong>{(completedPage - 1) * completedPageSize + 1}</strong> to <strong>{Math.min(completedPage * completedPageSize, sortedCompletedOrders.length)}</strong> of <strong>{sortedCompletedOrders.length}</strong> completed order logs
              </span>
              
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={completedPage === 1}
                  onClick={() => setCompletedPage((prev) => Math.max(1, prev - 1))}
                  className="px-3 py-1.5 border border-brand-sand/75 rounded-xl text-xs font-semibold hover:bg-brand-cream/30 transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 shadow-3xs bg-white font-sans"
                  id="ledger-prev-page-btn"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>
                <div className="flex items-center gap-1 text-xs">
                  {Array.from({ length: totalCompletedPages }).map((_, idx) => {
                    const pNum = idx + 1;
                    return (
                      <button
                        key={pNum}
                        onClick={() => setCompletedPage(pNum)}
                        className={`w-7 h-7 rounded-lg text-xs font-bold transition cursor-pointer select-none ${
                          completedPage === pNum
                            ? 'bg-brand-green text-brand-cream font-black'
                            : 'hover:bg-brand-sand/20 text-brand-charcoal/70 bg-white border border-brand-sand/35'
                        }`}
                      >
                        {pNum}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={completedPage === totalCompletedPages}
                  onClick={() => setCompletedPage((prev) => Math.min(totalCompletedPages, prev + 1))}
                  className="px-3 py-1.5 border border-brand-sand/75 rounded-xl text-xs font-semibold hover:bg-brand-cream/30 transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 shadow-3xs bg-white font-sans"
                  id="ledger-next-page-btn"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

        </div>
      )}

      {/* 5. AUDIO-VISUAL ALERT DIALOG FOR NEW PENDING ORDERS */}
      {activeAlertOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-300">
          <div className="bg-brand-cream border border-brand-sand rounded-3xl p-6 max-w-sm w-full shadow-2xl relative overflow-hidden ring-4 ring-brand-green/20" id="incoming-order-alert-modal">
            {/* Top pulsing beacon */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-brand-green animate-pulse" />
            
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="flex h-3.5 w-3.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-green opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-brand-green"></span>
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider text-brand-green">
                  Live Pre-Book Transmission
                </span>
              </div>

              <div>
                <h3 className="text-lg font-serif font-black text-brand-charcoal">
                  🚨 New Order Request!
                </h3>
                <p className="text-xs text-brand-charcoal/65 mt-1">
                  A local buyer requested to pre-book portions of your family recipe:
                </p>
              </div>

              {/* Order specifics card */}
              <div className="bg-brand-sand/15 border border-brand-sand rounded-2xl p-4 space-y-2">
                <div className="flex justify-between items-start text-xs">
                  <span className="font-extrabold text-brand-charcoal">Receiving Dish:</span>
                  <span className="font-sans font-black text-brand-green bg-brand-green-pale px-2 py-0.5 rounded text-[10px] truncate max-w-[150px]">
                    {activeAlertOrder.meal_title || 'Signature Specialty'}
                  </span>
                </div>
                <div className="flex justify-between items-start text-xs border-t border-brand-sand/30 pt-2">
                  <span className="font-extrabold text-brand-charcoal">Customer:</span>
                  <span className="font-sans text-brand-charcoal font-semibold">{activeAlertOrder.buyer_name || 'Anonymous Neighbor'}</span>
                </div>
                <div className="flex justify-between items-start text-xs border-t border-brand-sand/30 pt-2">
                  <span className="font-extrabold text-brand-charcoal">Portions:</span>
                  <span className="font-sans font-black text-brand-green">{activeAlertOrder.quantity} portions</span>
                </div>
                <div className="flex justify-between items-start text-xs border-t border-brand-sand/30 pt-2">
                  <span className="font-extrabold text-brand-charcoal">Total Value:</span>
                  <span className="font-mono font-black text-brand-charcoal">₹{activeAlertOrder.total_price}</span>
                </div>
              </div>

              {/* Interaction Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    // Update order status to Dispatched/cancelled for dismissal
                    updateOrderStatus(activeAlertOrder.id, 'Dispatched');
                    setActiveAlertOrder(null);
                    if (navigator.vibrate) {
                      navigator.vibrate(100);
                    }
                  }}
                  className="py-3 bg-white border border-brand-sand text-brand-charcoal/70 hover:bg-brand-sand/30 font-black rounded-2xl text-[11px] uppercase tracking-wider transition cursor-pointer text-center"
                  id="btn-decline-incoming-order"
                >
                  Decline
                </button>
                <button
                  type="button"
                  onClick={() => {
                    // Accept Order: advance to preparing and dismiss
                    updateOrderStatus(activeAlertOrder.id, 'preparing');
                    setActiveAlertOrder(null);
                    if (navigator.vibrate) {
                      navigator.vibrate([60, 40, 60]);
                    }
                  }}
                  className="py-3 bg-brand-green text-brand-cream hover:bg-brand-green-hover font-black rounded-2xl text-[11px] uppercase tracking-wider transition cursor-pointer shadow-md text-center"
                  id="btn-accept-incoming-order"
                >
                  Accept Order
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

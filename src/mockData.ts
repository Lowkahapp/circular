import { Profile, Kitchen, Meal, Batch, Order } from './types';

export const mockProfiles: Profile[] = [
  {
    id: 'u-1',
    full_name: 'Ananya Sharma',
    phone_number: '+91 98765 43210',
    role: 'buyer',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    ozooba_points: 150
  },
  {
    id: 'u-chef1',
    full_name: 'Meenakshi Iyer',
    phone_number: '+91 98200 12345',
    role: 'chef',
    avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'u-chef2',
    full_name: 'Debashis Banerjee',
    phone_number: '+91 98300 54321',
    role: 'chef',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'u-chef3',
    full_name: 'Kokila Patel',
    phone_number: '+91 98450 98765',
    role: 'chef',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'u-chef4',
    full_name: 'Uday Singh',
    phone_number: '+91 91122 34455',
    role: 'chef',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'u-chef5',
    full_name: 'Soundarya Rajan',
    phone_number: '+91 98840 55667',
    role: 'chef',
    avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'u-chef6',
    full_name: 'Mirza Baig',
    phone_number: '+91 99080 77112',
    role: 'chef',
    avatar_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80'
  }
];

export const mockKitchens: Kitchen[] = [
  {
    id: 'k-1',
    chef_id: 'u-chef1',
    kitchen_name: 'Iyer’s Heritage Kitchen',
    bio: 'Meenakshi Iyer has been cooking authentic South Indian delicacies for over 35 years. She specializes in traditional Kumbakonam recipes handed down through generations, prepared in copper and clay pots for natural aroma.',
    fssai_number: '12421002000344',
    metro: 'Bengaluru',
    geo_location: {
      lat: 12.9716,
      lng: 77.5946,
      address: '4th Block, Jayanagar, Bengaluru, Karnataka 560011',
      distance_km: 1.2
    },
    is_active: true,
    rating: 4.9,
    reviews_count: 142,
    fssai_status: 'verified',
    fssai_checklist: {
      potable_water: true,
      personal_hygiene: true,
      clean_utensils: true,
      pest_control: true,
      separate_storage: true,
      food_grade_packaging: true
    }
  },
  {
    id: 'k-2',
    chef_id: 'u-chef2',
    kitchen_name: 'Macher Hearth (The Bengali Kitchen)',
    bio: 'Chef Debashis Banerjee brings the soulful flavor of Kolkata Salt Lake direct to your plate. Experience slow-cooked fish in authentic mustard sauce and rich, comforting homestyle Bengali comfort dinners with fresh-ground spices.',
    fssai_number: '12822019000802',
    metro: 'Kolkata',
    geo_location: {
      lat: 22.5726,
      lng: 88.3639,
      address: 'Salt Lake Sector II, Kolkata, West Bengal 700091',
      distance_km: 1.8
    },
    is_active: true,
    rating: 4.8,
    reviews_count: 98,
    fssai_status: 'verified',
    fssai_checklist: {
      potable_water: true,
      personal_hygiene: true,
      clean_utensils: true,
      pest_control: true,
      separate_storage: true,
      food_grade_packaging: true
    }
  },
  {
    id: 'k-3',
    chef_id: 'u-chef3',
    kitchen_name: 'Kokila Behn’s Kathiawadi Thali',
    bio: 'Welcome to an absolute pure vegetarian, pure Gujarati home-dining experience in Mumbai. Kokila Behn prepares Kathiawadi specials using cold-pressed oils, freshly ground masalas, and zero preservatives.',
    fssai_number: '22724019000182',
    metro: 'Mumbai',
    geo_location: {
      lat: 19.0760,
      lng: 72.8777,
      address: 'Juhu Tara Road, Juhu, Mumbai, Maharashtra 400049',
      distance_km: 0.9
    },
    is_active: true,
    rating: 4.7,
    reviews_count: 215
  },
  {
    id: 'k-4',
    chef_id: 'u-chef4',
    kitchen_name: 'Vedic Satvik Rasoi',
    bio: 'Uday Singh advocates healthy living in Delhi NCR through traditional Ayurvedic principles. This Satvik home kitchen serves nutrient-dense meals prepared without onion, garlic, or chemical additives.',
    fssai_number: '11523008000491',
    metro: 'Delhi NCR',
    geo_location: {
      lat: 28.6139,
      lng: 77.2090,
      address: 'Pocket 1, Sector B, Vasant Kunj, New Delhi 110070',
      distance_km: 2.1
    },
    is_active: true,
    rating: 4.9,
    reviews_count: 76
  },
  {
    id: 'k-5',
    chef_id: 'u-chef5',
    kitchen_name: 'Mylapore Traditional Mess',
    bio: 'Soundarya Rajan cooks pure vegetarian heirloom delicacies from Chennai’s famous cultural hub. Using pure gingelly oil and hand ground powders, her breakfast and dinners are local legend.',
    fssai_number: '12421008000998',
    metro: 'Chennai',
    geo_location: {
      lat: 13.0418,
      lng: 80.2612,
      address: 'Mada Street, Mylapore, Chennai, Tamil Nadu 600004',
      distance_km: 0.6
    },
    is_active: true,
    rating: 4.9,
    reviews_count: 184
  },
  {
    id: 'k-6',
    chef_id: 'u-chef6',
    kitchen_name: 'Nizam’s Safrai Hearth',
    bio: 'Mirza Baig hosts slow-cooked, wood-fired Hyderabadi Dum Biryanis and rich desserts utilizing genuine Kashmiri saffron, organic ghee, and local artisanal spices.',
    fssai_number: '13622012000501',
    metro: 'Hyderabad',
    geo_location: {
      lat: 17.3850,
      lng: 78.4867,
      address: 'DLF Road, Gachibowli, Hyderabad, Telangana 500032',
      distance_km: 1.4
    },
    is_active: true,
    rating: 4.8,
    reviews_count: 120
  }
];

export const mockMeals: Meal[] = [
  {
    id: 'm-1',
    kitchen_id: 'k-1',
    title: 'Authentic Chettinad Sambar Rice & Vazhaipoo Vadai',
    description: 'Perfectly mashed organic short-grain rice cooked with fresh drumsticks, shallots, and hand-pound Chettinad masala. Served hot with crispy raw banana-flower patties.',
    cuisine_type: 'Authentic Chettinad',
    dietary_tag: 'Pure Veg',
    price_in_inr: 160,
    image_url: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=600&auto=format&fit=crop&q=80',
    nutritional_data: {
      calories: 380,
      protein_g: 11,
      fiber_g: 8
    }
  },
  {
    id: 'm-2',
    kitchen_id: 'k-1',
    title: 'Urulai Roast with Fluffy Appams',
    description: 'Spicy baby potatoes pan-roasted with coconut shavings, paired with 3 light, lacy-edged fermented appams.',
    cuisine_type: 'Authentic Chettinad',
    dietary_tag: 'Pure Veg',
    price_in_inr: 180,
    image_url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
    nutritional_data: {
      calories: 420,
      protein_g: 8,
      fiber_g: 5
    }
  },
  {
    id: 'm-3',
    kitchen_id: 'k-2',
    title: 'Shorshe Shola Maach (Mustard Rohu Thali)',
    description: 'Fresh Yamuna Rohu steak cooked in sharp, cold-pressed mustard oil with yellow mustard paste & green chilies. Comes with Gobindobhog rice and aloo bhaja.',
    cuisine_type: 'Home-style Bengali',
    dietary_tag: 'Non-Veg',
    price_in_inr: 280,
    image_url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop&q=80',
    nutritional_data: {
      calories: 590,
      protein_g: 34,
      fiber_g: 4
    }
  },
  {
    id: 'm-4',
    kitchen_id: 'k-3',
    title: 'Heritage Kathiawadi Thali',
    description: 'Classic Gujarati menu containing Ringan No Oro (smoky eggplant bharta), Bajra Rotlo smeared with organic white butter, native jaggery, garlic chutney, and thick dynamic Gujarati Kadhi.',
    cuisine_type: 'Gujarati Home-cooked',
    dietary_tag: 'Jain (No Root Veg)',
    price_in_inr: 220,
    image_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=80',
    nutritional_data: {
      calories: 610,
      protein_g: 14,
      fiber_g: 12
    }
  },
  {
    id: 'm-5',
    kitchen_id: 'k-4',
    title: 'Ayurvedic Golden Moong Khichdi',
    description: 'Highly digestible split yellow moong cooked with pure A2 cow ghee, ginger, turmeric, and cumin. Paired with refreshing culture beetroot yogurt pachadi.',
    cuisine_type: 'Satvik Heritage',
    dietary_tag: 'Satvik',
    price_in_inr: 140,
    image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
    nutritional_data: {
      calories: 310,
      protein_g: 9,
      fiber_g: 7
    }
  },
  {
    id: 'm-6',
    kitchen_id: 'k-5',
    title: 'Ghee Podi Idli & Heritage Filter Coffee Platter',
    description: '6 miniature button idlis tossed generously in native gun-powder (podi) and pure wood-pressed gingelly oil, served with fresh coconut chutney and an authentic brass tumbler of froth-rich filter coffee.',
    cuisine_type: 'Tamil Brahmin Heritage',
    dietary_tag: 'Pure Veg',
    price_in_inr: 130,
    image_url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
    nutritional_data: {
      calories: 350,
      protein_g: 7,
      fiber_g: 6
    }
  },
  {
    id: 'm-7',
    kitchen_id: 'k-6',
    title: 'Wood-Fired Mutton Dum Biryani (Kutchi Style)',
    description: 'Layered premium Basmati rice and tender baby lamb marinated overnight in artisanal organic spices, cooked on wood coal "dum" style for unmistakable royal fragrance. Server with dahi ki chutney.',
    cuisine_type: 'Hyderabadi Nizam Heritage',
    dietary_tag: 'Non-Veg',
    price_in_inr: 320,
    image_url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop&q=80',
    nutritional_data: {
      calories: 720,
      protein_g: 42,
      fiber_g: 5
    }
  }
];

export const mockBatches: Batch[] = [
  {
    id: 'b-1',
    meal_id: 'm-1',
    delivery_date: '2026-06-07',
    meal_time: 'Lunch',
    max_servings: 12,
    servings_booked: 8,
    status: 'open'
  },
  {
    id: 'b-2',
    meal_id: 'm-3',
    delivery_date: '2026-06-07',
    meal_time: 'Lunch',
    max_servings: 10,
    servings_booked: 9,
    status: 'open'
  },
  {
    id: 'b-3',
    meal_id: 'm-4',
    delivery_date: '2026-06-07',
    meal_time: 'Dinner',
    max_servings: 20,
    servings_booked: 14,
    status: 'open'
  },
  {
    id: 'b-4',
    meal_id: 'm-5',
    delivery_date: '2026-06-07',
    meal_time: 'Dinner',
    max_servings: 15,
    servings_booked: 6,
    status: 'open'
  },
  {
    id: 'b-5',
    meal_id: 'm-6',
    delivery_date: '2026-06-07',
    meal_time: 'Lunch',
    max_servings: 25,
    servings_booked: 12,
    status: 'open'
  },
  {
    id: 'b-6',
    meal_id: 'm-7',
    delivery_date: '2026-06-07',
    meal_time: 'Dinner',
    max_servings: 18,
    servings_booked: 11,
    status: 'open'
  }
];

export const mockOrders: Order[] = [
  {
    id: 'o-1',
    buyer_id: 'u-1',
    batch_id: 'b-1',
    quantity: 2,
    total_price: 320,
    order_status: 'Confirmed',
    created_at: '2026-06-05T09:30:00Z'
  },
  {
    id: 'o-2',
    buyer_id: 'u-1',
    batch_id: 'b-3',
    quantity: 1,
    total_price: 220,
    order_status: 'Preparing',
    created_at: '2026-06-05T10:15:00Z'
  },
  {
    id: 'o-complete-1',
    buyer_id: 'u-2',
    batch_id: 'b-1',
    quantity: 3,
    total_price: 480,
    order_status: 'delivered',
    created_at: '2026-06-04T12:00:00Z',
    delivery_slot: 'Lunch Slot (12:30 PM - 1:30 PM)',
    metadata: {
      buyer_name: 'Priyanka Sharma',
      meal_title: 'Authentic Chettinad Sambar Rice & Vazhaipoo Vadai'
    }
  },
  {
    id: 'o-complete-2',
    buyer_id: 'u-3',
    batch_id: 'b-1',
    quantity: 2,
    total_price: 320,
    order_status: 'delivered',
    created_at: '2026-06-04T13:15:00Z',
    delivery_slot: 'Lunch Slot (12:30 PM - 1:30 PM)',
    metadata: {
      buyer_name: 'Rohan Gupta',
      meal_title: 'Authentic Chettinad Sambar Rice & Vazhaipoo Vadai'
    }
  },
  {
    id: 'o-complete-3',
    buyer_id: 'u-4',
    batch_id: 'b-1',
    quantity: 4,
    total_price: 640,
    order_status: 'delivered',
    created_at: '2026-06-03T19:30:00Z',
    delivery_slot: 'Dinner Slot (7:30 PM - 8:30 PM)',
    metadata: {
      buyer_name: 'Amit Patel',
      meal_title: 'Authentic Chettinad Sambar Rice & Vazhaipoo Vadai'
    }
  },
  {
    id: 'o-complete-4',
    buyer_id: 'u-5',
    batch_id: 'b-1',
    quantity: 1,
    total_price: 160,
    order_status: 'delivered',
    created_at: '2026-06-03T19:45:00Z',
    delivery_slot: 'Dinner Slot (7:30 PM - 8:30 PM)',
    metadata: {
      buyer_name: 'Sneha Reddy',
      meal_title: 'Authentic Chettinad Sambar Rice & Vazhaipoo Vadai'
    }
  },
  {
    id: 'o-complete-5',
    buyer_id: 'u-6',
    batch_id: 'b-1',
    quantity: 2,
    total_price: 320,
    order_status: 'delivered',
    created_at: '2026-06-02T12:15:00Z',
    delivery_slot: 'Lunch Slot (12:30 PM - 1:30 PM)',
    metadata: {
      buyer_name: 'Vijay Kumar',
      meal_title: 'Authentic Chettinad Sambar Rice & Vazhaipoo Vadai'
    }
  },
  {
    id: 'o-complete-6',
    buyer_id: 'u-7',
    batch_id: 'b-1',
    quantity: 2,
    total_price: 320,
    order_status: 'delivered',
    created_at: '2026-06-01T13:00:00Z',
    delivery_slot: 'Lunch Slot (12:30 PM - 1:30 PM)',
    metadata: {
      buyer_name: 'Anjali Sharma',
      meal_title: 'Authentic Chettinad Sambar Rice & Vazhaipoo Vadai'
    }
  },
  {
    id: 'o-complete-7',
    buyer_id: 'u-2',
    batch_id: 'b-1',
    quantity: 3,
    total_price: 480,
    order_status: 'Dispatched',
    created_at: '2026-05-31T12:00:00Z',
    delivery_slot: 'Lunch Slot (12:30 PM - 1:30 PM)',
    metadata: {
      buyer_name: 'Priyanka Sharma',
      meal_title: 'Authentic Chettinad Sambar Rice & Vazhaipoo Vadai'
    }
  }
];

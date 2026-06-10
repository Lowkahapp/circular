import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { DiscussionComment } from '../types';
import { MessageSquare, ThumbsUp, Send, User, MessageCircle, HelpCircle, Sparkles, Loader2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DishDiscussionProps {
  mealId: string;
  chefName: string;
  chefAvatar?: string;
  kitchenName: string;
}

const QUICK_QUERIES = [
  '🌶️ What is the exact spice level?',
  '🌱 Is this naturally gluten-free / vegan?',
  '🥥 Can I request it without coconut?',
  '🥣 What cooking oil or fat is used?',
  '⌛ Best way to reheat this?'
];

const SIMULATED_RESPONSES: Record<string, string> = {
  '🌶️ What is the exact spice level?': 'This recipe has a mild-to-medium spice level, keeping it perfectly balanced and comforting for families. However, you can add a cooking note when ordering if you want a spicy kick!',
  '🌱 Is this naturally gluten-free / vegan?': 'Yes! This particular recipe is 100% plant-based and made with gluten-free grains/ingredients. Prepared in a pure vegetarian environment.',
  '🥥 Can I request it without coconut?': 'Certainly! I grate the coconut fresh on top, so I can easily pack yours separately or leave it out completely. Please mention this in your pre-book memo.',
  '🥣 What cooking oil or fat is used?': 'I use pure cold-pressed gingelly (sesame) oil or pure cow ghee depending on the dish. No hydrogenated fats or palm oils are ever allowed in my kitchen!',
  '⌛ Best way to reheat this?': 'Transfer to a pan/kadhai, sprinkle a teaspoon of water, cover, and warm on a very low flame for 3 minutes. It tastes as if it was just taken off the stove!'
};

export default function DishDiscussion({ mealId, chefName, chefAvatar, kitchenName }: DishDiscussionProps) {
  const { discussions, addDiscussionComment, likeComment, currentUser, addNotification } = useApp();
  const [inputText, setInputText] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTypingSim, setIsTypingSim] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const mealComments = discussions
    .filter((c) => c.meal_id === mealId)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  // Scroll to bottom when new comment is added and discussion is expanded
  useEffect(() => {
    if (isExpanded && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [mealComments.length, isExpanded]);

  const handleSubmit = (textToSubmit: string, isChefSim = false, customAuthor = '') => {
    if (!textToSubmit.trim()) return;

    if (isChefSim) {
      // Add chef reply
      addDiscussionComment(
        mealId,
        textToSubmit,
        'chef',
        chefName,
        chefAvatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150'
      );
      
      // Notify buyer
      addNotification({
        type: 'general',
        title: 'Chef Replied to your Query! 💬',
        message: `Chef ${chefName} (${kitchenName}) replied to a question on their recipe. Check it out!`,
        target_view: 'buyer'
      });
    } else {
      // Add buyer comment
      addDiscussionComment(mealId, textToSubmit, 'buyer');
      
      // Trigger instant matching automated chef simulated reply
      const matchedSimQuery = QUICK_QUERIES.find(q => textToSubmit.toLowerCase().includes(q.toLowerCase().substring(3)));
      const simResponse = matchedSimQuery 
        ? SIMULATED_RESPONSES[matchedSimQuery] 
        : `Namaste! Thank you for inquiring. I prepare this dish fresh in my home kitchen using only premium ingredients. I will get back to your specific inquiry shortly! Feel free to book your portion early before booking slots fill up.`;

      setIsTypingSim(true);
      setTimeout(() => {
        setIsTypingSim(false);
        handleSubmit(simResponse, true);
      }, 1600);
    }
  };

  const handleSendClick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    handleSubmit(inputText);
    setInputText('');
  };

  const handleQuickClick = (query: string) => {
    handleSubmit(query);
  };

  return (
    <div className="border-t border-brand-sand/40 pt-3 mt-1.5" id={`dish-discussion-root-${mealId}`}>
      {/* Header Button Toggle */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-xs font-bold text-brand-green bg-brand-green-pale/40 hover:bg-brand-green-pale/75 transition py-2 px-3.5 rounded-2xl cursor-pointer"
        id={`btn-toggle-discussion-${mealId}`}
      >
        <span className="flex items-center gap-1.5 leading-none">
          <MessageCircle className="w-3.5 h-3.5" />
          Dish Q&A & Community Chat ({mealComments.length})
        </span>
        <span className="text-[10px] uppercase font-black tracking-wider text-brand-terracotta leading-none">
          {isExpanded ? 'Collapse ✕' : 'View Thread ➔'}
        </span>
      </button>

      {/* Expanded Container */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-3 space-y-3">
              {/* Message History Scroller */}
              <div
                ref={scrollContainerRef}
                className="max-h-[220px] overflow-y-auto space-y-2.5 pr-1.5 scrollbar-thin scrollbar-thumb-brand-sand/50"
              >
                {mealComments.length === 0 ? (
                  <div className="text-center py-6 text-brand-charcoal/40 text-[11px] font-medium italic">
                    No questions asked yet. Be the first to ask!
                  </div>
                ) : (
                  mealComments.map((comment) => {
                    const isChef = comment.author_role === 'chef';
                    return (
                      <div
                        key={comment.id}
                        className={`text-left p-2.5 rounded-2xl text-[11px] leading-relaxed transition-all ${
                          isChef
                            ? 'bg-brand-green/5 border border-brand-green/10 ml-4'
                            : 'bg-brand-sand/20 border border-brand-sand/30 mr-4'
                        }`}
                        id={`comment-item-${comment.id}`}
                      >
                        <div className="flex items-center justify-between gap-1.5 mb-1">
                          <div className="flex items-center gap-1.5">
                            <img
                              src={comment.author_avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150'}
                              alt={comment.author_name}
                              className="w-4.5 h-4.5 rounded-full object-cover border border-brand-sand"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <span className="font-extrabold text-brand-charcoal">
                                {comment.author_name}
                              </span>
                              {isChef && (
                                <span className="bg-brand-green text-brand-cream text-[8px] font-black tracking-widest uppercase px-1 py-0.2 rounded-md ml-1.5">
                                  CHEF
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <button
                            onClick={() => likeComment(comment.id)}
                            className="text-[10px] text-brand-charcoal/40 hover:text-brand-terracotta active:scale-90 transition font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <ThumbsUp className="w-3 h-3" /> {comment.likes}
                          </button>
                        </div>
                        <p className="text-brand-charcoal/80 font-medium">{comment.text}</p>
                        
                        <div className="text-[8px] text-brand-charcoal/30 font-bold mt-1 text-right">
                          {new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    );
                  })
                )}

                {/* Animated Chef Typing Indicator */}
                {isTypingSim && (
                  <div className="bg-brand-green/5 border border-brand-green/10 p-2.5 rounded-2xl text-[11px] ml-4 flex items-center gap-2 text-brand-charcoal/60 leading-none">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-green" />
                    <span className="font-medium italic">Chef {chefName.split(' ')[0]} typing clean-recipe response...</span>
                  </div>
                )}
              </div>

              {/* Quick inquiries Tags */}
              <div className="space-y-1 bg-white/70 rounded-2xl p-2 border border-brand-sand/45">
                <span className="text-[9px] font-extrabold text-brand-charcoal/50 uppercase tracking-wider flex items-center gap-1 ml-1 text-left">
                  <Sparkles className="w-3 h-3 text-brand-ochre fill-brand-ochre" /> Quick Recipe Inquiry:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_QUERIES.map((queryText) => (
                    <button
                      key={queryText}
                      onClick={() => handleQuickClick(queryText)}
                      disabled={isTypingSim}
                      className="text-[9px] font-bold text-brand-green bg-brand-green-pale hover:bg-brand-green-pale/85 border border-brand-green/15 py-1 px-2 rounded-xl transition duration-150 cursor-pointer disabled:opacity-40"
                    >
                      {queryText.split(' ').slice(0, 2).join(' ')}...  ➔
                    </button>
                  ))}
                </div>
              </div>

              {/* Text Input Block */}
              <form onSubmit={handleSendClick} className="flex gap-1.5 items-center">
                <input
                  type="text"
                  placeholder="Ask a question or leave recipe feedback..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  disabled={isTypingSim}
                  className="flex-1 bg-white border border-brand-sand/80 px-3.5 py-1.5 rounded-2xl text-[11px] font-semibold text-brand-charcoal focus:outline-none focus:ring-1 focus:ring-brand-green/30 placeholder:text-brand-charcoal/40"
                  maxLength={180}
                  required
                />
                <button
                  type="submit"
                  disabled={isTypingSim || !inputText.trim()}
                  className="bg-brand-green hover:bg-brand-green-light disabled:bg-brand-sand disabled:text-brand-charcoal/30 text-brand-cream border-0 rounded-2xl p-1.5 min-w-8 h-8 flex items-center justify-center transition cursor-pointer"
                  title="Submit message"
                >
                  <Send className="w-3.5 h-3.5 shrink-0" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

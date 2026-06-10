import React, { useState } from 'react';
import { X, Send, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ShareStoryModalProps {
  onClose: () => void;
}

export default function ShareStoryModal({ onClose }: ShareStoryModalProps) {
  const [story, setStory] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would submit the story
    console.log('Submitting story:', story);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-charcoal/40 backdrop-blur-sm"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white rounded-3xl p-6 w-full max-w-md shadow-xl border border-brand-sand relative"
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-brand-charcoal/50 hover:text-brand-charcoal"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-6 h-6 text-brand-ochre" />
            <h2 className="text-lg font-serif font-black text-brand-charcoal">Share Your Impact Story</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-brand-charcoal/70">
              How has Ozooba made a difference for you? Share your experience—whether you're a chef finding your passion or a neighbor enjoying sustainable meals.
            </p>
            <textarea
              value={story}
              onChange={(e) => setStory(e.target.value)}
              className="w-full h-32 p-4 text-sm bg-brand-sand/15 border border-brand-sand rounded-xl resize-none focus:ring-2 focus:ring-brand-green/20"
              placeholder="Tell us your story..."
              required
            />
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-brand-green text-white font-black uppercase text-xs py-3 rounded-xl hover:bg-brand-green/90 transition"
            >
              <Send className="w-4 h-4" />
              Submit Story
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

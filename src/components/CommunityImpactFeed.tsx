
import React from 'react';
import { Leaf, Users, TrendingUp } from 'lucide-react';

export default function CommunityImpactFeed() {
  const stories = [
    {
      title: "Thriving Home Kitchens",
      desc: "Direct payouts are empowering our neighborhood experts to turn their passion for cooking into sustainable, thriving businesses right from their hearths.",
      icon: TrendingUp,
      color: "text-brand-green"
    },
    {
      title: "Plastic-Free Joy",
      desc: "Every meal you order arrives in organic, eco-conscious, plant-based packaging, turning every bite into a greener choice for our community.",
      icon: Leaf,
      color: "text-brand-terracotta"
    },
    {
      title: "Stronger Together",
      desc: "By choosing local kitchens, neighbors are connecting through food, reducing waste, and building a more resilient, circular economy.",
      icon: Users,
      color: "text-brand-ochre"
    }
  ];

  return (
    <div className="bg-white rounded-3xl p-5 md:p-6 border border-brand-sand shadow-xs space-y-6">
      <div className="space-y-1">
        <h3 className="text-lg font-serif font-black text-brand-green">
          One Bite, Big Impact
        </h3>
        <p className="text-xs text-brand-charcoal/60">
          See how your choice with Ozooba drives environmental and social change.
        </p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stories.map((story, i) => (
          <div key={i} className="bg-brand-sand/15 p-4 rounded-2xl space-y-2 border border-brand-sand/50">
            <story.icon className={`w-6 h-6 ${story.color}`} />
            <h4 className="font-bold text-brand-charcoal text-xs">{story.title}</h4>
            <p className="text-[10px] text-brand-charcoal/60 leading-normal">{story.desc}</p>
          </div>
        ))}
      </div>

      <div className="pt-4 border-t border-brand-sand/50 flex flex-wrap items-center justify-between gap-4">
        <p className="text-[10px] text-brand-charcoal/50 font-bold uppercase tracking-widest leading-relaxed">
          Be a part of a circular economy movement.
        </p>
        <button className="bg-brand-ochre text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl hover:bg-brand-ochre/90 transition shadow-xs cursor-pointer">
          Join the Ozooba Circle
        </button>
      </div>
    </div>
  );
}

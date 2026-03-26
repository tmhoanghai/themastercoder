import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGameStore, PERKS, Perk } from '../store/gameStore';
import { Shield, Zap, Sparkles, Check, Lock, LayoutGrid } from 'lucide-react';
import { cn } from '../utils';

export const PerkInventory: React.FC = () => {
  const { 
    perks: ownedPerkIds, 
    equippedPerks: equippedPerkIds, 
    toggleEquipPerk,
    selectedPerkSlot,
    setSelectedPerkSlot
  } = useGameStore();

  const ownedPerks = PERKS.filter(p => ownedPerkIds.includes(p.id));
  
  // Create an array of 4 slots, filling with equipped perks or null
  const equippedSlots = Array(4).fill(null).map((_, i) => {
    const perkId = equippedPerkIds[i];
    return perkId ? PERKS.find(p => p.id === perkId) : null;
  });

  const [inspectedPerk, setInspectedPerk] = React.useState<Perk | null>(null);

  const handleSlotClick = (index: number) => {
    const perk = equippedSlots[index];
    if (perk) {
      setInspectedPerk(perk === inspectedPerk ? null : perk);
    }

    if (selectedPerkSlot === index) {
      setSelectedPerkSlot(null);
    } else {
      setSelectedPerkSlot(index);
    }
  };

  return (
    <div className="space-y-12">
      {/* Equipped Perks */}
      <section className="flex flex-col items-center">
        <div className="flex items-center justify-center mb-12">
          <h2 className="text-4xl font-serif font-bold text-[#d4af37] flex items-center gap-4 tracking-widest uppercase drop-shadow-[0_0_10px_rgba(212,175,55,0.5)]">
            <Zap className="text-[#d4af37] fill-[#d4af37]/20 w-10 h-10" />
            Equipped Perks
          </h2>
        </div>
        
        <div className="flex flex-wrap justify-center gap-4 md:gap-12">
          {equippedSlots.map((perk, index) => (
            <div key={index} className="flex flex-col items-center gap-4">
              <motion.div
                animate={selectedPerkSlot === index ? {
                  scale: [1.1, 1.15, 1.1],
                  rotate: [0, 1, -1, 0],
                  boxShadow: [
                    "0 0 20px rgba(212,175,55,0.4)",
                    "0 0 40px rgba(212,175,55,0.8)",
                    "0 0 20px rgba(212,175,55,0.4)"
                  ]
                } : { scale: 1, rotate: 0 }}
                transition={selectedPerkSlot === index ? {
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                } : { duration: 0.3 }}
                onClick={() => handleSlotClick(index)}
                className={cn(
                  "perk-diamond-slot group relative cursor-pointer transition-all duration-300",
                  selectedPerkSlot === index && "ring-4 ring-[#d4af37] ring-offset-4 ring-offset-black z-50"
                )}
              >
                <motion.div 
                  key={perk?.id || 'empty'}
                  initial={{ opacity: 0.5 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className={`perk-diamond-bg ${perk ? 'active' : ''}`} 
                />
                
                {/* Diamond Corners */}
                <div className="perk-diamond-corner-small d-corner-t" />
                <div className="perk-diamond-corner-small d-corner-b" />
                <div className="perk-diamond-corner-small d-corner-l" />
                <div className="perk-diamond-corner-small d-corner-r" />

                <div className="perk-diamond-content flex flex-col items-center justify-center h-full">
                  {perk ? (
                    <motion.div 
                      key={perk.id}
                      initial={{ scale: 0.5, opacity: 0, rotate: -15 }}
                      animate={{ scale: 1, opacity: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      className="flex flex-col items-center justify-center"
                    >
                      <div className="text-[12px] font-serif font-bold text-white leading-tight drop-shadow-md uppercase tracking-widest text-center px-2">
                        {perk.name}
                      </div>
                      <div className="text-[10px] text-[#d4af37] font-serif uppercase tracking-[0.2em] font-bold">
                        {perk.rarity}
                      </div>
                      
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleEquipPerk(perk.id);
                        }}
                        className="absolute bottom-[-20px] opacity-0 group-hover:opacity-100 transition-all duration-300 text-[10px] font-bold text-[#d4af37] uppercase tracking-widest bg-black/80 px-3 py-1 rounded border border-[#d4af37]/50 whitespace-nowrap z-50"
                      >
                        Unequip
                      </button>
                    </motion.div>
                  ) : (
                    <div className="text-[16px] font-serif text-gray-600 uppercase tracking-[0.3em] opacity-40 text-center animate-pulse">Empty</div>
                  )}
                </div>
              </motion.div>
              <div className="text-[#d4af37]/50 font-bold text-xs uppercase tracking-widest">Slot {index + 1}</div>
            </div>
          ))}
        </div>
        <AnimatePresence mode="wait">
          {selectedPerkSlot !== null ? (
            <motion.div 
              key="swap-prompt"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center mt-12 max-w-md mx-auto"
            >
              <div className="text-[#d4af37] font-bold animate-pulse tracking-[0.2em] uppercase text-sm mb-2">
                Ready to Swap Slot {selectedPerkSlot + 1}
              </div>
              {equippedSlots[selectedPerkSlot] && (
                <p className="text-gray-400 text-xs italic font-serif">
                  "{equippedSlots[selectedPerkSlot]?.description}"
                </p>
              )}
            </motion.div>
          ) : inspectedPerk ? (
            <motion.div 
              key="perk-info"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center mt-12 max-w-md mx-auto bg-[#d4af37]/5 border border-[#d4af37]/20 p-6 rounded-2xl backdrop-blur-sm"
            >
              <div className="text-[#d4af37] font-bold tracking-[0.3em] uppercase text-lg mb-2">
                {inspectedPerk.name}
              </div>
              <div className="text-[#d4af37]/60 text-[10px] uppercase tracking-[0.4em] mb-4">
                {inspectedPerk.rarity}
              </div>
              <p className="text-gray-300 text-sm font-serif leading-relaxed italic">
                {inspectedPerk.description}
              </p>
            </motion.div>
          ) : (
            <motion.div 
              key="empty-prompt"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center mt-12 text-gray-600 font-serif italic tracking-widest uppercase text-xs opacity-40"
            >
              Select a slot to inspect or swap
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* All Perks */}
      <section>
        <div className="flex items-center justify-center mb-12">
          <div className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-[#d4af37]/50 to-transparent" />
          <h2 className="px-10 text-3xl font-serif font-bold text-[#d4af37] flex items-center gap-4 tracking-widest uppercase drop-shadow-[0_0_10px_rgba(212,175,55,0.5)]">
            <Shield className="text-[#d4af37] fill-[#d4af37]/20 w-9 h-9" />
            Perk Collection
          </h2>
          <div className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-[#d4af37]/50 to-transparent" />
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-8">
          {PERKS.map(perk => {
            const isOwned = ownedPerkIds.includes(perk.id);
            const isEquipped = equippedPerkIds.includes(perk.id);
            
            return (
              <motion.div
                key={perk.id}
                initial={false}
                animate={selectedPerkSlot !== null && !isEquipped ? {
                  borderColor: "rgba(212,175,55,0.5)",
                  boxShadow: "0 0 15px rgba(212,175,55,0.2)"
                } : { scale: 1, borderColor: "rgba(212,175,55,0)", boxShadow: "none" }}
                transition={{ duration: 0.3 }}
                whileHover={isOwned ? { 
                  scale: 1.05,
                  boxShadow: "0 0 30px rgba(212,175,55,0.4)",
                  borderColor: "rgba(212,175,55,0.6)"
                } : {}}
                whileTap={isOwned ? { scale: 0.95 } : {}}
                className={cn(
                  "perk-ornamental-container aspect-[4/3] p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 group",
                  isOwned ? 'opacity-100' : 'opacity-40 grayscale',
                  isEquipped && "ring-2 ring-[#d4af37] shadow-[0_0_15px_rgba(212,175,55,0.4)]"
                )}
                onClick={() => {
                  if (isOwned) {
                    toggleEquipPerk(perk.id);
                    setInspectedPerk(null);
                  }
                }}
              >
                {/* Ornamental Corners */}
                <div className="perk-ornamental-corner corner-tl" />
                <div className="perk-ornamental-corner corner-tr" />
                <div className="perk-ornamental-corner corner-bl" />
                <div className="perk-ornamental-corner corner-br" />

                {isEquipped && (
                  <div className="absolute -top-3 -right-3 z-40 bg-[#d4af37] text-black rounded-full p-1.5 shadow-[0_0_15px_rgba(212,175,55,0.8)] border-2 border-black">
                    <Check className="w-4 h-4 stroke-[4px]" />
                  </div>
                )}
                
                <div className="text-xl font-serif font-bold text-white mb-3 tracking-wide uppercase group-hover:text-[#d4af37] transition-colors">
                  {perk.name}
                </div>
                
                <div className="text-[12px] text-[#d4af37] font-serif uppercase tracking-[0.2em] font-bold">
                  {perk.rarity}
                </div>

                <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity bg-black/90 flex flex-col items-center justify-center p-6 z-30 backdrop-blur-sm">
                  <p className="text-[12px] font-serif text-gray-200 leading-relaxed italic text-center mb-2">
                    {perk.description}
                  </p>
                  {!isOwned && (
                    <div className="flex items-center gap-2 text-red-500 font-bold text-[10px] uppercase tracking-widest">
                      <Lock className="w-3 h-3" />
                      Locked
                    </div>
                  )}
                </div>
                
                {!isOwned && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <Lock className="w-8 h-8 text-gray-700 opacity-50" />
                  </div>
                )}
                
                {/* Hover Border Glow */}
                <div className="absolute inset-0 border border-[#d4af37]/0 group-hover:border-[#d4af37]/30 rounded-lg transition-all duration-500"></div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { useGameStore } from '../store/gameStore';
import { SKILL_TREES, ALL_SKILLS, SkillNode } from '../data/skills';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, Shield } from 'lucide-react';
import { audioManager } from '../utils/audio';
import { cn } from '../utils';

// 1. Space Background & 2. Nebula
const SpaceBackground = () => {
  const [stars, setStars] = useState<{id: number, x: number, y: number, size: number, duration: number}[]>([]);
  useEffect(() => {
    const newStars = Array.from({ length: 100 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1,
      duration: Math.random() * 3 + 2
    }));
    setStars(newStars);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <motion.div 
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[100px]"
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div 
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/20 rounded-full blur-[100px]"
        animate={{ scale: [1, 1.5, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />
      {stars.map(star => (
        <motion.div
          key={star.id}
          className="absolute bg-white rounded-full"
          style={{ left: `${star.x}%`, top: `${star.y}%`, width: star.size, height: star.size }}
          animate={{ opacity: [0.1, 0.8, 0.1], scale: [1, 1.2, 1] }}
          transition={{ duration: star.duration, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
};

// 3. Hexagon with floating, aura, hover, glitch
const Hexagon = ({ size, color, onClick, onDoubleClick, isGlowing, isLocked, progress }: any) => {
  return (
    <motion.div 
      className="relative flex items-center justify-center"
      animate={{ y: [0, -8, 0] }} // 14. Floating
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: Math.random() * 2 }}
    >
      {/* 9. Active Aura */}
      {isGlowing && (
        <motion.svg className="absolute w-[150%] h-[150%] pointer-events-none" animate={{ rotate: 360 }} transition={{ duration: 10, repeat: Infinity, ease: "linear" }}>
          <circle cx="50%" cy="50%" r="48%" fill="none" stroke="#22d3ee" strokeWidth="1" strokeDasharray="10 10" className="opacity-60" />
        </motion.svg>
      )}

      {/* 19. Sound Waves (Pulse) */}
      {isGlowing && (
        <motion.div
          className="absolute w-full h-full rounded-full border border-cyan-400/30 pointer-events-none"
          animate={{ scale: [1, 2], opacity: [0.5, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
        />
      )}

      <motion.div
        className={`cursor-crosshair flex items-center justify-center transition-colors duration-300 ${isGlowing ? 'shadow-[0_0_30px_#22d3ee] border-2 border-cyan-400' : 'border border-gray-600'} ${isLocked ? 'grayscale opacity-50' : ''}`}
        style={{
          width: size,
          height: size,
          backgroundColor: color,
          clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)'
        }}
        onClick={onClick}
        onDoubleClick={onDoubleClick}
        whileHover={{ scale: 1.15, rotate: 5, boxShadow: "0 0 25px rgba(34, 211, 238, 0.8)" }} // 3, 4, 6
        whileTap={{ scale: 0.9 }}
      >
        {/* 15. Locked Glitch */}
        {isLocked && (
          <motion.div 
            className="absolute inset-0 bg-white/20"
            animate={{ opacity: [0, 0.3, 0, 0.1, 0] }}
            transition={{ duration: 3, repeat: Infinity, repeatDelay: Math.random() * 5 }}
          />
        )}
      </motion.div>

      {/* 16. Progress Ring Glow */}
      <svg className="absolute w-[120%] h-[120%] -rotate-90 pointer-events-none drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]">
        <circle
          cx="50%"
          cy="50%"
          r="45%"
          fill="none"
          stroke={isGlowing ? '#22d3ee' : '#4b5563'}
          strokeWidth="4"
          strokeDasharray="283"
          strokeDashoffset={283 - (283 * progress) / 100}
          className="transition-all duration-500"
        />
      </svg>
    </motion.div>
  );
};

interface SkillTreeProps {
  onClose?: () => void;
}

export const SkillTree: React.FC<SkillTreeProps> = ({ onClose }) => {
  const { 
    unlockedSkills, activatedSkills, upgradeSkill, skillUpgrades, activateSkill, skillPoints,
    timeStopCooldown, kingCrimsonCooldown, gerCooldown,
    hermitPurpleCooldown, heavensDoorCooldown, theHandCooldown, madeInHeavenCooldown
  } = useGameStore();
  const [activeSkill, setActiveSkill] = useState<{node: SkillNode, category: string, index: number} | null>(null);
  const [viewMode, setViewMode] = useState<'active' | 'passive'>('active');
  
  const activeSkills = ALL_SKILLS.filter(s => s.category === 'active');
  const passiveSkills = ALL_SKILLS.filter(s => s.category === 'passive');

  const [particles, setParticles] = useState<{id: number, x: number, y: number, vx: number, vy: number}[]>([]);
  const [shockwaves, setShockwaves] = useState<{id: number, x: number, y: number}[]>([]);
  const [ripples, setRipples] = useState<{id: number, x: number, y: number}[]>([]);
  const [shake, setShake] = useState(false);
  const [upgradeGlow, setUpgradeGlow] = useState<string | null>(null);

  const handleNodeClick = (e: React.MouseEvent, node: SkillNode, category: string, index: number) => {
    setActiveSkill({ node, category, index });
    audioManager.playSfx('click');
    
    // 5. Click Ripple
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const newRipple = { id: Date.now(), x, y };
    setRipples(prev => [...prev, newRipple]);
    setTimeout(() => setRipples(prev => prev.filter(r => r.id !== newRipple.id)), 600);
  };

  const performUpgrade = useCallback((node: SkillNode, category: string, index: number, cx: number, cy: number) => {
    const list = category === 'active' ? activeSkills : passiveSkills;
    // For simplicity, we'll allow unlocking any skill if they have points, 
    // or we can keep the sequential logic if desired. 
    // The user didn't specify sequential unlocking, but it's common.
    // Let's keep it simple for now: if they have points and it's not maxed.
    const currentLevel = skillUpgrades[node.id] || 0;

    if (currentLevel < node.maxLevel && skillPoints >= node.cost) {
      audioManager.playSfx('upgrade');
      upgradeSkill(node.id);
      activateSkill(node.id);
      
      setUpgradeGlow(node.id);
      setTimeout(() => setUpgradeGlow(null), 500);

      // 17. Screen Shake
      setShake(true);
      setTimeout(() => setShake(false), 400);

      // 7. Shockwave
      const newShockwave = { id: Date.now(), x: cx, y: cy };
      setShockwaves(prev => [...prev, newShockwave]);
      setTimeout(() => setShockwaves(prev => prev.filter(p => p.id !== newShockwave.id)), 1000);

      // 6. Upgrade Explosion
      const newParticles = Array.from({ length: 16 }).map((_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const speed = Math.random() * 100 + 50;
        return {
          id: Date.now() + i,
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed
        };
      });
      setParticles(prev => [...prev, ...newParticles]);
      setTimeout(() => setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id))), 1000);
    }
  }, [skillUpgrades, skillPoints, upgradeSkill, activateSkill, activeSkills, passiveSkills]);

  const handleUpgrade = (e: React.MouseEvent, node: SkillNode, category: string, index: number) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    performUpgrade(node, category, index, cx, cy);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const keyMap: Record<string, number> = {
        'e': 0, 'r': 1, 't': 2, 'y': 3, 'p': 4,
        'E': 0, 'R': 1, 'T': 2, 'Y': 3, 'P': 4
      };
      
      const k = e.key.toLowerCase();
      const activeKeys = ['e', 'r', 't', 'y', 'p'];
      if (activeKeys.includes(k)) {
        const index = activeKeys.indexOf(k);
        if (index < activeSkills.length) {
          const node = activeSkills[index];
          const cx = window.innerWidth / 2;
          const cy = window.innerHeight / 2;
          performUpgrade(node, 'active', index, cx, cy);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [performUpgrade, activeSkills]);

  return (
    <motion.div 
      className="fixed inset-0 w-full h-screen bg-[#050510] overflow-hidden flex flex-col items-center justify-center cursor-crosshair z-50"
      animate={shake ? { x: [-10, 10, -10, 10, 0], y: [-5, 5, -5, 5, 0] } : {}}
      transition={{ duration: 0.4 }}
    >
      <SpaceBackground />
      
      {/* Effects Layer */}
      <div className="absolute inset-0 pointer-events-none z-20">
        <AnimatePresence>
          {ripples.map(r => (
            <motion.div
              key={r.id}
              initial={{ scale: 0, opacity: 0.8 }}
              animate={{ scale: 4, opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="absolute w-16 h-16 border-2 border-cyan-400 rounded-full"
              style={{ left: r.x - 32, top: r.y - 32 }}
            />
          ))}
          {shockwaves.map(s => (
            <motion.div
              key={s.id}
              initial={{ scale: 0, opacity: 1, borderWidth: "10px" }}
              animate={{ scale: 10, opacity: 0, borderWidth: "0px" }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="absolute w-20 h-20 border-cyan-300 rounded-full"
              style={{ left: s.x - 40, top: s.y - 40 }}
            />
          ))}
          {particles.map(p => (
            <motion.div
              key={p.id}
              initial={{ x: p.x, y: p.y, scale: 1, opacity: 1 }}
              animate={{ x: p.x + p.vx, y: p.y + p.vy, scale: 0, opacity: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="absolute w-3 h-3 bg-cyan-300 rounded-full shadow-[0_0_10px_#22d3ee]"
            />
          ))}
        </AnimatePresence>
      </div>

      <div className="relative flex flex-col items-center gap-12 z-10 w-full max-w-6xl px-10 mt-12">
        {/* Toggle Buttons */}
        <div className="flex gap-6 mb-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setViewMode('active');
              setActiveSkill(null);
              audioManager.playSfx('click');
            }}
            className={cn(
              "px-10 py-3 rounded-xl font-black uppercase tracking-[0.2em] transition-all border-2 flex items-center gap-3",
              viewMode === 'active' 
                ? "bg-cyan-600 border-cyan-400 text-white shadow-[0_0_20px_rgba(34,211,238,0.5)]" 
                : "bg-gray-900/80 border-gray-700 text-gray-500 hover:border-cyan-500/50"
            )}
          >
            <Zap className="w-5 h-5" />
            Skills
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setViewMode('passive');
              setActiveSkill(null);
              audioManager.playSfx('click');
            }}
            className={cn(
              "px-10 py-3 rounded-xl font-black uppercase tracking-[0.2em] transition-all border-2 flex items-center gap-3",
              viewMode === 'passive' 
                ? "bg-purple-600 border-purple-400 text-white shadow-[0_0_20px_rgba(168,85,247,0.5)]" 
                : "bg-gray-900/80 border-gray-700 text-gray-500 hover:border-purple-500/50"
            )}
          >
            <Shield className="w-5 h-5" />
            Passives
          </motion.button>
        </div>

        {/* Active Skills Section */}
        {viewMode === 'active' && (
          <div className="w-full">
            <h2 className="text-3xl font-black text-cyan-400 uppercase tracking-[0.3em] mb-10 text-center drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">Active Skills</h2>
            <div className="flex justify-center gap-12">
              {activeSkills.map((s, index) => {
                const level = skillUpgrades[s.id] || 0;
                const isActivated = activatedSkills.includes(s.id) || level > 0;
                const progress = (level / s.maxLevel) * 100;
                const color = isActivated ? '#164e63' : '#1f2937';
                const isIntenseGlow = upgradeGlow === s.id;
                
                const cooldowns: Record<string, number> = {
                  'eff1': timeStopCooldown,
                  'eff3': kingCrimsonCooldown,
                  'eff4': gerCooldown,
                  'spd2': theHandCooldown,
                  'spd3': madeInHeavenCooldown
                };
                const currentCooldown = cooldowns[s.id] || 0;

                return (
                  <div key={s.id} className="z-30 relative flex flex-col items-center gap-4">
                    <div className="relative group">
                      <Hexagon 
                        size={110}
                        color={color}
                        onClick={(e: any) => handleNodeClick(e, s, 'active', index)}
                        onDoubleClick={(e: any) => handleUpgrade(e, s, 'active', index)}
                        isGlowing={isActivated || isIntenseGlow}
                        isLocked={false}
                        progress={progress}
                      />
                      <div className="absolute -top-2 -right-2 bg-cyan-600 border border-cyan-400 text-white text-sm font-black w-9 h-9 flex items-center justify-center rounded-md z-40 shadow-[0_0_10px_rgba(34,211,238,0.5)] pointer-events-none uppercase">
                        {s.key}
                      </div>
                      {currentCooldown > 0 && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
                          <div className="bg-black/60 text-white font-black text-2xl rounded-full w-14 h-14 flex items-center justify-center border-2 border-red-500 animate-pulse">
                            {currentCooldown}
                          </div>
                        </div>
                      )}
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => handleUpgrade(e, s, 'active', index)}
                      disabled={level >= s.maxLevel || skillPoints < s.cost}
                      className={cn(
                        "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all z-40",
                        level >= s.maxLevel 
                          ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/30" 
                          : "bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_10px_rgba(34,211,238,0.3)]"
                      )}
                    >
                      {level >= s.maxLevel ? 'MAX' : `UPGRADE (${s.cost})`}
                    </motion.button>
                    
                    <div className="text-center">
                      <div className="text-white font-black text-xs uppercase tracking-widest truncate w-28">{s.name}</div>
                      <div className="text-cyan-400 text-[10px] font-bold">LVL {level}/{s.maxLevel}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Passive Skills Section */}
        {viewMode === 'passive' && (
          <div className="w-full">
            <h2 className="text-3xl font-black text-purple-400 uppercase tracking-[0.3em] mb-10 text-center drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]">Passive Buffs</h2>
            <div className="flex justify-center gap-12">
              {passiveSkills.map((s, index) => {
                const level = skillUpgrades[s.id] || 0;
                const isActivated = activatedSkills.includes(s.id) || level > 0;
                const progress = (level / s.maxLevel) * 100;
                const color = isActivated ? '#3b0764' : '#1f2937';
                const isIntenseGlow = upgradeGlow === s.id;

                return (
                  <div key={s.id} className="z-30 relative flex flex-col items-center gap-4">
                    <div className="relative group">
                      <Hexagon 
                        size={110}
                        color={color}
                        onClick={(e: any) => handleNodeClick(e, s, 'passive', index)}
                        onDoubleClick={(e: any) => handleUpgrade(e, s, 'passive', index)}
                        isGlowing={isActivated || isIntenseGlow}
                        isLocked={false}
                        progress={progress}
                      />
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => handleUpgrade(e, s, 'passive', index)}
                      disabled={level >= s.maxLevel || skillPoints < s.cost}
                      className={cn(
                        "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all z-40",
                        level >= s.maxLevel 
                          ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/30" 
                          : "bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_10px_rgba(168,85,247,0.3)]"
                      )}
                    >
                      {level >= s.maxLevel ? 'MAX' : `UPGRADE (${s.cost})`}
                    </motion.button>
                    
                    <div className="text-center">
                      <div className="text-white font-black text-xs uppercase tracking-widest truncate w-28">{s.name}</div>
                      <div className="text-purple-400 text-[10px] font-bold">LVL {level}/{s.maxLevel}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      
      <AnimatePresence>
        {activeSkill && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="absolute bg-gray-900/95 p-6 rounded-2xl border border-cyan-500/50 backdrop-blur-xl w-80 text-center shadow-[0_0_40px_rgba(34,211,238,0.2)] z-40"
            style={{ top: '60%' }}
          >
            <motion.h2 
              className="text-2xl font-black text-cyan-400 uppercase tracking-wider"
              animate={{ x: [-1, 1, -1, 1, 0] }}
              transition={{ duration: 0.2, repeat: Infinity, repeatDelay: 3 }}
            >
              {activeSkill.node.name}
            </motion.h2>
            <p className="text-gray-300 text-sm mt-3 leading-relaxed">{activeSkill.node.description}</p>
            <div className="mt-5 pt-4 border-t border-gray-700/50 flex justify-between text-xs font-bold">
              <span className="text-yellow-500 uppercase tracking-tighter">Cost: {activeSkill.node.cost} SP</span>
              <span className="text-cyan-500 uppercase tracking-tighter">Level: {skillUpgrades[activeSkill.node.id] || 0}/{activeSkill.node.maxLevel}</span>
            </div>
            
            <button
              onClick={(e) => handleUpgrade(e, activeSkill.node, activeSkill.category, activeSkill.index)}
              disabled={
                (skillUpgrades[activeSkill.node.id] || 0) >= activeSkill.node.maxLevel ||
                skillPoints < activeSkill.node.cost
              }
              className="mt-5 w-full py-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-black rounded-xl transition-all shadow-[0_0_20px_rgba(34,211,238,0.3)] disabled:shadow-none uppercase tracking-widest"
            >
              {(skillUpgrades[activeSkill.node.id] || 0) >= activeSkill.node.maxLevel 
                ? 'MAX LEVEL' 
                : 'UPGRADE'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Close button */}
      <button 
        onClick={() => {
          if (onClose) {
            onClose();
          } else {
            const app = document.querySelector('button[data-tab="theory"]') as HTMLButtonElement;
            if (app) app.click();
          }
        }}
        className="absolute top-8 left-8 text-gray-400 hover:text-white z-50 bg-gray-800/50 p-4 rounded-full backdrop-blur-md transition-all hover:scale-110"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
      </button>

      {/* Skill Points Display */}
      <div className="absolute top-8 right-8 z-50 bg-gray-900/80 px-8 py-4 rounded-full border border-cyan-500/50 backdrop-blur-md shadow-[0_0_20px_rgba(34,211,238,0.2)] flex items-center gap-3">
        <span className="text-gray-400 font-bold uppercase text-sm tracking-widest">Skill Points</span>
        <span className="text-cyan-400 font-black text-3xl">{skillPoints.toLocaleString()}</span>
      </div>
    </motion.div>
  );
};

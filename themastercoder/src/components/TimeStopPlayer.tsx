import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { motion, AnimatePresence } from 'motion/react';

interface TimeStopPlayerProps {
  isActive: boolean;
  onStart: () => void;
  onEnd: () => void;
  startSeconds?: number;
}

export const TimeStopPlayer: React.FC<TimeStopPlayerProps> = ({ isActive, onStart, onEnd, startSeconds = 0 }) => {
  const { isMuted, sfxVolume } = useGameStore();
  const audioRef = useRef<HTMLAudioElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showInitialPulse, setShowInitialPulse] = useState(false);
  const [showEndPulse, setShowEndPulse] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : sfxVolume;
    }
  }, [isMuted, sfxVolume]);

  useEffect(() => {
    if (isActive) {
      setShowInitialPulse(true);
      setShowEndPulse(false);
      setTimeout(() => setShowInitialPulse(false), 400);

      if (audioRef.current) {
        audioRef.current.currentTime = startSeconds;
        audioRef.current.play().catch(e => console.log("Audio play prevented:", e));
        
        // Trigger freeze almost instantly with the animation burst
        const effectStartTimeout = setTimeout(() => {
          onStart();
        }, 100);

        // End the time stop effect after 14 seconds (so if it starts at 1s, it ends at 15s)
        const effectEndTimeout = setTimeout(() => {
          setShowEndPulse(true);
          setTimeout(() => {
            onEnd();
          }, 500);
        }, 14000); // 14s

        // Cleanup timeouts if isActive changes
        return () => {
          clearTimeout(effectStartTimeout);
          clearTimeout(effectEndTimeout);
        };
      } else {
        // Fallback if player not ready
        const fallbackStart = setTimeout(() => onStart(), 100);
        const fallbackEnd = setTimeout(() => {
          setShowEndPulse(true);
          setTimeout(() => onEnd(), 500);
        }, 14000);

        return () => {
          clearTimeout(fallbackStart);
          clearTimeout(fallbackEnd);
        };
      }
    } else {
      // Do not pause the audio here, let it play to the end of the file
      // if (audioRef.current) {
      //   audioRef.current.pause();
      // }
    }
  }, [isActive, onStart, onEnd]);

  // Handle first interaction for autoplay policy
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (audioRef.current && isActive && !isMuted && audioRef.current.paused) {
        audioRef.current.currentTime = startSeconds;
        audioRef.current.play().catch(e => console.log("Audio play prevented:", e));
      }
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
    };

    document.addEventListener('click', handleFirstInteraction);
    document.addEventListener('keydown', handleFirstInteraction);

    return () => {
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [isActive, isMuted]);

  return (
    <>
      <audio 
        ref={audioRef} 
        src="/audio/timestop.mp3" 
        preload="auto"
        className="hidden"
      />

      {/* --- START EFFECTS (5) --- */}
      <AnimatePresence>
        {showInitialPulse && (
          <>
            {/* 1. Zoom Blur Start */}
            <motion.div
              initial={{ opacity: 0, scale: 1, filter: 'blur(0px)' }}
              animate={{ opacity: [0, 1, 0], scale: [1, 1.2, 1], filter: ['blur(0px)', 'blur(15px)', 'blur(0px)'] }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-[9999] bg-white/20 pointer-events-none"
            />
            {/* 2. Shockwave Start */}
            <motion.div
              initial={{ scale: 0, opacity: 1, border: '6px solid white' }}
              animate={{ scale: 10, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50vw] h-[50vw] rounded-full z-[9998] pointer-events-none"
            />
            {/* 3. Glitch Shift Start */}
            <motion.div
              initial={{ x: 0 }}
              animate={{ x: [-30, 30, -15, 15, 0] }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-[9997] bg-white/10 mix-blend-overlay pointer-events-none"
            />
            {/* 4. Particle Burst Start */}
            <div className="fixed inset-0 z-[9996] pointer-events-none overflow-hidden">
              {[...Array(30)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ x: '50vw', y: '50vh', opacity: 1, scale: 1 }}
                  animate={{ 
                    x: `${50 + (Math.random() - 0.5) * 100}vw`, 
                    y: `${50 + (Math.random() - 0.5) * 100}vh`,
                    opacity: 0,
                    scale: 0
                  }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="absolute w-2 h-2 bg-white rounded-full blur-[1px]"
                />
              ))}
            </div>
            {/* 5. Color Drain Start (Handled by global grayscale in App.tsx, but adding a quick overlay here) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.5, 0] }}
              transition={{ duration: 1 }}
              className="fixed inset-0 z-[9995] bg-black pointer-events-none"
            />
          </>
        )}
      </AnimatePresence>

      {/* --- END EFFECTS (5) --- */}
      <AnimatePresence>
        {showEndPulse && (
          <>
            {/* 1. Reverse Shockwave End */}
            <motion.div
              initial={{ scale: 4, opacity: 0, border: '4px solid white' }}
              animate={{ scale: 0, opacity: 1 }}
              transition={{ duration: 0.5, ease: "easeIn" }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50vw] h-[50vw] rounded-full z-[9999] pointer-events-none"
            />
            {/* 2. Screen Shake End */}
            <motion.div
              initial={{ x: 0, y: 0 }}
              animate={{ x: [-10, 10, -5, 5, 0], y: [-5, 5, -2, 2, 0] }}
              transition={{ duration: 0.5 }}
              className="fixed inset-0 z-[9998] pointer-events-none"
            />
            {/* 4. Zoom Out End */}
            <motion.div
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5 }}
              className="fixed inset-0 z-[9996] pointer-events-none"
            />
          </>
        )}
      </AnimatePresence>

      {/* --- ACTIVE EFFECTS (STILL) --- */}
      {/* 1. Vignette Effect */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9990] pointer-events-none shadow-[inset_0_0_200px_rgba(0,0,0,0.8)]"
          />
        )}
      </AnimatePresence>

      {/* 2. Scanlines */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9991] pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]"
          />
        )}
      </AnimatePresence>

      {/* 3. Chromatic Aberration */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            animate={{ 
              opacity: [0, 0.05, 0],
              scale: [1, 1.01, 1]
            }}
            transition={{ duration: 4, repeat: Infinity }}
            className="fixed inset-0 z-[9992] pointer-events-none bg-white/5 mix-blend-screen"
          />
        )}
      </AnimatePresence>

      {/* 4. Floating Frozen Particles */}
      <AnimatePresence>
        {isActive && (
          <div className="fixed inset-0 z-[9993] pointer-events-none overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ 
                  x: Math.random() * 100 + "vw", 
                  y: Math.random() * 100 + "vh",
                  opacity: 0,
                  scale: 0
                }}
                animate={{ 
                  opacity: 0.4,
                  scale: Math.random() * 2 + 1
                }}
                exit={{ opacity: 0, scale: 0 }}
                className="absolute w-1 h-1 bg-white rounded-full blur-[1px]"
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* 5. Faint Clock Face REMOVED */}
    </>
  );
};

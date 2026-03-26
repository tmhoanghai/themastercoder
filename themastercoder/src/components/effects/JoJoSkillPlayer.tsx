import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { motion, AnimatePresence } from 'motion/react';

interface JoJoSkillPlayerProps {
  isActive: boolean;
  isCooldownActive?: boolean;
  videoId: string;
  audioSrc?: string;
  startSeconds?: number;
  duration: number;
  onEffectStart?: () => void;
  onEffectEnd: () => void;
  overlayColor?: string;
  id: string;
  skillId?: string; // Added to identify specific skill animations
  isPersistent?: boolean;
}

export const JoJoSkillPlayer: React.FC<JoJoSkillPlayerProps> = ({ 
  isActive, 
  isCooldownActive = false,
  videoId, 
  audioSrc,
  startSeconds = 0, 
  duration, 
  onEffectStart, 
  onEffectEnd,
  overlayColor = 'rgba(255, 255, 255, 0.2)',
  id,
  skillId,
  isPersistent = false
}) => {
  const { isMuted, sfxVolume } = useGameStore();
  const playerRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [showEffect, setShowEffect] = useState(false);

  useEffect(() => {
    if (audioSrc) return; // Skip YouTube init if using local audio

    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

      window.onYouTubeIframeAPIReady = () => {
        initPlayer();
      };
    } else {
      initPlayer();
    }

    function initPlayer() {
      if (playerRef.current) return;
      
      playerRef.current = new window.YT.Player(id, {
        height: '0',
        width: '0',
        videoId: videoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          mute: 0,
          start: startSeconds,
          loop: 0
        },
        events: {
          onReady: (event: any) => {
            event.target.setVolume(isMuted ? 0 : sfxVolume * 100);
            setIsReady(true);
          }
        }
      });
    }

    const handleFirstInteraction = () => {
      if (playerRef.current && playerRef.current.playVideo) {
        playerRef.current.mute();
        playerRef.current.playVideo();
        setTimeout(() => {
          if (playerRef.current && playerRef.current.pauseVideo) {
            playerRef.current.pauseVideo();
            playerRef.current.unMute();
            playerRef.current.setVolume(isMuted ? 0 : sfxVolume * 100);
          }
        }, 100);
        document.removeEventListener('click', handleFirstInteraction);
      }
    };
    document.addEventListener('click', handleFirstInteraction);

    return () => {
      document.removeEventListener('click', handleFirstInteraction);
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [id, videoId, startSeconds, audioSrc]);

  useEffect(() => {
    if (audioSrc && audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : sfxVolume;
    } else if (playerRef.current && playerRef.current.setVolume) {
      playerRef.current.setVolume(isMuted ? 0 : sfxVolume * 100);
    }
  }, [isMuted, sfxVolume, audioSrc]);

  useEffect(() => {
    if (isActive || isCooldownActive) {
      setShowEffect(true);
      
      if (isActive) {
        if (audioSrc && audioRef.current) {
          audioRef.current.currentTime = startSeconds;
          audioRef.current.play().catch(e => console.log("Audio play prevented:", e));
        } else if (isReady && playerRef.current && playerRef.current.playVideo) {
          playerRef.current.seekTo(startSeconds);
          playerRef.current.playVideo();
        }
        
        if (onEffectStart) {
          setTimeout(onEffectStart, 100);
        }

        const timer = setTimeout(() => {
          if (!isPersistent) {
            onEffectEnd();
            setShowEffect(false);
          }
        }, duration);

        return () => clearTimeout(timer);
      }
    } else {
      setShowEffect(false);
      if (audioSrc && audioRef.current) {
        audioRef.current.pause();
      } else if (playerRef.current && playerRef.current.pauseVideo) {
        playerRef.current.pauseVideo();
      }
    }
  }, [isActive, isCooldownActive, isReady, duration, startSeconds, onEffectStart, onEffectEnd, isPersistent, audioSrc]);
  
  // Handle first interaction for local audio autoplay policy
  useEffect(() => {
    if (!audioSrc) return;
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
  }, [isActive, isMuted, audioSrc, startSeconds]);
  
  // Helper to render skill-specific animations
  const renderSkillAnimation = () => {
    switch (skillId) {
      case 'eff1': // Time Stop
        return (
          <motion.div
            className="absolute inset-0 bg-blue-500/20"
            animate={{ opacity: [0, 0.5, 0], filter: ['hue-rotate(0deg)', 'hue-rotate(180deg)', 'hue-rotate(0deg)'] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          />
        );
      case 'eff3': // Time Erase
        return (
          <motion.div
            className="absolute inset-0 bg-red-500/30"
            animate={{ opacity: [0, 0.7, 0] }}
            transition={{ duration: 0.3, repeat: Infinity }}
          />
        );
      case 'eff4': // GER
        return (
          <motion.div
            className="absolute inset-0 bg-emerald-500/30"
            animate={{ opacity: [0, 0.5, 0], filter: ['brightness(1)', 'brightness(2)', 'brightness(1)'] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
        );
      case 'spd2': // The Hand
        return (
          <motion.div
            className="absolute inset-0 bg-purple-500/30"
            animate={{ opacity: [0, 0.6, 0], x: [-10, 10, -10] }}
            transition={{ duration: 0.2, repeat: Infinity }}
          />
        );
      case 'spd3': // Made in Heaven
        return (
          <motion.div
            className="absolute inset-0 bg-white/10"
            animate={{ opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        );
      default:
        return (
          <motion.div
            animate={{ 
              scale: [1, 1.05, 1],
              filter: ['blur(0px)', 'blur(5px)', 'blur(0px)']
            }}
            transition={{ duration: 1, repeat: 0 }}
            className="absolute inset-0 bg-white/5 mix-blend-overlay"
          />
        );
    }
  };

  return (
    <>
      <div className="hidden">
        <div id={id}></div>
      </div>
      {audioSrc ? (
        <audio 
          ref={audioRef} 
          src={audioSrc} 
          preload="auto"
          className="hidden"
        />
      ) : null}

      <AnimatePresence>
        {showEffect && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] pointer-events-none"
            style={{ backgroundColor: overlayColor }}
          >
            {renderSkillAnimation()}
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`
        @keyframes scanline {
          from { background-position: 0 0; }
          to { background-position: 0 100%; }
        }
        @keyframes speed {
          from { background-position: 200% 0; }
          to { background-position: -200% 0; }
        }
      `}</style>
    </>
  );
};

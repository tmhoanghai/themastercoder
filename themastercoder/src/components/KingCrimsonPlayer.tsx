import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';

interface KingCrimsonPlayerProps {
  isActive: boolean;
  onStart?: () => void;
  onEnd: () => void;
  startSeconds?: number;
}

export const KingCrimsonPlayer: React.FC<KingCrimsonPlayerProps> = ({ isActive, onStart, onEnd, startSeconds = 0 }) => {
  const { isMuted, sfxVolume } = useGameStore();
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : sfxVolume;
    }
  }, [isMuted, sfxVolume]);

  useEffect(() => {
    if (isActive) {
      if (onStart) onStart();
      
      if (audioRef.current) {
        audioRef.current.currentTime = startSeconds;
        audioRef.current.play().catch(e => console.log("Audio play prevented:", e));
      }
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    }
  }, [isActive, onStart, startSeconds]);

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
  }, [isActive, isMuted, startSeconds]);

  return (
    <audio 
      ref={audioRef} 
      src="/audio/timeerase.mp3" 
      preload="auto"
      className="hidden"
      onEnded={onEnd}
    />
  );
};

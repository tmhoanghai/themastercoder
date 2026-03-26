import { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

export type TimePeriod = 'morning' | 'afternoon' | 'sunset' | 'night';

export interface ThemeConfig {
  period: TimePeriod;
  gradient: string;
  isDay: boolean;
  celestialType: 'sun' | 'moon';
  celestialPosition: { x: number; y: number }; // 0 to 100
  celestialOpacity: number;
  starsOpacity: number;
}

export function useLiveTheme() {
  const { themeMode } = useGameStore();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute
    return () => clearInterval(timer);
  }, []);

  const hour = currentTime.getHours();
  const minute = currentTime.getMinutes();
  const timeInDecimal = hour + minute / 60;

  // Determine period
  let period: TimePeriod = 'night';
  if (timeInDecimal >= 6 && timeInDecimal < 12) period = 'morning';
  else if (timeInDecimal >= 12 && timeInDecimal < 17) period = 'afternoon';
  else if (timeInDecimal >= 17 && timeInDecimal < 18) period = 'sunset';
  else period = 'night';

  // Live theme logic
  let gradient = '';
  let isDay = true;
  let celestialType: 'sun' | 'moon' = 'sun';
  let celestialOpacity = 1;
  let starsOpacity = 0;

  switch (period) {
    case 'morning':
      gradient = 'from-sky-300 to-gray-100';
      isDay = true;
      celestialType = 'sun';
      break;
    case 'afternoon':
      gradient = 'from-blue-200 to-gray-100';
      isDay = true;
      celestialType = 'sun';
      break;
    case 'sunset':
      gradient = 'from-orange-400 via-purple-500 to-indigo-900';
      isDay = true;
      celestialType = 'sun';
      break;
    case 'night':
      gradient = 'from-black via-[#0f172a] to-[#020617]';
      isDay = false;
      celestialType = 'moon';
      starsOpacity = 0;
      break;
  }

  // Calculate celestial position (arc)
  // Day: 6:00 to 18:00 (12 hours) - Peak at 12:00
  // Night: 18:00 to 6:00 (12 hours) - Peak at 00:00
  let x = 0;
  let y = 0;

  if (timeInDecimal >= 6 && timeInDecimal < 18) {
    celestialType = 'sun';
    const progress = (timeInDecimal - 6) / 12; // 0 to 1
    x = progress * 100;
    // Sun peak at 12:00 (progress 0.5) -> y = 50 (ở giữa)
    y = (1 - 4 * Math.pow(progress - 0.5, 2)) * 50;
    if (y < 0) y = 0;
    y = 100 - y; // Invert for CSS top
  } else {
    celestialType = 'moon';
    let progress = 0;
    if (timeInDecimal >= 18) {
      progress = (timeInDecimal - 18) / 12;
    } else {
      progress = (timeInDecimal + 6) / 12;
    }
    x = progress * 100;
    // Moon peak at 00:00 (progress 0.5) -> y = 90 (top: 10% - ở trên)
    y = (1 - 4 * Math.pow(progress - 0.5, 2)) * 90;
    if (y < 0) y = 0;
    y = 100 - y;
  }

  return {
    period,
    gradient,
    isDay,
    celestialType,
    celestialPosition: { x, y },
    celestialOpacity,
    starsOpacity,
  };
}

import { useState, useEffect, useCallback, useRef } from 'react';
import { useGameStore, PERKS } from './store/gameStore';
import { useLiveTheme } from './hooks/useLiveTheme';
import { ALL_LESSONS, CATEGORIES, Lesson, Quiz } from './data/lessons';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import SortVisualizer from './components/SortVisualizer';
import GraphVisualizer from './components/GraphVisualizer';
import PrefixSumVisualizer from './components/PrefixSumVisualizer';
import FrequencyVisualizer from './components/FrequencyVisualizer';
import SearchVisualizer from './components/SearchVisualizer';
import DragDropCode from './components/DragDropCode';
import LoadingScreen from './components/LoadingScreen';
import Onboarding from './components/Onboarding';
import MainMenu from './components/MainMenu';
import Roadmap from './components/Roadmap';
import { Code2, Trophy, Star, Zap, CheckCircle2, Play, ChevronRight, BookOpen, Brain, Terminal, Menu, X, HelpCircle, Lightbulb, Flame, ArrowLeft, Eye, Settings, Volume2, VolumeX, Calendar, Gift, GitBranch, Timer, RotateCcw, RotateCw, Check, Info, Code } from 'lucide-react';
import { audioManager } from './utils/audio';
import Editor from '@monaco-editor/react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

import { PerkSpin } from './components/PerkSpin';
import { PerkInventory } from './components/PerkInventory';
import { SkillTree } from './components/SkillTree';
import { JoJoSkillPlayer } from './components/effects/JoJoSkillPlayer';

type ViewState = 'loading' | 'onboarding' | 'menu' | 'roadmap' | 'lesson' | 'perks' | 'skillTree';

import { Header } from './components/Header';
import { TimeStopPlayer } from './components/TimeStopPlayer';
import { KingCrimsonPlayer } from './components/KingCrimsonPlayer';
import { ALL_SKILLS } from './data/skills';

declare global {
  interface Window {
    onYouTubeIframeAPIReady: () => void;
    YT: any;
  }
}

const LOADING_TIPS = [
  "C++ được phát triển bởi Bjarne Stroustrup tại Bell Labs.",
  "Dấu chấm phẩy (;) là bắt buộc sau mỗi câu lệnh trong C++.",
  "Hàm main() là điểm bắt đầu của mọi chương trình C++.",
  "Sử dụng 'endl' để xuống dòng và xóa bộ đệm (flush buffer).",
  "Biến 'int' dùng để lưu trữ số nguyên, 'double' dùng cho số thực.",
  "Mảng trong C++ luôn bắt đầu từ chỉ số 0.",
  "Đệ quy là khi một hàm tự gọi chính nó.",
  "Luôn giải phóng bộ nhớ động để tránh rò rỉ bộ nhớ.",
  "C++ là ngôn ngữ nền tảng của nhiều game engine nổi tiếng như Unreal Engine.",
  "Học C++ giúp bạn hiểu sâu hơn về cách máy tính hoạt động."
];

export default function App() {
  const {
    userName, level, exp, maxExp, rank, streak, combo,
    completedLessons, completedQuizzes, completedPractices,
    showLevelUp, newPerk, closeLevelUpModal, addExp,
    markLessonCompleted, markQuizCompleted, markPracticeCompleted, checkStreak, isLessonFullyCompleted,
    isMuted, musicVolume, sfxVolume, toggleMute, setMusicVolume, setSfxVolume,
    dailyQuests, claimQuestReward,
    avatars, selectedAvatar, unlockedAvatars, achievements, selectAvatar, claimAchievementReward,
    lastDailyRewardDate, claimDailyReward,
    spins,
    perks: ownedPerks, equippedPerks, toggleEquipPerk,
    setUserName, skillPoints, activatedSkills,
    isTimeStopSequenceActive, timeStopCooldown, setIsTimeStopSequenceActive, setTimeStopCooldown,
    isKingCrimsonActive, setIsKingCrimsonActive, kingCrimsonCooldown, setKingCrimsonCooldown,
    isGERActive, setIsGERActive, gerCooldown, setGerCooldown, gerTimeLeft, setGerTimeLeft,
    isTheHandActive, setIsTheHandActive, theHandCooldown, setTheHandCooldown, theHandTimeLeft, setTheHandTimeLeft,
    isMadeInHeavenActive, setIsMadeInHeavenActive, madeInHeavenTimeLeft, setMadeInHeavenTimeLeft, madeInHeavenCooldown, setMadeInHeavenCooldown,
    isTimeFrozen, setIsTimeFrozen,
    hasSkill, gameTime, setGameTime,
    themeMode
  } = useGameStore();

  const theme = useLiveTheme();

  // Migrate old default avatar to new default avatar
  useEffect(() => {
    if (selectedAvatar === "https://api.dicebear.com/7.x/avataaars/svg?seed=Guest" || selectedAvatar === "/assets/default.png") {
      selectAvatar("/assets/icon.jpg");
    }
    
    useGameStore.setState(state => {
      let updatedUnlocked = state.unlockedAvatars;
      let needsUpdate = false;
      
      if (state.unlockedAvatars.includes("https://api.dicebear.com/7.x/avataaars/svg?seed=Guest") || state.unlockedAvatars.includes("/assets/default.png")) {
        updatedUnlocked = state.unlockedAvatars.map(a => 
          (a === "https://api.dicebear.com/7.x/avataaars/svg?seed=Guest" || a === "/assets/default.png") ? "/assets/icon.jpg" : a
        );
        needsUpdate = true;
      }
      
      // Check if avatars array needs updating
      const correctAvatars = [
        { url: "/assets/icon.jpg", name: "Guest", price: 0 },
        { url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix", name: "Felix", price: 0 },
        { url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka", name: "Aneka", price: 100 },
        { url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Buddy", name: "Buddy", price: 200 },
        { url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Caleb", name: "Caleb", price: 300 },
        { url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Dusty", name: "Dusty", price: 400 },
        { url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Eden", name: "Eden", price: 500 },
      ];
      
      const isAvatarsCorrect = JSON.stringify(state.avatars) === JSON.stringify(correctAvatars);
      
      if (!isAvatarsCorrect) {
        needsUpdate = true;
      }
      
      if (!needsUpdate) {
        return state; // No changes needed, avoid re-render
      }
      
      // Force update the avatars array to ensure the persisted state doesn't keep the old one
      return {
        unlockedAvatars: updatedUnlocked,
        avatars: correctAvatars
      };
    });
  }, [selectedAvatar, selectAvatar, unlockedAvatars]);

  const [view, setView] = useState<ViewState>('loading');

  const isAnySkillActive = isTimeStopSequenceActive || isKingCrimsonActive || isGERActive || isTheHandActive || isMadeInHeavenActive || gerTimeLeft > 0 || theHandTimeLeft > 0;

  const [cycleTime, setCycleTime] = useState(0);

  useEffect(() => {
    let lastTime = Date.now();
    const interval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTime;
      lastTime = now;
      
      const gameSpeed = isMadeInHeavenActive ? 4 : 1;
      const cycleSpeed = isTimeFrozen ? 0 : (isMadeInHeavenActive ? 50 : 1);
      
      setGameTime(prev => prev + delta * gameSpeed);
      setCycleTime(prev => prev + delta * cycleSpeed);
    }, 100);
    return () => clearInterval(interval);
  }, [isMadeInHeavenActive, setGameTime]);

  // Day/night cycle: 5 minutes (300,000ms) for game mechanics, but theme follows themeMode
  const isLessonView = view === 'lesson';
  const isGameDay = (isLessonView && themeMode === 'light') ? true : ((isLessonView && themeMode === 'dark') ? false : theme.isDay);
  const isDay = isGameDay;
  const textColor = (isLessonView && themeMode === 'light') ? 'text-black' : ((isLessonView && themeMode === 'dark') ? 'text-white' : (isGameDay ? 'text-black' : 'text-white'));
  const bgColor = (isLessonView && themeMode === 'light') ? 'bg-white' : ((isLessonView && themeMode === 'dark') ? 'bg-black' : (isGameDay ? 'bg-gray-100' : 'bg-[#020617]'));
  const [activeLessonId, setActiveLessonId] = useState<string>(ALL_LESSONS[0].id);
  const [activeTab, setActiveTab] = useState<'theory' | 'quiz' | 'practice'>('theory');
  const [activePracticeId, setActivePracticeId] = useState<string | null>(null);

  const [bossHealth, setBossHealth] = useState(100);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showDailyReward, setShowDailyReward] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60 * 60); // 60 minutes

  const [showExplanation, setShowExplanation] = useState(false);
  const [showSimpleExplanation, setShowSimpleExplanation] = useState(false);
  const [showRunOutput, setShowRunOutput] = useState(false);
  
  // Stable handlers for skill effects to prevent re-triggering on re-renders
  const handleTimeStopStart = useCallback(() => {
    setIsTimeFrozen(true);
  }, []);
  const handleTimeStopEnd = useCallback(() => {
    setIsTimeFrozen(false);
    setIsTimeStopSequenceActive(false);
  }, [setIsTimeStopSequenceActive]);

  const handleKingCrimsonEnd = useCallback(() => setIsKingCrimsonActive(false), [setIsKingCrimsonActive]);
  const handleGEREnd = useCallback(() => setIsGERActive(false), [setIsGERActive]);
  const handleTheHandEnd = useCallback(() => setIsTheHandActive(false), [setIsTheHandActive]);
  const handleMadeInHeavenEnd = useCallback(() => {
    setIsMadeInHeavenActive(false);
  }, [setIsMadeInHeavenActive]);

  // Reset states when lesson changes
  useEffect(() => {
    setShowExplanation(false);
    setShowSimpleExplanation(false);
    setShowRunOutput(false);
    setActiveTab('theory');
    setActivePracticeId(null);
    setTimeLeft(60 * 60); // Reset timer to 60 minutes
  }, [activeLessonId]);

  // Timer logic
  useEffect(() => {
    if (view !== 'lesson' || isTimeFrozen) return;
    
    let lastTime = Date.now();
    let accumulated = 0;

    const timer = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTime;
      lastTime = now;

      const currentMadeInHeavenTimeLeft = useGameStore.getState().madeInHeavenTimeLeft;
      const speedMultiplier = currentMadeInHeavenTimeLeft > 0 ? 4 : 1; // 4x speed

      accumulated += delta * speedMultiplier;

      if (accumulated >= 1000) {
        const ticks = Math.floor(accumulated / 1000);
        accumulated -= ticks * 1000;

        setTimeLeft((prev) => {
          if (prev <= ticks) {
            alert("Hết thời gian cho bài học này! Vui lòng thử lại.");
            return 60 * 60;
          }
          return prev - ticks;
        });
      }
    }, 50);

    return () => clearInterval(timer);
  }, [view, activeLessonId, isTimeFrozen]);

  useEffect(() => {
    // Removed madeInHeavenTimeLeft check to allow the effect to play fully without cutting
  }, [madeInHeavenTimeLeft, isMadeInHeavenActive, setIsMadeInHeavenActive]);

  // Cooldown logic
  useEffect(() => {
    let lastTime = Date.now();
    let accumulated = 0;
    let accumulatedReal = 0;

    const interval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTime;
      lastTime = now;

      const state = useGameStore.getState();
      const speedMultiplier = state.madeInHeavenTimeLeft > 0 ? 4 : 1;
      
      accumulated += delta * speedMultiplier;
      accumulatedReal += delta;

      if (accumulated >= 1000) {
        const ticks = Math.floor(accumulated / 1000);
        accumulated -= ticks * 1000;

        if (state.timeStopCooldown > 0) state.setTimeStopCooldown(prev => Math.max(0, prev - ticks));
        if (state.kingCrimsonCooldown > 0) state.setKingCrimsonCooldown(prev => Math.max(0, prev - ticks));
        if (state.gerCooldown > 0) state.setGerCooldown(prev => Math.max(0, prev - ticks));
        if (state.theHandCooldown > 0) state.setTheHandCooldown(prev => Math.max(0, prev - ticks));
        if (state.hermitPurpleCooldown > 0) state.setHermitPurpleCooldown(prev => Math.max(0, prev - ticks));
        if (state.heavensDoorCooldown > 0) state.setHeavensDoorCooldown(prev => Math.max(0, prev - ticks));
      }

      if (accumulatedReal >= 1000) {
        const realTicks = Math.floor(accumulatedReal / 1000);
        accumulatedReal -= realTicks * 1000;

        if (state.madeInHeavenCooldown > 0) state.setMadeInHeavenCooldown(prev => Math.max(0, prev - realTicks));
        if (state.madeInHeavenTimeLeft > 0) {
          state.setMadeInHeavenTimeLeft(prev => {
            const next = Math.max(0, prev - realTicks);
            if (next === 0) state.setIsMadeInHeavenActive(false);
            return next;
          });
        }
        
        if (state.gerTimeLeft > 0) {
          state.setGerTimeLeft(prev => {
            const next = Math.max(0, prev - realTicks);
            if (next === 0) state.setIsGERActive(false);
            return next;
          });
        }
        
        if (state.theHandTimeLeft > 0) {
          state.setTheHandTimeLeft(prev => {
            const next = Math.max(0, prev - realTicks);
            if (next === 0) state.setIsTheHandActive(false);
            return next;
          });
        }
      }
    }, 50);

    return () => clearInterval(interval);
  }, []);

  const triggerSkill = (index: number) => {
    const state = useGameStore.getState();
    const skill = ALL_SKILLS[index];
    if (!skill || !state.activatedSkills.includes(skill.id)) return;

    const isAnySkillActive = state.isTimeStopSequenceActive || state.isKingCrimsonActive || state.isGERActive || state.isTheHandActive || state.isMadeInHeavenActive;
    if (isAnySkillActive) return;

    const isGodMode = state.userName === 'TMkingreal';
    
    // Skill 1: Time Stop
    if (index === 0 && (state.timeStopCooldown === 0 || isGodMode) && !state.isTimeStopSequenceActive) {
      audioManager.playSfx('click');
      state.setIsTimeStopSequenceActive(true);
      state.setTimeStopCooldown(120);
    }
    // Skill 3: King Crimson
    else if (index === 1 && (state.kingCrimsonCooldown === 0 || isGodMode) && !state.isKingCrimsonActive) {
      audioManager.playSfx('click');
      state.setIsKingCrimsonActive(true);
      state.setKingCrimsonCooldown(180);
    }
    // Skill 4: GER
    else if (index === 2 && (state.gerCooldown === 0 || isGodMode) && !state.isGERActive) {
      audioManager.playSfx('click');
      state.setIsGERActive(true);
      state.setGerTimeLeft(6);
      state.setGerCooldown(240);
    }
    // Skill 7: The Hand
    else if (index === 6 && (state.theHandCooldown === 0 || isGodMode) && !state.isTheHandActive) {
      audioManager.playSfx('click');
      state.setIsTheHandActive(true);
      state.setTheHandTimeLeft(3);
      state.setTheHandCooldown(120);
    }
    // Skill 8: Made in Heaven
    else if (index === 7 && (state.madeInHeavenCooldown === 0 || isGodMode) && !state.isMadeInHeavenActive) {
      audioManager.playSfx('click');
      state.setIsMadeInHeavenActive(true);
      state.setMadeInHeavenTimeLeft(120); // 2 minutes
      state.setMadeInHeavenCooldown(600);
    }
  };

  // Hotkey logic for skills in lesson view
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (view === 'loading' || view === 'onboarding') return;

      // Prevent triggering skills when typing in inputs or the code editor
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' || 
        target.tagName === 'TEXTAREA' || 
        target.isContentEditable ||
        target.closest('.monaco-editor')
      ) {
        return;
      }

      const keyMap: Record<string, number> = {
        'e': 0, 't': 1, 'y': 2, 'u': 6, 'p': 7,
        'E': 0, 'T': 1, 'Y': 2, 'U': 6, 'P': 7
      };

      if (e.key in keyMap) {
        triggerSkill(keyMap[e.key]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [view]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const activeLesson = ALL_LESSONS.find(l => l.id === activeLessonId) || ALL_LESSONS[0];

  const handleUnderstand = useCallback(() => {
    if (!completedLessons.includes(activeLesson.id)) {
      audioManager.playSfx('correct');
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
    markLessonCompleted(activeLesson.id);
    setActiveTab('quiz');
  }, [activeLesson.id, completedLessons, markLessonCompleted, setActiveTab]);

  // King Crimson effect: Skip Theory and Practice
  useEffect(() => {
    if (isKingCrimsonActive && view === 'lesson') {
      if (activeTab === 'theory') {
        handleUnderstand();
      } else if (activeTab === 'practice') {
        // Find current practice and mark as completed
        const lesson = ALL_LESSONS.find(l => l.id === activeLessonId);
        if (lesson && lesson.practices && lesson.practices.length > 0) {
          const allPractices = lesson.practices;
          const currentPractice = allPractices.find(p => p.id === activePracticeId);
          if (currentPractice && !completedPractices.includes(currentPractice.id)) {
            markPracticeCompleted(currentPractice.id);
            addExp(20);
            audioManager.playSfx('correct');
            
            // Auto-advance to next practice or finish lesson
            const currentIndex = allPractices.findIndex(p => p.id === currentPractice.id);
            if (currentIndex === 3 || currentIndex === allPractices.length - 1) {
              markLessonCompleted(lesson.id);
              setView('roadmap');
            } else {
              setActivePracticeId(allPractices[currentIndex + 1].id);
            }
          }
        }
      }
    }
  }, [isKingCrimsonActive, activeTab, view, activeLessonId, activePracticeId, completedPractices, handleUnderstand, markPracticeCompleted, addExp, markLessonCompleted, setView, setActivePracticeId]);

  // Reset simple explanation when lesson changes
  useEffect(() => {
    setShowSimpleExplanation(false);
  }, [activeLessonId]);

  const [showPerkModal, setShowPerkModal] = useState(false);

  useEffect(() => {
    const today = new Date().toDateString();
    if (lastDailyRewardDate !== today && view === 'menu') {
      setShowDailyReward(true);
    }
  }, [lastDailyRewardDate, view]);

  useEffect(() => {
    checkStreak();
    if (userName === 'TMkingreal') {
      const allLessonIds = ALL_LESSONS.map(l => l.id);
      const allQuizIds = ALL_LESSONS.flatMap(l => l.quizzes?.map(q => q.id) || []);
      const allPracticeIds = ALL_LESSONS.flatMap(l => l.practices?.map(p => p.id) || []);
      const allPerkIds = PERKS.map(p => p.id);
      const allSkillIds = ALL_SKILLS.map(s => s.id);

      const needsUpdate = 
        level < 100000000 || 
        skillPoints < 1000000 || 
        completedLessons.length < allLessonIds.length ||
        completedQuizzes.length < allQuizIds.length ||
        completedPractices.length < allPracticeIds.length ||
        ownedPerks.length < allPerkIds.length ||
        activatedSkills.length < allSkillIds.length ||
        timeStopCooldown > 0;

      if (needsUpdate) {
        useGameStore.setState({ 
          level: 100000000,
          exp: 999999999999,
          skillPoints: 1000000,
          spins: 100000000,
          rank: 'Diamond',
          completedLessons: allLessonIds,
          completedQuizzes: allQuizIds,
          completedPractices: allPracticeIds,
          perks: allPerkIds,
          unlockedSkills: allSkillIds,
          activatedSkills: allSkillIds,
          timeStopCooldown: 0,
          streak: 999
        });
      }
    }
  }, [checkStreak, userName, level, skillPoints, completedLessons, completedQuizzes, completedPractices, ownedPerks, activatedSkills, timeStopCooldown]);

  useEffect(() => {
    audioManager.updateMusicVolume(musicVolume);
  }, [musicVolume]);

  useEffect(() => {
    if (isMuted) {
      audioManager.stopMenuMusic();
      return;
    }
    
    if (view === 'menu' || view === 'roadmap') {
      audioManager.playMenuMusic();
    } else if (view === 'skillTree') {
      audioManager.playMusic('/audio/skilltree.mp3', 24);
    } else if (view === 'perks') {
      audioManager.playMusic('/audio/perk.mp3', 7);
    } else {
      audioManager.stopMenuMusic();
    }
  }, [isMuted, view]);

  useEffect(() => {
    if (showLevelUp) {
      audioManager.playSfx('levelUp');
    }
  }, [showLevelUp]);

  const handleNavigate = (newView: 'lesson' | 'roadmap' | 'perks') => {
    if (newView === 'lesson') {
      // Find the first uncompleted lesson
      const currentLessonIndex = ALL_LESSONS.findIndex(l => !isLessonFullyCompleted(l.id));
      const lessonToLoad = currentLessonIndex !== -1 ? ALL_LESSONS[currentLessonIndex] : ALL_LESSONS[ALL_LESSONS.length - 1];
      setActiveLessonId(lessonToLoad.id);
      setActiveTab('theory');
    }
    setView(newView);
  };

  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('button')) {
        audioManager.playSfx('click');
      }
    };
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, []);

  const renderContent = () => {
    if (view === 'loading') {
      return <LoadingScreen onComplete={() => setView(userName ? 'menu' : 'onboarding')} />;
    }

    if (view === 'onboarding') {
      return <Onboarding onComplete={() => setView('menu')} />;
    }

    if (view === 'menu') {
      return (
        <div className={cn("flex h-screen font-sans overflow-hidden flex-col text-white relative", isGameDay ? "day-mode" : "night-mode")}>
          <div 
            className="absolute inset-0 z-0 pointer-events-none"
            style={{ 
              backgroundImage: 'url(/assets/background.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }}
          />
          <Header />
          <div className="flex-1 flex overflow-hidden relative z-10">
            <MainMenu 
              onStart={() => {
                const currentLessonIndex = ALL_LESSONS.findIndex(l => !isLessonFullyCompleted(l.id));
                const currentLesson = currentLessonIndex !== -1 ? ALL_LESSONS[currentLessonIndex] : ALL_LESSONS[ALL_LESSONS.length - 1];
                setActiveLessonId(currentLesson.id);
                setActiveTab('theory');
                setView('lesson');
              }} 
              onRoadmap={() => setView('roadmap')}
              onPerks={() => setView('perks')}
              onSkillTree={() => setView('skillTree')}
            />
          </div>
        </div>
      );
    }

    if (view === 'roadmap') {
      return (
        <div className={cn("flex h-screen font-sans overflow-hidden flex-col text-white bg-transparent", isGameDay ? "day-mode" : "night-mode")}>
          <Header />
          <div className="flex-1 flex overflow-hidden">
            <Roadmap 
              onBack={() => setView('menu')} 
              onSelectLesson={(id) => {
                setActiveLessonId(id);
                setActiveTab('theory');
                setView('lesson');
              }} 
            />
          </div>
        </div>
      );
    }

    if (view === 'perks') {
      return (
        <div className={cn("flex h-screen font-sans overflow-hidden flex-col text-white bg-transparent", isGameDay ? "day-mode" : "night-mode")}>
          <Header />
          <div className="p-6 border-b border-gray-800 bg-gray-800/50 backdrop-blur-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setView('menu')} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
                <ArrowLeft size={24} />
              </button>
              <h1 className="text-2xl font-serif font-bold text-[#d4af37] flex items-center gap-2 tracking-widest uppercase">
                <Zap className="text-[#d4af37]" /> Perk System
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="px-4 py-2 bg-yellow-500/10 border border-yellow-500/30 rounded-xl flex items-center gap-2">
                <RotateCw className="w-4 h-4 text-yellow-500" />
                <span className="font-serif font-bold text-yellow-500">Spins: {spins}</span>
              </div>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            <div className="max-w-5xl mx-auto space-y-16">
              {/* Perk Inventory (Equipped + Collection) */}
              <PerkInventory />

              {/* Spin Section at the bottom */}
              <div className="pt-12 border-t border-white/5">
                <PerkSpin />
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (view === 'skillTree') {
      return (
        <div className={cn("flex h-screen font-sans overflow-hidden flex-col text-white bg-transparent", isGameDay ? "day-mode" : "night-mode")}>
          <Header />
          <div className="p-6 border-b border-gray-800 bg-gray-800/50 backdrop-blur-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setView('menu')} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
                <ArrowLeft size={24} />
              </button>
              <h1 className="text-2xl font-black flex items-center gap-2 text-white">
                <Zap className="text-emerald-500" /> Skill Tree
              </h1>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-8">
            <SkillTree onClose={() => setView('menu')} />
          </div>
        </div>
      );
    }

    return (
      <div className={cn(
        "flex h-screen font-sans overflow-hidden flex-col transition-all duration-1000 bg-transparent",
        isLessonView ? (isGameDay ? "text-gray-900" : "text-white") : "text-white",
        isGameDay ? "day-mode" : "night-mode",
        isTimeFrozen ? "grayscale contrast-125 brightness-75" : ""
      )}>
        <div className={cn(
          "fixed inset-0 z-[-1] transition-all duration-1000 bg-gradient-to-br",
          (isLessonView && themeMode === 'light') ? 'from-white to-white' : ((isLessonView && themeMode === 'dark') ? 'from-black to-black' : theme.gradient)
        )}>
          {/* Celestial Body (Sun/Moon) */}
          {(!isLessonView || themeMode === 'live') && (
            <div 
              className="absolute z-0 pointer-events-none"
              style={{ 
                left: `${theme.celestialPosition.x}%`, 
                top: `${theme.celestialPosition.y}%`,
                opacity: theme.celestialOpacity 
              }}
            >
              {theme.celestialType === 'sun' ? (
                <div className="relative">
                  <div className="w-24 h-24 bg-yellow-400 rounded-full blur-xl opacity-40 absolute inset-0 animate-pulse"></div>
                  <div className="w-24 h-24 bg-yellow-200 rounded-full shadow-[0_0_60px_rgba(250,204,21,0.7)] flex items-center justify-center">
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <div className="w-20 h-20 bg-blue-100 rounded-full blur-xl opacity-20 absolute inset-0 animate-pulse"></div>
                  <div className="w-20 h-20 bg-white rounded-full shadow-[0_0_50px_rgba(255,255,255,0.4)] flex items-center justify-center overflow-hidden">
                    {/* Crescent effect */}
                    <div className="absolute w-full h-full bg-white rounded-full"></div>
                    <div className="absolute w-full h-full bg-black/20 rounded-full -translate-x-4 -translate-y-2"></div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Stars for Night Theme - Removed as requested */}
        </div>
        
        <TimeStopPlayer 
          isActive={isTimeStopSequenceActive} 
          onStart={handleTimeStopStart}
          onEnd={handleTimeStopEnd} 
          startSeconds={1}
        />
        <KingCrimsonPlayer 
          isActive={isKingCrimsonActive} 
          onEnd={handleKingCrimsonEnd} 
        />

        {/* JoJo Skills Players */}
        <JoJoSkillPlayer 
          id="yt-ger"
          skillId="eff4"
          isActive={isGERActive}
          videoId="7zYk6nO2Xv0"
          duration={6000}
          overlayColor="rgba(255, 215, 0, 0.1)"
          onEffectEnd={handleGEREnd}
        />
        <JoJoSkillPlayer 
          id="yt-the-hand"
          skillId="spd2"
          isActive={isTheHandActive}
          videoId="0_u6c0f-y-o"
          duration={3000}
          overlayColor="rgba(0, 0, 255, 0.1)"
          onEffectEnd={handleTheHandEnd}
        />
        <JoJoSkillPlayer 
          id="yt-made-in-heaven"
          skillId="spd3"
          isActive={isMadeInHeavenActive}
          videoId="VpFMwXjKmE0"
          audioSrc="/audio/Acceleration.mp3"
          duration={120000}
          overlayColor="transparent"
          onEffectEnd={handleMadeInHeavenEnd}
        />

        <Header transparent={view === 'lesson'} isDay={isDay} />
        <div className="flex-1 flex overflow-hidden">
          {/* MAIN CONTENT FOR LESSON */}
          <div className="flex-1 flex flex-col overflow-hidden relative">
            {/* Top Navigation */}
            <div className="flex items-center justify-between border-b border-white/10 bg-black/20 backdrop-blur-sm px-4">
              <div className="flex items-center gap-4">
                <button onClick={() => setView('menu')} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
                  <ArrowLeft size={20} />
                </button>
                <div className="flex overflow-x-auto">
                  <button
                    data-tab="theory"
                    onClick={() => setActiveTab('theory')}
                    className={cn("px-6 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors", activeTab === 'theory' ? "border-emerald-500 text-emerald-400" : "border-transparent text-gray-400 hover:text-gray-200")}
                  >
                    <BookOpen size={16} /> Lý thuyết
                  </button>
                  <button
                    data-tab="quiz"
                    onClick={() => setActiveTab('quiz')}
                    className={cn("px-6 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors", activeTab === 'quiz' ? "border-emerald-500 text-emerald-400" : "border-transparent text-gray-400 hover:text-gray-200")}
                  >
                    <Brain size={16} /> Trắc nghiệm
                  </button>
                  <button
                    data-tab="practice"
                    onClick={() => setActiveTab('practice')}
                    className={cn("px-6 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors", activeTab === 'practice' ? "border-emerald-500 text-emerald-400" : "border-transparent text-gray-400 hover:text-gray-200")}
                  >
                    <Terminal size={16} /> Thực hành
                  </button>
                  <button
                    data-tab="skillTree"
                    onClick={() => setActiveTab('skillTree')}
                    className={cn("px-6 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors", activeTab === 'skillTree' ? "border-emerald-500 text-emerald-400" : "border-transparent text-gray-400 hover:text-gray-200")}
                  >
                    <GitBranch size={16} /> Skill Tree
                  </button>
                </div>
              </div>
              <div className="hidden md:flex items-center gap-4 font-bold">
                <div className={cn(
                  "flex items-center gap-3 px-5 py-2.5 rounded-xl font-mono text-2xl transition-all duration-300 border-2",
                  isTimeFrozen ? "text-cyan-400 border-cyan-500 bg-cyan-900/40 shadow-[0_0_50px_rgba(34,211,238,0.8)] scale-[1.6] z-[10000] rotate-0" :
                  madeInHeavenTimeLeft > 0 ? "text-yellow-400 border-yellow-500 bg-yellow-900/40 shadow-[0_0_30px_rgba(250,204,21,0.6)]" :
                  timeLeft <= 300 ? "bg-red-900/30 border-red-500 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.4)] animate-pulse" : "bg-gray-800 border-gray-600 text-gray-100 shadow-lg"
                )}>
                  <Timer size={28} className={timeLeft <= 300 && !isTimeFrozen ? "animate-bounce" : isTimeFrozen ? "animate-none" : ""} />
                  <span className={isTimeFrozen ? "animate-none" : ""}>{formatTime(timeLeft)}</span>
                  {madeInHeavenTimeLeft > 0 && (
                    <span className="text-sm font-black text-yellow-300 bg-yellow-600/50 px-2 py-0.5 rounded-md ml-1 animate-pulse">
                      x4
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-blue-400 text-lg bg-blue-900/20 px-4 py-2 rounded-xl border border-blue-500/30 shadow-lg"><Zap size={20}/> x{combo}</div>
              </div>
            </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-8">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-3xl font-bold text-white mb-2">{activeLesson.title}</h1>
              <div className="text-emerald-500 text-sm font-mono mb-8">{activeLesson.category}</div>

              {activeTab === 'theory' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                  {activeLesson.content.story && (
                    <div className="bg-indigo-900/30 border border-indigo-500/30 rounded-xl p-6 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                      <h3 className="text-lg font-bold text-indigo-400 mb-2 flex items-center gap-2">
                        <BookOpen size={20} /> Câu chuyện thuật toán
                      </h3>
                      <p className="text-indigo-200 leading-relaxed italic">
                        "{activeLesson.content.story}"
                      </p>
                    </div>
                  )}

                  <Section title="Cách làm" content={activeLesson.content.concept} isDay={isDay} />
                  <Section title="Ý tưởng" content={activeLesson.content.idea} isDay={isDay} />
                  <Section title="Ví dụ minh họa" content={activeLesson.content.example} isCode isDay={isDay} />
                  
                  {activeLesson.category === 'SORT' && <SortVisualizer />}
                  {activeLesson.category === 'GRAPH' && <GraphVisualizer />}
                  {activeLesson.category === 'PREFIX SUM' && <PrefixSumVisualizer />}
                  {activeLesson.category === 'FREQUENCY' && <FrequencyVisualizer />}
                  {activeLesson.category === 'SEARCH' && <SearchVisualizer />}

                  {activeLesson.content.examplePractice && (
                    <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-2xl p-6 mt-8">
                      <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <Terminal size={24} className="text-emerald-500" /> Thử thách ví dụ
                      </h3>
                      <p className="text-gray-300 mb-6">{activeLesson.content.examplePractice.description}</p>
                      <button
                        onClick={() => {
                          if (activeLesson.content.examplePractice) {
                            setActivePracticeId(activeLesson.content.examplePractice.id);
                            setActiveTab('practice');
                          }
                        }}
                        className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-900/20 flex items-center gap-2"
                      >
                        <Play size={18} /> Làm bài ví dụ ngay
                      </button>
                    </div>
                  )}

                  {activeLesson.content.examples && activeLesson.content.examples.length > 0 ? (
                    <div className="space-y-8">
                      {activeLesson.content.examples.map((ex, idx) => (
                        <div key={idx} className="bg-gray-900/50 rounded-2xl p-6 border border-gray-800 hover:border-emerald-500/30 transition-all">
                          <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                            <Code2 size={22} className="text-emerald-500" /> {ex.title}
                          </h3>
                          <p className="text-gray-400 mb-4 text-sm leading-relaxed">
                            {ex.description}
                          </p>
                          <div className="rounded-xl overflow-hidden border border-gray-800 mb-4">
                            <Editor
                              height="250px"
                              defaultLanguage="cpp"
                              theme={isDay ? "light" : "vs-dark"}
                              value={ex.code}
                              options={{ 
                                readOnly: false, 
                                minimap: { enabled: false }, 
                                fontSize: 14,
                                scrollBeyondLastLine: false,
                                automaticLayout: true
                              }}
                            />
                          </div>
                          <div className="flex flex-col gap-4">
                            <button
                              onClick={() => {
                                const outputId = `output-${activeLesson.id}-${idx}`;
                                const el = document.getElementById(outputId);
                                if (el) el.classList.remove('hidden');
                                confetti({
                                  particleCount: 30,
                                  spread: 40,
                                  origin: { y: 0.8 }
                                });
                              }}
                              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 active:scale-95"
                            >
                              <Play size={18} /> Chạy thử ví dụ {idx + 1}
                            </button>
                            
                            <div id={`output-${activeLesson.id}-${idx}`} className="hidden">
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-black rounded-xl p-4 border border-emerald-500/30">
                              <h4 className="text-emerald-400 font-bold mb-2 flex items-center gap-2 text-xs uppercase tracking-wider">
                                <Terminal size={14} /> Console Output
                              </h4>
                              <pre className="text-emerald-100 font-mono text-sm whitespace-pre-wrap">
                                {ex.output || "Program finished with exit code 0"}
                              </pre>
                            </motion.div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div>
                    <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                      <Code2 size={20} className="text-emerald-500" /> Code C++ mẫu
                    </h3>
                    <div className="rounded-xl overflow-hidden border border-gray-800">
                      <Editor
                        height="300px"
                        defaultLanguage="cpp"
                        theme={isDay ? "light" : "vs-dark"}
                        value={activeLesson.content.code}
                        options={{ readOnly: true, minimap: { enabled: false }, fontSize: 14 }}
                      />
                    </div>
                    {activeLesson.content.output && (
                      <div className="mt-4">
                        {!showRunOutput ? (
                          <button
                            onClick={() => {
                              setShowRunOutput(true);
                              confetti({
                                particleCount: 30,
                                spread: 40,
                                origin: { y: 0.8 }
                              });
                            }}
                            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20"
                          >
                            <Play size={18} /> Chạy thử Code
                          </button>
                        ) : (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-gray-900 rounded-xl p-4 border border-gray-800">
                            <h4 className="text-emerald-400 font-bold mb-2 flex items-center gap-2">
                              <Terminal size={16} /> Kết quả (Output)
                            </h4>
                            <pre className="text-white font-mono text-sm whitespace-pre-wrap">{activeLesson.content.output}</pre>
                          </motion.div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {!showExplanation ? (
                  <button 
                    onClick={() => setShowExplanation(true)}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/20"
                  >
                    <Lightbulb size={18} /> Giải thích code
                  </button>
                ) : (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                    <Section title="Giải thích code" content={activeLesson.content.explanation} isDay={isDay} />
                    
                    {activeLesson.content.lineByLineExplanation && (
                      <div className="mt-8">
                        <h3 className="text-2xl font-bold text-white mb-6">Giải thích từng dòng</h3>
                        <div className="space-y-4">
                          {activeLesson.content.lineByLineExplanation.map((exp, idx) => (
                            <div key={idx} className="bg-emerald-950/30 border border-emerald-500/20 p-4 rounded-xl flex gap-4 items-start">
                              <code className="text-emerald-300 font-mono text-sm bg-emerald-950/50 px-2 py-1 rounded whitespace-nowrap">
                                {exp.code.split('(')[0]}
                                {exp.code.includes('(') && (
                                  <span className="text-sky-400">({exp.code.split('(')[1]}</span>
                                )}
                              </code>
                              <p className="text-emerald-50 text-base leading-relaxed">{exp.explanation}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeLesson.content.variantSolutions && (
                      <div className="mt-8">
                        <h3 className="text-2xl font-bold text-white mb-6">Các cách giải biến thể</h3>
                        <div className="space-y-4">
                          {activeLesson.content.variantSolutions.map((sol, idx) => (
                            <div key={idx} className="bg-indigo-950/30 border border-indigo-500/20 p-6 rounded-xl">
                              <h4 className="font-bold text-indigo-300 text-lg mb-2">{sol.title}</h4>
                              <p className="text-emerald-50 text-base leading-relaxed mb-4">{sol.explanation}</p>
                              <pre className="bg-black p-4 rounded-lg text-sm text-emerald-300 font-mono overflow-x-auto">{sol.code}</pre>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {activeLesson.content.simpleExplanation && (
                      <div className="mt-4">
                        {!showSimpleExplanation ? (
                          <button 
                            onClick={() => setShowSimpleExplanation(true)}
                            className="text-sm flex items-center gap-2 text-gray-400 hover:text-emerald-400 transition-colors border border-gray-700 hover:border-emerald-500/50 rounded-lg px-4 py-2"
                          >
                            <HelpCircle size={16} /> Tôi chưa hiểu lắm...
                          </button>
                        ) : (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }} 
                            animate={{ opacity: 1, height: 'auto' }} 
                            className="bg-emerald-900/20 border border-emerald-500/30 rounded-xl p-5"
                          >
                            <h4 className="text-emerald-400 font-bold mb-2 flex items-center gap-2">
                              <Lightbulb size={18} /> Giải thích đơn giản
                            </h4>
                            <p className="text-emerald-100/80 leading-relaxed">
                              {activeLesson.content.simpleExplanation}
                            </p>
                          </motion.div>
                        )}
                      </div>
                    )}

                    <Section title="Khi nào sử dụng?" content={activeLesson.content.whenToUse} isDay={isDay} />
                    <Section title="Lỗi thường gặp" content={activeLesson.content.commonMistakes} className="text-red-400" isDay={isDay} />
                    
                    {activeLesson.content.quickTips && (
                      <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-xl p-5 mb-8">
                        <h4 className="text-yellow-500 font-bold mb-2 flex items-center gap-2">
                          <Zap size={18} /> Mẹo nhớ nhanh (Memory Trick)
                        </h4>
                        <p className="text-yellow-200/80 leading-relaxed">
                          {activeLesson.content.quickTips}
                        </p>
                      </div>
                    )}

                    <button 
                      onClick={() => {
                        if (activeLesson.content.examplePractice) {
                          setActivePracticeId(activeLesson.content.examplePractice.id);
                        }
                        setActiveTab('practice');
                      }}
                      className="w-full mt-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/50 text-lg"
                    >
                      <Terminal size={24} /> Làm bài ví dụ ngay!
                    </button>
                  </motion.div>
                )}

                <div className="pt-8 flex justify-center">
                  <button
                    onClick={handleUnderstand}
                    disabled={completedLessons.includes(activeLesson.id)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-full font-bold text-lg flex items-center gap-2 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {completedLessons.includes(activeLesson.id) ? (
                      <><CheckCircle2 /> Đã hoàn thành</>
                    ) : (
                      <><Zap /> Tôi đã hiểu (+10 EXP)</>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'quiz' && (
              <QuizSection lesson={activeLesson} isDay={isDay} />
            )}

            {activeTab === 'practice' && (
              <PracticeSection 
                lesson={activeLesson} 
                activePracticeId={activePracticeId} 
                setActivePracticeId={setActivePracticeId} 
                onBackToRoadmap={() => setView('roadmap')}
                bossHealth={bossHealth}
                setBossHealth={setBossHealth}
                isDay={isDay}
              />
            )}
            {activeTab === 'skillTree' && (
              <SkillTree onClose={() => setActiveTab('theory')} />
            )}
          </div>

          {/* Skill Bar - Persistent across views once unlocked */}
          <AnimatePresence>
            {view !== 'loading' && view !== 'onboarding' && (
              <motion.div 
                initial={{ opacity: 0, y: -50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                className="fixed top-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-3 bg-black/40 backdrop-blur-md p-3 rounded-2xl border border-white/10"
              >
                {ALL_SKILLS.map((skill, index) => {
                  if (!hasSkill(skill.id)) return null;
                  
                  // Only show active skills in the bar
                  const activeSkillIndices = [0, 1, 2, 6, 7]; // Indices of active skills in ALL_SKILLS
                  if (!activeSkillIndices.includes(index)) return null;

                  // Map skill index to its state and cooldown
                  const skillStateMap: Record<number, { cooldown: number, max: number, active: boolean, key: string }> = {
                    0: { cooldown: timeStopCooldown, max: 120, active: isTimeStopSequenceActive || isTimeFrozen, key: 'E' },
                    1: { cooldown: kingCrimsonCooldown, max: 180, active: isKingCrimsonActive, key: 'T' },
                    2: { cooldown: gerCooldown, max: 300, active: isGERActive, key: 'Y' },
                    6: { cooldown: theHandCooldown, max: 120, active: isTheHandActive, key: 'U' },
                    7: { cooldown: madeInHeavenCooldown, max: 600, active: isMadeInHeavenActive || madeInHeavenTimeLeft > 0, key: 'P' }
                  };

                  const { cooldown, max, active: isActive, key: hotkey } = skillStateMap[index];
                  const isCooldown = cooldown > 0 && userName !== 'TMkingreal';
                  const progress = 1 - (cooldown / max);

                  return (
                    <motion.div 
                      key={skill.id} 
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      animate={{ 
                        scale: isActive ? 1.2 : 1,
                        borderColor: isActive ? "rgba(52, 211, 153, 1)" : isCooldown ? "rgba(239, 68, 68, 1)" : "rgba(55, 65, 81, 1)",
                        boxShadow: isActive ? "0 0 20px rgba(52, 211, 153, 0.5)" : "none"
                      }}
                      className={cn(
                        "relative w-16 h-16 rounded-2xl border-2 flex flex-col items-center justify-center cursor-pointer overflow-hidden shadow-xl transition-all duration-300",
                        isCooldown ? "bg-gray-900/50" : 
                        isActive ? "bg-emerald-900/50" :
                        "bg-gray-800 hover:bg-gray-700"
                      )}
                      onClick={() => {
                        if ((cooldown === 0 || userName === 'TMkingreal') && !isActive) {
                          triggerSkill(index);
                        }
                      }}
                      title={`${skill.name} (${hotkey})`}
                    >
                      {/* Active Pulse Effect */}
                      {isActive && (
                        <motion.div 
                          className="absolute inset-0 bg-emerald-500/20"
                          animate={{ opacity: [0.3, 0.6, 0.3] }}
                          transition={{ duration: 1, repeat: Infinity }}
                        />
                      )}

                      {/* x4 icon for Acceleration */}
                      {isActive && index === 7 && (
                        <div className="absolute top-1 right-1 text-yellow-400 font-black text-xs z-30">x4</div>
                      )}

                      {/* Cooldown Progress Bar */}
                      {isCooldown && (
                        <div className="absolute bottom-0 left-0 w-full h-1.5 bg-gray-900">
                          <motion.div 
                            className="h-full bg-red-500"
                            initial={{ width: `${progress * 100}%` }}
                            animate={{ width: `${progress * 100}%` }}
                            transition={{ duration: 0.5 }}
                          />
                        </div>
                      )}

                      <span className="text-xl font-black relative z-10 leading-none text-white">{hotkey}</span>
                      <span className="text-[9px] font-bold uppercase opacity-70 relative z-10 truncate w-full px-1 text-center text-gray-300">
                        {skill.name.split(' ')[0]}
                      </span>
                      {isCooldown && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-20 font-mono text-lg font-bold text-white">
                          {cooldown}s
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>

      {/* LEVEL UP MODAL */}
      <AnimatePresence>
        {showLevelUp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              className="bg-[#161b22] border border-emerald-500/30 p-8 rounded-2xl shadow-2xl shadow-emerald-500/20 max-w-sm w-full text-center"
            >
              <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trophy size={48} className="text-emerald-400" />
              </div>
              <h2 className="text-3xl font-black text-white mb-2">LEVEL UP!</h2>
              <p className="text-gray-400 mb-6">Bạn đã đạt Cấp độ {level}</p>
              
              {newPerk && (
                <div className="bg-gray-800 rounded-xl p-4 mb-8 border border-gray-700">
                  <div className="text-xs font-bold text-yellow-500 uppercase mb-2">Perk mới nhận được</div>
                  <div className="text-lg font-bold text-white flex items-center justify-center gap-2">
                    <Zap className="text-yellow-500" /> {newPerk}
                  </div>
                </div>
              )}

              <button
                onClick={closeLevelUpModal}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-colors"
              >
                Tiếp tục chiến đấu
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDailyReward && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              className="bg-gradient-to-br from-indigo-600 to-purple-700 p-8 rounded-3xl border-4 border-white/20 shadow-[0_0_50px_rgba(99,102,241,0.5)] text-center max-w-sm w-full relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
              <div className="relative z-10">
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <Gift size={48} className="text-white animate-bounce" />
                </div>
                <h2 className="text-3xl font-black text-white mb-2">Quà hàng ngày!</h2>
                <p className="text-indigo-100 mb-8">Chào mừng bạn đã trở lại! Đây là món quà nhỏ dành cho bạn hôm nay.</p>
                
                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
                    <div className="text-2xl font-black text-white">+50</div>
                    <div className="text-[10px] font-bold text-indigo-200 uppercase">EXP</div>
                  </div>
                  <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
                    <div className="text-2xl font-black text-white">+1</div>
                    <div className="text-[10px] font-bold text-indigo-200 uppercase">Lượt quay</div>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    claimDailyReward();
                    setShowDailyReward(false);
                    audioManager.playSfx('correct');
                    confetti({
                      particleCount: 150,
                      spread: 100,
                      origin: { y: 0.6 }
                    });
                  }}
                  className="w-full py-4 bg-white text-indigo-600 font-black rounded-2xl shadow-xl hover:bg-indigo-50 transition-colors transform active:scale-95"
                >
                  NHẬN QUÀ NGAY
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  </div>
);
}

function Section({ title, content, isCode, className, isDay }: { title: string, content: string, isCode?: boolean, className?: string, isDay?: boolean }) {
  if (!content) return null;
  return (
    <div>
      <h3 className={cn("text-lg font-bold mb-2", isDay ? "text-gray-900" : "text-white")}>{title}</h3>
      {isCode ? (
        <pre className={cn(
          "p-4 rounded-xl text-sm font-mono overflow-x-auto border transition-colors duration-1000",
          isDay 
            ? "bg-white text-gray-800 border-gray-200 shadow-sm" 
            : "bg-gray-800 text-gray-300 border-gray-700"
        )}>
          {content}
        </pre>
      ) : (
        <div className={cn(
          "leading-relaxed whitespace-pre-wrap transition-colors duration-1000", 
          isDay ? "text-gray-700" : "text-gray-400",
          className
        )}>
          {content}
        </div>
      )}
    </div>
  );
}

function QuizSection({ lesson, isDay }: { lesson: Lesson, isDay: boolean }) {
  const { 
    addExp, markQuizCompleted, completedQuizzes, equippedPerks, combo,
    isKingCrimsonActive, setIsKingCrimsonActive,
    isGERActive, setIsGERActive,
    isTheHandActive, setIsTheHandActive,
    madeInHeavenTimeLeft
  } = useGameStore();

  const [sessionQuizzes, setSessionQuizzes] = useState<Quiz[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [disabledOptions, setDisabledOptions] = useState<Record<string, number[]>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);

  // Saved state for King Crimson
  const savedStateRef = useRef<{
    currentIdx: number;
    answers: Record<string, number>;
    submitted: Record<string, boolean>;
    score: number;
  } | null>(null);
  
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize session quizzes
  const initSession = useCallback(() => {
    if (!lesson.quizzes || lesson.quizzes.length === 0) return;

    // Shuffle and pick 10 (or all if less than 10)
    const shuffled = [...lesson.quizzes].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 10);

    // Sort by difficulty: Easy -> Medium -> Hard
    const difficultyOrder: Record<string, number> = { 'Easy': 0, 'Medium': 1, 'Hard': 2 };
    selected.sort((a, b) => (difficultyOrder[a.difficulty] || 0) - (difficultyOrder[b.difficulty] || 0));

    setSessionQuizzes(selected);
    setCurrentIdx(0);
    setAnswers({});
    setSubmitted({});
    setDisabledOptions({});
    setShowSummary(false);
    setScore(0);
    setFeedback(null);
  }, [lesson.quizzes]);

  useEffect(() => {
    initSession();
  }, [initSession]);

  // The Hand effect: Remove two wrong options
  useEffect(() => {
    if (isTheHandActive && sessionQuizzes.length > 0) {
      const currentQuiz = sessionQuizzes[currentIdx];
      if (currentQuiz && currentQuiz.options && !disabledOptions[currentQuiz.id]) {
        const wrongIndices = currentQuiz.options
          .map((_, i) => i)
          .filter(i => i !== currentQuiz.answerIndex);
        
        const toDisable = wrongIndices.sort(() => Math.random() - 0.5).slice(0, 2);
        setDisabledOptions(prev => ({ ...prev, [currentQuiz.id]: toDisable }));
        audioManager.playSfx('click');
      }
    }
  }, [isTheHandActive, sessionQuizzes, currentIdx]);

  // King Crimson effect: Save state and allow testing
  useEffect(() => {
    if (isKingCrimsonActive) {
      // Save current state when skill activates
      if (!savedStateRef.current) {
        savedStateRef.current = {
          currentIdx,
          answers: { ...answers },
          submitted: { ...submitted },
          score
        };
      }
    } else {
      // Restore state when skill expires
      if (savedStateRef.current) {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setCurrentIdx(savedStateRef.current.currentIdx);
        setAnswers(savedStateRef.current.answers);
        setSubmitted(savedStateRef.current.submitted);
        setScore(savedStateRef.current.score);
        setFeedback(null);
        setShowSummary(false);
        savedStateRef.current = null;
      }
    }
  }, [isKingCrimsonActive]);

  if (!lesson.quizzes || lesson.quizzes.length === 0) {
    return <div className="text-center text-gray-500 py-12">Chưa có quiz cho bài học này.</div>;
  }

  if (showSummary) {
    const isPerfect = score === sessionQuizzes.length;
    return (
      <div className="text-center py-12">
        <motion.div 
          initial={{ scale: 0 }} 
          animate={{ scale: 1 }}
          className={`w-24 h-24 ${isPerfect ? 'bg-emerald-500/20 border-emerald-500' : 'bg-blue-500/20 border-blue-500'} rounded-full flex items-center justify-center mx-auto mb-6 border-2`}
        >
          {isPerfect ? <Trophy size={48} className="text-emerald-400" /> : <CheckCircle2 size={48} className="text-blue-400" />}
        </motion.div>
        <h2 className="text-3xl font-bold text-white mb-2">Kết quả: {score}/{sessionQuizzes.length}</h2>
        <p className="text-gray-400 mb-8">
          {isPerfect ? "Tuyệt vời! Bạn đã nắm vững kiến thức này." : "Khá lắm! Hãy luyện tập thêm để đạt điểm tuyệt đối nhé."}
        </p>
        <div className="flex justify-center gap-4">
          <button
            onClick={initSession}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
          >
            <RotateCcw size={18} /> Làm lại (Random mới)
          </button>
          <button
            onClick={() => {
              const app = document.querySelector('button[data-tab="practice"]') as HTMLButtonElement;
              if (app) app.click();
            }}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
          >
            <Terminal size={18} /> Tiếp tục thực hành
          </button>
        </div>
      </div>
    );
  }

  const quiz = sessionQuizzes[currentIdx];
  if (!quiz) return null;

  const handleAnswer = (quizId: string, optionIndex: number) => {
    if (submitted[quizId]) return;
    setAnswers(prev => ({ ...prev, [quizId]: optionIndex }));
  };

  const handleSubmit = (quizId: string, correctIndex: number) => {
    if (submitted[quizId]) return;
    let isCorrect = answers[quizId] === correctIndex;
    
    // GER effect: Nullify wrong answer
    if (!isCorrect && isGERActive) {
      isCorrect = true;
      setAnswers(prev => ({ ...prev, [quizId]: correctIndex }));
      audioManager.playSfx('correct');
    }

    setSubmitted(prev => ({ ...prev, [quizId]: true }));
    setFeedback(isCorrect ? 'correct' : 'incorrect');
    
    if (isCorrect) {
      setScore(prev => prev + 1);
      audioManager.playSfx('correct');
      
      if (!isKingCrimsonActive) {
        let expGain = 10; 
        if (equippedPerks.includes("p1")) expGain *= 2; 
        addExp(expGain);
      }
      
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.7 }
      });
      
      // Auto-advance on correct after a short delay
      timeoutRef.current = setTimeout(() => {
        if (!isKingCrimsonActive) markQuizCompleted(quizId, true);
        if (currentIdx < sessionQuizzes.length - 1) {
          setCurrentIdx(prev => prev + 1);
          setFeedback(null);
        } else {
          setShowSummary(true);
        }
      }, 1500);
    } else {
      audioManager.playSfx('error');
      if (!isKingCrimsonActive && equippedPerks.includes("p4")) addExp(5);
      
      // On incorrect, we wait for user to click "Next" to see the explanation
      // Unless King Crimson is active, then we auto-advance
      if (isKingCrimsonActive) {
        timeoutRef.current = setTimeout(() => {
          if (currentIdx < sessionQuizzes.length - 1) {
            setCurrentIdx(prev => prev + 1);
            setFeedback(null);
          } else {
            setShowSummary(true);
          }
        }, 3000); // Give them 3 seconds to read the explanation
      }
    }
  };

  const nextQuestion = () => {
    const quizId = sessionQuizzes[currentIdx].id;
    if (!isKingCrimsonActive) markQuizCompleted(quizId, feedback === 'correct');
    if (currentIdx < sessionQuizzes.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setFeedback(null);
    } else {
      setShowSummary(true);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex justify-between items-center">
        <button
          onClick={() => {
            const app = document.querySelector('button[data-tab="theory"]') as HTMLButtonElement;
            if (app) app.click();
          }}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm font-bold"
        >
          <ArrowLeft size={16} /> Quay lại Lý thuyết
        </button>
        <div className="flex items-center gap-4">
          <div className="text-xs font-bold px-3 py-1 bg-gray-800 rounded-full border border-gray-700 text-gray-400">
            Độ khó: <span className={
              quiz.difficulty === 'Easy' ? 'text-emerald-400' : 
              quiz.difficulty === 'Medium' ? 'text-yellow-400' : 'text-rose-400'
            }>{quiz.difficulty}</span>
          </div>
          <div className="text-xs font-bold px-3 py-1 bg-gray-800 rounded-full border border-gray-700 text-gray-400">
            Điểm: <span className="text-white">{score}</span>
          </div>
        </div>
      </div>

      <div className="text-sm text-gray-400 mb-4 font-bold">
        Câu hỏi {currentIdx + 1} / {sessionQuizzes.length}
        <div className="h-2 bg-gray-800 rounded-full mt-2 overflow-hidden">
          <div 
            className="h-full bg-indigo-500 transition-all duration-500"
            style={{ width: `${((currentIdx + 1) / sessionQuizzes.length) * 100}%` }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={quiz.id}
          initial={{ opacity: 0, x: 20 }}
          animate={feedback === 'incorrect' ? {
            opacity: 1,
            x: [0, -10, 10, -10, 10, 0],
            transition: { duration: 0.4 }
          } : {
            opacity: 1,
            x: 0
          }}
          exit={{ opacity: 0, x: -20 }}
          className={cn(
            "backdrop-blur-sm border rounded-2xl p-8 transition-all duration-1000",
            isDay ? "bg-white/60 border-gray-200 shadow-xl" : "bg-black/40 border-gray-700",
            feedback === 'correct' ? 'border-emerald-500/50 bg-emerald-500/5' : 
            feedback === 'incorrect' ? 'border-rose-500/50 bg-rose-500/5' : ''
          )}
        >
          <div className="relative">
            {feedback === 'incorrect' && (
              <motion.div 
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="absolute -top-4 -right-4 bg-rose-500 text-white p-2 rounded-full shadow-lg z-10"
              >
                <X size={24} />
              </motion.div>
            )}
            {feedback === 'correct' && (
              <motion.div 
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="absolute -top-4 -right-4 bg-emerald-500 text-white p-2 rounded-full shadow-lg z-10"
              >
                <Check size={24} />
              </motion.div>
            )}

            <h3 className={cn("text-xl font-bold mb-6 leading-relaxed transition-colors duration-1000", isDay ? "text-gray-900" : "text-white")}>{quiz.question}</h3>
            
            {quiz.codeSnippet && (
              <div className={cn("mb-6 rounded-xl overflow-hidden border transition-colors duration-1000", isDay ? "border-gray-200 bg-white" : "border-gray-700 bg-gray-900/80")}>
                <div className={cn("px-4 py-2 border-b flex items-center justify-between transition-colors duration-1000", isDay ? "bg-gray-50 border-gray-200" : "bg-gray-800 border-gray-700")}>
                  <span className={cn("text-xs font-mono transition-colors duration-1000", isDay ? "text-gray-500" : "text-gray-400")}>C++ Code Snippet</span>
                  <Code size={14} className={isDay ? "text-gray-400" : "text-gray-500"} />
                </div>
                <pre className={cn("p-4 text-sm font-mono overflow-x-auto transition-colors duration-1000", isDay ? "text-indigo-600" : "text-indigo-300")}>
                  <code>{quiz.codeSnippet}</code>
                </pre>
              </div>
            )}

            <div className="grid gap-3">
              {quiz.options.map((option, i) => {
                const isSelected = answers[quiz.id] === i;
                const isCorrect = i === quiz.answerIndex;
                const isSubmitted = submitted[quiz.id];
                const isDisabled = disabledOptions[quiz.id]?.includes(i);

                let buttonClass = "w-full p-4 rounded-xl text-left font-medium transition-all flex items-center justify-between border-2 ";
                
                if (isDisabled) {
                  buttonClass += isDay ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed opacity-50" : "bg-gray-900/50 border-gray-800 text-gray-600 cursor-not-allowed opacity-50";
                } else if (isSubmitted) {
                  if (isCorrect) {
                    buttonClass += "bg-emerald-500/20 border-emerald-500 text-emerald-600";
                  } else if (isSelected) {
                    buttonClass += "bg-rose-500/20 border-rose-500 text-rose-600";
                  } else {
                    buttonClass += isDay ? "bg-gray-50 border-gray-200 text-gray-400" : "bg-gray-800/50 border-gray-700 text-gray-500";
                  }
                } else {
                  buttonClass += isSelected 
                    ? "bg-indigo-500/20 border-indigo-500 text-indigo-600" 
                    : isDay 
                      ? "bg-white border-gray-200 text-gray-700 hover:border-indigo-300 hover:bg-indigo-50/30"
                      : "bg-gray-800/50 border-gray-700 text-gray-300 hover:border-gray-500 hover:bg-gray-800";
                }

                return (
                  <button
                    key={i}
                    disabled={isSubmitted || isDisabled}
                    onClick={() => handleAnswer(quiz.id, i)}
                    className={buttonClass}
                  >
                    <span>{option}</span>
                    {isSubmitted && isCorrect && <Check size={18} className="text-emerald-500" />}
                    {isSubmitted && isSelected && !isCorrect && <X size={18} className="text-rose-500" />}
                  </button>
                );
              })}
            </div>

            {submitted[quiz.id] && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-6 p-4 rounded-xl border ${
                  answers[quiz.id] === quiz.answerIndex 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <Info size={18} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-sm mb-1">
                      {answers[quiz.id] === quiz.answerIndex ? 'Chính xác!' : 'Chưa đúng rồi!'}
                    </p>
                    <p className="text-xs opacity-90 leading-relaxed">
                      {quiz.explanation || `Đáp án đúng là: ${quiz.options[quiz.answerIndex]}`}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {submitted[quiz.id] && feedback === 'incorrect' && !isKingCrimsonActive && (
              <button
                onClick={nextQuestion}
                className="mt-8 w-full py-4 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                Câu tiếp theo <ChevronRight size={18} />
              </button>
            )}

            {!submitted[quiz.id] && (
              <button
                disabled={answers[quiz.id] === undefined || useGameStore.getState().isTimeFrozen}
                onClick={() => handleSubmit(quiz.id, quiz.answerIndex)}
                className={`mt-8 w-full py-4 rounded-xl font-bold transition-all shadow-lg ${
                  (answers[quiz.id] === undefined || useGameStore.getState().isTimeFrozen)
                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white hover:scale-[1.02] active:scale-[0.98]'
                }`}
              >
                {useGameStore.getState().isTimeFrozen ? 'THỜI GIAN ĐANG NGỪNG ĐỌNG' : 'Kiểm tra đáp án'}
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Skills Hint */}
      <div className="grid grid-cols-2 gap-4">
      </div>
    </motion.div>
  );
}

function PracticeSection({ 
  lesson, 
  activePracticeId, 
  setActivePracticeId,
  onBackToRoadmap,
  bossHealth,
  setBossHealth,
  isDay
}: { 
  lesson: Lesson;
  activePracticeId: string | null;
  setActivePracticeId: (id: string | null) => void;
  onBackToRoadmap: () => void;
  bossHealth: number;
  setBossHealth: (val: number | ((prev: number) => number)) => void;
  isDay: boolean;
}) {
  const { addExp, markPracticeCompleted, markLessonCompleted, completedPractices, equippedPerks } = useGameStore();
  
  // Combine regular practices with example practice if it exists
  const allPractices = [...(lesson.practices || [])];
  if (lesson.content.examplePractice && !allPractices.find(p => p.id === lesson.content.examplePractice?.id)) {
    allPractices.unshift(lesson.content.examplePractice);
  }

  // Set initial practice if none selected or if current selection is invalid for this lesson
  useEffect(() => {
    const isValidId = allPractices.some(p => p.id === activePracticeId);
    if ((!activePracticeId || !isValidId) && allPractices.length > 0) {
      setActivePracticeId(allPractices[0].id);
    }
  }, [activePracticeId, allPractices, setActivePracticeId]);

  const activePractice = allPractices.find(p => p.id === activePracticeId);
  const [code, setCode] = useState<string>(activePractice?.template || "");
  const [output, setOutput] = useState<string>("");
  const [status, setStatus] = useState<'idle' | 'running' | 'success' | 'error'>('idle');
  const [passedTests, setPassedTests] = useState<number>(0);
  const [showHint, setShowHint] = useState(false);

  const formatCode = () => {
    // Very basic auto-formatter
    let formatted = code
      .replace(/;(?!\s)/g, '; ')
      .replace(/\{(?!\s)/g, ' { ')
      .replace(/\}(?!\s)/g, ' } ')
      .replace(/\s+/g, ' ')
      .replace(/;\s/g, ';\n  ')
      .replace(/\{\s/g, '{\n  ')
      .replace(/\}\s/g, '\n}\n')
      .trim();
    setCode(formatted);
  };

  useEffect(() => {
    if (activePractice) {
      setCode(activePractice.template);
      setStatus('idle');
      setOutput('');
      setPassedTests(0);
      if (activePractice.isBoss) {
        setBossHealth(100);
      }
    }
  }, [activePracticeId, activePractice]);

  if (!lesson.practices || lesson.practices.length === 0) {
    return <div className="text-center text-gray-500 py-12">Chưa có bài thực hành cho bài học này.</div>;
  }

  const handleRun = async () => {
    if (!activePractice) return;
    setStatus('running');
    setOutput('Đang biên dịch...\n');
    
    try {
      // Simple validation first
      const hasMain = code.includes('int main') || code.includes('void main');
      if (!hasMain) {
        setStatus('error');
        setOutput(prev => prev + '\n--------------------------------\n');
        setOutput(prev => prev + 'Lỗi: Code của bạn thiếu hàm main.\n');
        return;
      }

      const hasInputFunctions = code.includes('cin') || code.includes('scanf') || code.includes('getline');
      const testCases = activePractice.testCases || [];
      const requiresInput = testCases.some(tc => tc.input.trim() !== '');

      if (requiresInput && !hasInputFunctions) {
        setStatus('error');
        setOutput(prev => prev + '\n--------------------------------\n');
        setOutput(prev => prev + 'Lỗi: Bài toán yêu cầu nhập dữ liệu (input), nhưng code của bạn không có lệnh cin, scanf hoặc getline.\n');
        return;
      }

      let allPassed = true;
      let passedCount = 0;

      if (testCases.length === 0) {
        // Fallback if no test cases
        setTimeout(() => {
          setStatus('success');
          audioManager.playSfx('correct');
          setOutput(prev => prev + 'Chương trình kết thúc thành công.\nTiến trình hoàn tất! 🎉');
        }, 1000);
        return;
      }

      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        setOutput(prev => prev + `Đang chạy Test Case ${i + 1}...\n`);
        
        const response = await fetch('https://wandbox.org/api/compile.json', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            compiler: 'gcc-head',
            code: code,
            stdin: tc.input
          })
        });

        const result = await response.json();

        if (result.status !== '0') {
          allPassed = false;
          setStatus('error');
          setOutput(prev => prev + `\nLỗi biên dịch hoặc Runtime Error ở Test Case ${i + 1}:\n${result.compiler_error || result.program_error}\n`);
          break;
        }

        const normalizeOutput = (str: string) => {
          return str.replace(/\r\n/g, '\n')
                    .split('\n')
                    .map(line => line.trimEnd())
                    .join('\n')
                    .trim();
        };

        const actualOutput = normalizeOutput(result.program_output || '');
        const expectedOutput = normalizeOutput(tc.expectedOutput);

        if (actualOutput !== expectedOutput) {
          allPassed = false;
          setStatus('error');
          setOutput(prev => prev + `\nTest Case ${i + 1} Thất bại!\nInput:\n${tc.input}\n\nOutput của bạn:\n${actualOutput}\n\nOutput dự kiến:\n${expectedOutput}\n`);
          break;
        } else {
          passedCount++;
          setOutput(prev => prev + `Test Case ${i + 1} Thành công!\n`);
        }
      }

      setPassedTests(passedCount);

      if (allPassed) {
        setStatus('success');
        audioManager.playSfx('correct');
        setOutput(prev => prev + '\n--------------------------------\n');
        
        if (activePractice.isBoss) {
          setBossHealth(prev => Math.max(0, prev - 25));
          setOutput(prev => prev + 'Đòn tấn công chí mạng! Boss mất 25% máu!\n');
          if (bossHealth <= 25) {
            setOutput(prev => prev + 'BOSS ĐÃ BỊ TIÊU DIỆT! 🎉\n');
          } else {
            setStatus('idle'); // Allow running again to finish boss
            return;
          }
        }

        setOutput(prev => prev + 'Tất cả Test Cases đều chính xác!\n');
        setOutput(prev => prev + 'Tiến trình hoàn tất! 🎉');
        
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
        
        if (!completedPractices.includes(activePractice.id)) {
          let expGain = 10;
          if (activePractice.id.startsWith('boss')) {
            expGain = 20;
            if (equippedPerks.includes("p9")) expGain += 50;
          }
          if (equippedPerks.includes("p2")) expGain *= 2;
          addExp(expGain);
          markPracticeCompleted(activePractice.id);

          // Progression logic: 4th or last practice unlocks next lesson
          const currentIndex = allPractices.findIndex(p => p.id === activePractice.id);
          if (currentIndex === 3 || currentIndex === allPractices.length - 1) {
            markLessonCompleted(lesson.id);
            setOutput(prev => prev + '\n\n🎉 CHÚC MỪNG! BẠN ĐÃ MỞ KHÓA BÀI HỌC TIẾP THEO!');
            
            // Exit practice view after a delay to show unlock animation
            setTimeout(() => {
              onBackToRoadmap();
            }, 3000);
          }
        }

        // Auto-advance to next practice after 2 seconds
        const currentIndex = allPractices.findIndex(p => p.id === activePractice.id);
        if (currentIndex < allPractices.length - 1 && currentIndex !== 3) {
          setTimeout(() => {
            setActivePracticeId(allPractices[currentIndex + 1].id);
          }, 2000);
        }
      }
    } catch (error) {
      console.error("Compilation error:", error);
      setStatus('error');
      setOutput(prev => prev + '\nLỗi kết nối đến máy chủ biên dịch. Vui lòng thử lại sau.\n');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col h-full border border-white/10 rounded-xl overflow-hidden bg-black/20 backdrop-blur-sm">
      {activePractice?.isBoss && (
        <div className="bg-red-950/40 p-4 border-b border-red-900/50">
          <div className="flex justify-between items-center mb-2">
            <span className="text-red-400 font-black text-sm uppercase tracking-widest flex items-center gap-2">
              <Zap size={16} className="fill-red-400" /> BOSS FIGHT: {activePractice.title}
            </span>
            <span className="text-red-400 font-mono font-bold">{bossHealth}%</span>
          </div>
          <div className="h-4 bg-gray-900 rounded-full overflow-hidden border border-red-900/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
            <motion.div 
              initial={{ width: "100%" }}
              animate={{ width: `${bossHealth}%` }}
              className="h-full bg-gradient-to-r from-red-600 to-orange-500"
            />
          </div>
        </div>
      )}
      <div className={cn("px-4 py-2 border-b flex justify-between items-center transition-colors duration-1000", isDay ? "bg-white/80 border-gray-200" : "bg-black/40 border-white/10")}>
        <button
          onClick={onBackToRoadmap}
          className={cn("flex items-center gap-2 transition-colors text-xs font-bold", isDay ? "text-gray-500 hover:text-gray-900" : "text-gray-400 hover:text-white")}
        >
          <ArrowLeft size={14} /> Quay lại Lộ trình
        </button>
        <div className="flex gap-2">
          <button
            onClick={formatCode}
            className={cn("px-3 py-1 text-xs font-bold rounded-lg transition-colors flex items-center gap-1", isDay ? "bg-gray-100 hover:bg-gray-200 text-gray-700" : "bg-gray-800 hover:bg-gray-700 text-gray-300")}
          >
            <Code2 size={14} /> Format
          </button>
          <button
            onClick={() => setShowHint(true)}
            className={cn("px-3 py-1 text-xs font-bold rounded-lg transition-colors flex items-center gap-1", isDay ? "bg-indigo-100 hover:bg-indigo-200 text-indigo-700" : "bg-indigo-900/50 hover:bg-indigo-800 text-indigo-300")}
          >
            <Eye size={14} /> Gợi ý
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showHint && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-indigo-900/20 border-b border-indigo-500/30 p-4 flex justify-between items-start"
          >
            <div className="flex gap-3">
              <div className="mt-1 text-indigo-400"><Zap size={16} /></div>
              <div>
                <h4 className="text-sm font-bold text-indigo-300">Gợi ý từ Hệ thống</h4>
                <p className="text-xs text-indigo-200/70 mt-1">
                  {activePractice?.hint || (activePractice?.difficulty === 'Easy' 
                    ? "Hãy thử sử dụng cout << để in kết quả ra màn hình. Đừng quên dấu chấm phẩy ở cuối câu lệnh nhé!" 
                    : activePractice?.difficulty === 'Medium'
                    ? "Bạn có thể cần sử dụng vòng lặp for hoặc while để xử lý mảng. Hãy chú ý điều kiện dừng của vòng lặp."
                    : "Đây là bài toán khó. Hãy thử chia nhỏ vấn đề và sử dụng các cấu trúc dữ liệu như Map hoặc Set nếu cần.")}
                </p>
              </div>
            </div>
            <button onClick={() => setShowHint(false)} className="text-indigo-400 hover:text-white">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Practice Tabs */}
      <div className={cn("flex border-b overflow-x-auto transition-colors duration-1000", isDay ? "bg-white/60 border-gray-200" : "bg-black/40 border-white/10")}>
        {allPractices.map(p => (
          <button
            key={p.id}
            onClick={() => {
              setActivePracticeId(p.id);
              setCode(p.template);
              setStatus('idle');
              setOutput('');
              setPassedTests(0);
            }}
            className={cn(
              "px-4 py-3 text-sm font-medium whitespace-nowrap border-r flex items-center gap-2 transition-all duration-1000",
              isDay ? "border-gray-200" : "border-white/10",
              activePracticeId === p.id 
                ? (isDay ? "bg-white text-emerald-600" : "bg-black/60 text-emerald-400") 
                : (isDay ? "text-gray-500 hover:text-gray-900 hover:bg-gray-50" : "text-gray-400 hover:text-white hover:bg-white/5")
            )}
          >
            {p.id.includes('ex') ? "Ví dụ" : p.title} 
            {completedPractices.includes(p.id) && <CheckCircle2 size={14} className="text-emerald-500" />}
            <span className={cn(
              "ml-2 text-xs px-1.5 py-0.5 rounded",
              p.difficulty === 'Easy' ? "bg-green-500/20 text-green-600" : 
              p.difficulty === 'Medium' ? "bg-yellow-500/20 text-yellow-600" : 
              "bg-red-500/20 text-red-600"
            )}>
              {p.difficulty}
            </span>
          </button>
        ))}
      </div>

      {activePractice && (
        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
          {/* Problem Description */}
          <div className={cn("w-full lg:w-1/3 border-r p-6 overflow-y-auto transition-colors duration-1000", isDay ? "bg-white/40 border-gray-200" : "bg-black/20 border-white/10")}>
            <h2 className={cn("text-xl font-bold mb-4 transition-colors duration-1000", isDay ? "text-gray-900" : "text-white")}>{activePractice.title}</h2>
            <div className="prose prose-invert prose-sm">
              <p className={cn("transition-colors duration-1000", isDay ? "text-gray-700" : "text-gray-300")}>{activePractice.description}</p>
            </div>
            
            {/* Input/Output Examples */}
            <div className="mt-8 space-y-6">
              <h3 className={cn("text-sm font-bold uppercase tracking-wider transition-colors duration-1000", isDay ? "text-gray-500" : "text-gray-400")}>Ví dụ</h3>
              {activePractice.testCases.map((tc, idx) => (
                <div key={idx} className={cn("space-y-3 p-4 rounded-lg border transition-colors duration-1000", isDay ? "bg-gray-50 border-gray-200" : "bg-black/30 border-gray-800")}>
                  <div>
                    <div className="text-[10px] font-bold text-gray-500 uppercase mb-1">Input</div>
                    <pre className={cn("text-xs font-mono p-2 rounded transition-colors duration-1000", isDay ? "bg-white text-emerald-600 border border-gray-100" : "bg-black/50 text-emerald-400")}>{tc.input}</pre>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-gray-500 uppercase mb-1">Output dự kiến</div>
                    <pre className={cn("text-xs font-mono p-2 rounded transition-colors duration-1000", isDay ? "bg-white text-blue-600 border border-gray-100" : "bg-black/50 text-blue-400")}>{tc.expectedOutput}</pre>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Editor & Terminal */}
          <div className={cn("flex-1 flex flex-col backdrop-blur-sm border-l transition-colors duration-1000", isDay ? "bg-white/60 border-gray-200" : "bg-black/40 border-white/10")}>
            <div className="flex-1 relative">
              <Editor
                height="100%"
                defaultLanguage="cpp"
                theme={isDay ? "light" : "vs-dark"}
                value={code}
                onChange={(val) => setCode(val || "")}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  padding: { top: 16 }
                }}
              />
            </div>
            
            {/* Terminal / Output */}
            <div className={cn("h-64 border-t backdrop-blur-sm flex flex-col transition-colors duration-1000", isDay ? "bg-white/80 border-gray-200" : "bg-black/40 border-white/10")}>
              <div className={cn("flex items-center justify-between px-4 py-2 border-b transition-colors duration-1000", isDay ? "bg-gray-50 border-gray-200" : "bg-black/60 border-white/10")}>
                <span className={cn("text-sm font-bold transition-colors duration-1000", isDay ? "text-gray-600" : "text-gray-400")}>Terminal</span>
                <button
                  onClick={handleRun}
                  disabled={status === 'running' || useGameStore.getState().isTimeFrozen}
                  className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-4 py-1.5 rounded text-sm font-bold flex items-center gap-2 transition-colors"
                >
                  <Play size={14} /> {useGameStore.getState().isTimeFrozen ? 'TIME STOPPED' : 'RUN CODE'}
                </button>
              </div>
              <div className="flex-1 p-4 overflow-y-auto font-mono text-sm relative">
                {status === 'idle' && <span className={isDay ? "text-gray-400" : "text-gray-500"}>Nhấn RUN CODE để chạy thử...</span>}
                {status === 'running' && <span className="text-yellow-400 animate-pulse">{output}</span>}
                {status === 'success' && <span className="text-emerald-500 whitespace-pre-wrap">{output}</span>}
                {status === 'error' && (
                  <div className="flex flex-col gap-4">
                    <span className="text-red-500 whitespace-pre-wrap">{output}</span>
                    {activePractice.solution && (
                      <button
                        onClick={() => {
                          setCode(activePractice.solution || "");
                          setStatus('idle');
                          setOutput('Đã tải lời giải mẫu. Bạn có thể nhấn RUN CODE để kiểm tra.');
                        }}
                        className={cn("w-fit px-4 py-2 rounded text-xs font-bold transition-colors flex items-center gap-2", isDay ? "bg-blue-100 text-blue-700 hover:bg-blue-200" : "bg-blue-600 hover:bg-blue-500 text-white")}
                      >
                        <Eye size={14} /> XEM LỜI GIẢI MẪU
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
  };

  // Handle browser autoplay policies by resuming audio on any click if it's supposed to be playing
  useEffect(() => {
    const handleInteraction = () => {
      if ((view === 'menu' || view === 'roadmap') && !isMuted) {
        audioManager.playMenuMusic();
      }
    };
    
    document.addEventListener('click', handleInteraction);
    document.addEventListener('keydown', handleInteraction);
    
    return () => {
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
    };
  }, [view, isMuted]);

  return (
    <>
      {renderContent()}
    </>
  );
}

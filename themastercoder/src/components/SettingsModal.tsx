import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sun, Moon, Clock, Check } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { audioManager } from '../utils/audio';
import clsx from 'clsx';

interface SettingsModalProps {
  onClose: () => void;
}

export default function SettingsModal({ onClose }: SettingsModalProps) {
  const { themeMode, setThemeMode } = useGameStore();

  const themes = [
    { id: 'light', name: 'Light Mode', icon: Sun, description: 'Giao diện sáng sủa, dễ nhìn ban ngày.' },
    { id: 'dark', name: 'Dark Mode', icon: Moon, description: 'Giao diện tối, bảo vệ mắt ban đêm.' },
    { id: 'live', name: 'Live Theme', icon: Clock, description: 'Tự động thay đổi theo thời gian thực.' },
  ] as const;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="bg-gray-900 border border-gray-800 rounded-3xl p-8 w-full max-w-md relative shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>

        <h2 className="text-2xl font-black text-white mb-8 flex items-center gap-3">
          <Clock className="text-emerald-400" /> Cài đặt giao diện
        </h2>

        <div className="space-y-4">
          {themes.map((theme) => {
            const Icon = theme.icon;
            const isActive = themeMode === theme.id;

            return (
              <button
                key={theme.id}
                onClick={() => {
                  setThemeMode(theme.id);
                  audioManager.playSfx('click');
                }}
                className={clsx(
                  "w-full p-5 rounded-2xl border-2 text-left transition-all flex items-center gap-4 group",
                  isActive 
                    ? "border-emerald-500 bg-emerald-500/10" 
                    : "border-gray-800 bg-gray-900 hover:border-gray-700 hover:bg-gray-800"
                )}
              >
                <div className={clsx(
                  "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                  isActive ? "bg-emerald-500 text-white" : "bg-gray-800 text-gray-400 group-hover:text-white"
                )}>
                  <Icon size={24} />
                </div>
                <div className="flex-1">
                  <div className="font-bold text-white">{theme.name}</div>
                  <div className="text-xs text-gray-500">{theme.description}</div>
                </div>
                {isActive && (
                  <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
                    <Check size={14} className="text-white" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <button
          onClick={onClose}
          className="w-full mt-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-2xl transition-all shadow-lg shadow-emerald-900/50"
        >
          XÁC NHẬN
        </button>
      </motion.div>
    </motion.div>
  );
}

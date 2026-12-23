import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Crown } from 'lucide-react';
import { sound } from '../utils/audio';

interface SplashScreenProps {
  onEnter: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onEnter }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onEnter();
    }, 1800);
    return () => clearTimeout(timer);
  }, [onEnter]);

  return (
    <motion.div
      id="royal-splash-screen"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.35 } }}
      onClick={() => {
        sound.playClick();
        onEnter();
      }}
      className="fixed inset-0 z-50 royal-canvas flex flex-col items-center justify-center p-6 cursor-pointer select-none"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center text-center"
      >
        <div className="relative w-24 h-24 rounded-3xl royal-gold-btn flex items-center justify-center mb-6 shadow-[0_16px_45px_rgba(245,196,81,0.38)]">
          <Crown className="w-12 h-12 text-[#1c1204]" />
        </div>
        <h1 className="font-royal text-4xl sm:text-5xl font-extrabold tracking-wider royal-gold-text">
          ROYAL LUDO
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-[var(--text-secondary)] tracking-wide">
          Premium 3D Board Game
        </p>
        <div className="mt-8 w-40 h-1 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 1.6, ease: 'easeInOut' }}
            className="h-full w-full bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500"
          />
        </div>
      </motion.div>
    </motion.div>
  );
};

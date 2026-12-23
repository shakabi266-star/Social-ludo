import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw, Home } from 'lucide-react';
import { Language, Player } from '../types';
import { useT } from '../i18n/translations';
import { sound } from '../utils/audio';

interface WinnerModalProps {
  isOpen: boolean;
  players: Player[];
  language: Language;
  durationSec: number;
  totalTurns: number;
  totalCaptures: number;
  xpEarned: number;
  didUserWin: boolean;
  onPlayAgain: () => void;
  onHome: () => void;
}

export const WinnerModal: React.FC<WinnerModalProps> = ({
  isOpen,
  players,
  language,
  durationSec,
  totalTurns,
  totalCaptures,
  xpEarned,
  didUserWin,
  onPlayAgain,
  onHome,
}) => {
  const t = useT(language);

  useEffect(() => {
    if (!isOpen) return;
    if (didUserWin) {
      sound.playVictory();
      try {
        confetti({
          particleCount: 140,
          spread: 75,
          origin: { y: 0.58 },
          colors: ['#f5c451', '#fde68a', '#10b981', '#38bdf8', '#f43f5e'],
        });
      } catch {
        // Ignore
      }
    } else {
      sound.playDefeat();
    }
  }, [isOpen, didUserWin]);

  if (!isOpen) return null;

  const sortedPlayers = [...players].sort((a, b) => {
    if (a.rank && b.rank) return a.rank - b.rank;
    if (a.rank) return -1;
    if (b.rank) return 1;
    const aFin = a.tokens.filter((tk) => tk.isFinished || tk.step === 56).length;
    const bFin = b.tokens.filter((tk) => tk.isFinished || tk.step === 56).length;
    return bFin - aFin;
  });

  const winner = sortedPlayers[0];
  const mins = Math.floor(durationSec / 60);
  const secs = durationSec % 60;

  return (
    <div
      id="winner-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md select-none"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl royal-glass border-2 border-amber-400/80 shadow-[0_0_50px_rgba(245,196,81,0.3)] p-6 text-center"
      >
        <div className="mx-auto w-18 h-18 rounded-2xl royal-gold-btn flex items-center justify-center mb-4">
          <Trophy className="w-9 h-9 text-[#1c1204]" />
        </div>

        <h2 className="font-royal text-2xl sm:text-3xl font-extrabold royal-gold-text">
          {didUserWin ? t.victory : t.defeat}
        </h2>
        <p className="text-sm font-semibold text-amber-200 mt-1">
          {winner?.avatar} {winner?.name}
        </p>

        {/* Match Stats Strip */}
        <div className="mt-4 grid grid-cols-4 gap-2">
          {[
            { label: t.duration, val: `${mins}:${secs.toString().padStart(2, '0')}` },
            { label: t.turns, val: totalTurns },
            { label: t.captures, val: totalCaptures },
            { label: t.xpEarned, val: `+${xpEarned}` },
          ].map((s) => (
            <div key={s.label} className="royal-card rounded-xl py-2 px-1">
              <div className="font-num text-sm font-extrabold text-amber-300">{s.val}</div>
              <div className="text-[10px] text-[var(--text-muted)] truncate">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Rankings */}
        <div className="mt-4 space-y-2">
          {sortedPlayers.map((p, idx) => {
            const rank = p.rank || idx + 1;
            const finCount = p.tokens.filter((tk) => tk.isFinished || tk.step === 56).length;
            return (
              <div
                key={p.id}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs ${
                  rank === 1 ? 'bg-amber-400/20 border border-amber-400/70' : 'royal-card'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-num font-extrabold w-6 text-amber-300">#{rank}</span>
                  <span className="text-base">{p.avatar}</span>
                  <span className="font-bold">{p.name}</span>
                </div>
                <span className="font-num text-emerald-400 font-semibold">{finCount}/4</span>
              </div>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            id="play-again-btn"
            type="button"
            onClick={() => {
              sound.playClick();
              onPlayAgain();
            }}
            className="py-3 px-4 rounded-xl royal-gold-btn font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.playAgain}</span>
          </button>

          <button
            id="home-menu-btn"
            type="button"
            onClick={() => {
              sound.playClick();
              onHome();
            }}
            className="py-3 px-4 rounded-xl royal-card font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>{t.returnHome}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

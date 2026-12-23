import React from 'react';
import { motion } from 'motion/react';
import { X, BookOpen, Star, Swords, Sparkles, Trophy, Dices } from 'lucide-react';
import { sound } from '../utils/audio';

interface RulesGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesGuideModal: React.FC<RulesGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const rules = [
    {
      title: '1. Unlock on Rolling 6',
      icon: Dices,
      desc: 'All pawns start in your base yard. You must roll a 6 on the dice to move a pawn onto your starting spot.',
      color: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
    },
    {
      title: '2. Bonus Turns for Rolling 6',
      icon: Sparkles,
      desc: 'Rolling a 6 grants you an immediate bonus roll! (Rolling three consecutive 6s passes your turn).',
      color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
    },
    {
      title: '3. Capturing Opponents',
      icon: Swords,
      desc: 'Landing on an opponent’s pawn knocks it back to its yard and awards you an extra bonus roll!',
      color: 'text-rose-400 bg-rose-400/10 border-rose-400/30',
    },
    {
      title: '4. Safe Star Zones',
      icon: Star,
      desc: 'Squares marked with golden stars and start tiles are Safe Spots. Pawns cannot be captured on these squares.',
      color: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30',
    },
    {
      title: '5. Entering Home & Victory',
      icon: Trophy,
      desc: 'After traveling around the 52-tile board, guide your pawns into your colored home path. The first player to bring all 4 pawns into the center wins!',
      color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    },
  ];

  return (
    <div
      id="rules-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md select-none overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-lg rounded-3xl bg-slate-900 border-2 border-slate-700 shadow-2xl p-5 sm:p-6 overflow-hidden my-auto"
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-600 flex items-center justify-center text-slate-950 shadow-md">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-100 font-['Fredoka',sans-serif]">
                How to Play Ludo
              </h2>
              <p className="text-xs text-slate-400">Official classic board game rules</p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 py-4 max-h-[60vh] overflow-y-auto pr-1">
          {rules.map((rule, idx) => {
            const Icon = rule.icon;
            return (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-slate-850 border border-slate-750 flex items-start gap-3.5"
              >
                <div className={`p-2.5 rounded-xl border shrink-0 ${rule.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-200">{rule.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{rule.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-800">
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition cursor-pointer"
          >
            Got It, Let's Play!
          </button>
        </div>
      </motion.div>
    </div>
  );
};

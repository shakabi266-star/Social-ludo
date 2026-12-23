import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send } from 'lucide-react';
import { QUICK_EMOJIS, QUICK_TAUNTS } from '../utils/mockChat';
import { sound } from '../utils/audio';

interface InGameChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSendReaction: (text: string) => void;
}

export const InGameChatDrawer: React.FC<InGameChatDrawerProps> = ({
  isOpen,
  onClose,
  onSendReaction,
}) => {
  const [customText, setCustomText] = useState('');

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    sound.playClick();
    onSendReaction(text.trim());
    setCustomText('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 bg-slate-950/70 backdrop-blur-sm select-none">
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        className="w-full max-w-sm rounded-3xl bg-slate-900 border-2 border-slate-700 shadow-2xl p-4 overflow-hidden"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold text-slate-100">Match Chat & Emojis</h3>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Emojis Grid */}
        <div className="mt-3">
          <span className="text-[11px] font-semibold text-slate-400">Quick Emojis</span>
          <div className="grid grid-cols-5 gap-2 mt-1.5">
            {QUICK_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleSend(emoji)}
                className="h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-2xl flex items-center justify-center hover:scale-110 active:scale-90 transition cursor-pointer"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Taunts */}
        <div className="mt-3">
          <span className="text-[11px] font-semibold text-slate-400">Game Taunts</span>
          <div className="grid grid-cols-2 gap-1.5 mt-1.5 max-h-36 overflow-y-auto pr-1">
            {QUICK_TAUNTS.map((taunt) => (
              <button
                key={taunt}
                onClick={() => handleSend(taunt)}
                className="py-2 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 hover:text-amber-300 text-xs font-semibold truncate text-left transition cursor-pointer"
              >
                {taunt}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Input */}
        <div className="mt-3 pt-3 border-t border-slate-800">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(customText);
            }}
            className="flex items-center gap-1.5"
          >
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Send quick text..."
              className="flex-1 bg-slate-950 text-slate-100 text-xs px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              disabled={!customText.trim()}
              className="p-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

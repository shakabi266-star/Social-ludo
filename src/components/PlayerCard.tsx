import React from 'react';
import { motion } from 'motion/react';
import { Crown, Bot, User, CheckCircle2, Shield } from 'lucide-react';
import { Player, PlayerColor } from '../types';
import { isSafeStep } from '../utils/boardCoordinates';

export type PlayerCardVariant = 'default' | 'compact' | 'detailed';

interface PlayerCardProps {
  player: Player;
  isActive: boolean;
  isCurrentTurn: boolean;
  countdown: number;
  speechBubble?: string | null;
  onEmojiSend?: (emoji: string) => void;
  variant?: PlayerCardVariant;
}

const COLOR_BORDER_ACCENT: Record<PlayerColor, string> = {
  green: 'border-emerald-500/80 shadow-emerald-500/20',
  yellow: 'border-amber-400/80 shadow-amber-400/20',
  blue: 'border-cyan-500/80 shadow-cyan-500/20',
  red: 'border-rose-500/80 shadow-rose-500/20',
};

const COLOR_BG_GRADIENT: Record<PlayerColor, string> = {
  green: 'from-emerald-950/70 to-slate-900',
  yellow: 'from-amber-950/70 to-slate-900',
  blue: 'from-cyan-950/70 to-slate-900',
  red: 'from-rose-950/70 to-slate-900',
};

const COLOR_SOLID: Record<PlayerColor, string> = {
  green: 'bg-emerald-500 text-emerald-950',
  yellow: 'bg-amber-400 text-amber-950',
  blue: 'bg-cyan-400 text-blue-950',
  red: 'bg-rose-500 text-rose-950',
};

const COLOR_BAR: Record<PlayerColor, string> = {
  green: 'bg-emerald-400',
  yellow: 'bg-amber-400',
  blue: 'bg-cyan-400',
  red: 'bg-rose-400',
};

export const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  isCurrentTurn,
  countdown,
  speechBubble,
  variant = 'default',
}) => {
  const finishedTokensCount = player.tokens.filter((t) => t.isFinished || t.step === 56).length;
  const yardTokensCount = player.tokens.filter((t) => t.step === -1).length;
  const activeTrackCount = player.tokens.filter((t) => t.step >= 0 && t.step < 56 && !t.isFinished).length;
  const safeCount = player.tokens.filter(
    (t) => t.step >= 0 && t.step < 56 && isSafeStep(t.color, t.step)
  ).length;
  const totalSteps = player.tokens.reduce(
    (sum, t) => sum + (t.step < 0 ? 0 : Math.min(56, t.step)),
    0
  );
  const progressPct = Math.round((totalSteps / (56 * 4)) * 100);

  // Variant 2: COMPACT CARD (Alternative Madhubani Board — quick access & low height)
  if (variant === 'compact') {
    return (
      <div className="relative flex flex-col items-center">
        {speechBubble && (
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="absolute -top-9 z-30 px-2.5 py-0.5 bg-white text-slate-900 text-xs font-bold rounded-lg shadow-lg border border-slate-200 max-w-[130px] truncate"
          >
            {speechBubble}
          </motion.div>
        )}

        <motion.div
          animate={
            isCurrentTurn
              ? {
                  scale: [1, 1.02, 1],
                }
              : {}
          }
          transition={{ repeat: Infinity, duration: 1.8 }}
          className={`relative w-36 sm:w-44 px-2 py-1.5 rounded-xl bg-gradient-to-r ${
            COLOR_BG_GRADIENT[player.color]
          } border ${
            isCurrentTurn ? 'border-amber-400 ring-1 ring-amber-400/60' : COLOR_BORDER_ACCENT[player.color]
          } shadow-md select-none overflow-hidden`}
        >
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center text-sm shrink-0">
              {player.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-slate-100 truncate leading-tight">
                {player.name}
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                {[0, 1, 2, 3].map((idx) => (
                  <span
                    key={idx}
                    className={`w-2 h-2 rounded-full ${
                      idx < finishedTokensCount ? COLOR_BAR[player.color] : 'bg-slate-700'
                    }`}
                  />
                ))}
                <span className="text-[10px] text-slate-400 tabular-nums ml-1">
                  {finishedTokensCount}/4
                </span>
              </div>
            </div>
            {isCurrentTurn && !player.hasFinished && (
              <span className="text-[10px] font-bold text-amber-300 tabular-nums shrink-0">
                {countdown}s
              </span>
            )}
          </div>

          {isCurrentTurn && !player.hasFinished && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-800">
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: `${(countdown / 15) * 100}%` }}
                transition={{ duration: 1, ease: 'linear' }}
                className={`h-full ${countdown <= 4 ? 'bg-rose-500' : 'bg-amber-400'}`}
              />
            </div>
          )}

          {player.hasFinished && (
            <div className="absolute inset-0 bg-slate-950/85 flex items-center justify-center gap-1 text-amber-300 font-bold text-[10px]">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>#{player.rank}</span>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  // Variant 1 (default) & Variant 3 (detailed)
  const isDetailed = variant === 'detailed';

  return (
    <div className="relative flex flex-col items-center">
      {/* Speech bubble for in-game emojis/messages */}
      {speechBubble && (
        <motion.div
          initial={{ scale: 0.5, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.5, opacity: 0 }}
          className="absolute -top-10 z-30 px-3 py-1 bg-white text-slate-900 text-xs font-bold rounded-xl shadow-lg border border-slate-200 flex items-center gap-1 max-w-[140px] truncate"
        >
          <span className="text-base">{speechBubble}</span>
          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rotate-45 border-r border-b border-slate-200" />
        </motion.div>
      )}

      {/* Main Player Card Container */}
      <motion.div
        animate={
          isCurrentTurn
            ? {
                scale: [1, 1.025, 1],
              }
            : {}
        }
        transition={{ repeat: Infinity, duration: 2 }}
        className={`relative ${
          isDetailed ? 'w-40 sm:w-52 p-2.5 sm:p-3' : 'w-36 sm:w-44 p-2 sm:p-2.5'
        } rounded-2xl bg-gradient-to-b ${COLOR_BG_GRADIENT[player.color]} border-2 ${
          isCurrentTurn
            ? 'border-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.45)]'
            : COLOR_BORDER_ACCENT[player.color]
        } shadow-lg transition-all select-none overflow-hidden`}
      >
        {/* Top bar with avatar & bot/player info */}
        <div className="flex items-center gap-2">
          <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-lg sm:text-xl shadow-inner shrink-0">
            {player.avatar}
            {player.rank && (
              <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] flex items-center justify-center shadow-md border border-amber-200 tabular-nums">
                #{player.rank}
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1">
              <span className="text-xs sm:text-sm font-bold text-slate-100 truncate">
                {player.name}
              </span>
              {player.rank === 1 && (
                <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
              )}
            </div>

            <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-slate-300">
              <span className="capitalize font-semibold">{player.color}</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-slate-400 flex items-center gap-0.5">
                {player.isBot ? (
                  <>
                    <Bot className="w-2.5 h-2.5" /> Bot
                  </>
                ) : (
                  <>
                    <User className="w-2.5 h-2.5" /> You
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Tokens progress in Home */}
        <div className="mt-2 pt-1.5 border-t border-slate-700/60 flex items-center justify-between text-[10px] font-medium text-slate-300">
          <span className="text-slate-400">Home</span>
          <div className="flex items-center gap-1">
            {[0, 1, 2, 3].map((idx) => {
              const isHome = idx < finishedTokensCount;
              return (
                <div
                  key={idx}
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold ${
                    isHome
                      ? `${COLOR_SOLID[player.color]} shadow-sm`
                      : 'bg-slate-800 border border-slate-700 text-slate-600'
                  }`}
                  title={isHome ? 'Pawn in Home!' : 'Pawn in play'}
                >
                  {isHome ? '✓' : ''}
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Mode Status Indicators */}
        {isDetailed && (
          <div className="mt-2 pt-1.5 border-t border-slate-700/50 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] text-slate-300 tabular-nums">
              <span>बेस: {yardTokensCount}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>ट्रैक: {activeTrackCount}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-amber-300 inline-flex items-center gap-0.5">
                <Shield className="w-2.5 h-2.5" />
                {safeCount}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${COLOR_BAR[player.color]}`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-[10px] font-semibold text-slate-300 tabular-nums w-7 text-right">
                {progressPct}%
              </span>
            </div>
          </div>
        )}

        {/* Active turn countdown indicator bar */}
        {isCurrentTurn && !player.hasFinished && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800">
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: `${(countdown / 15) * 100}%` }}
              transition={{ duration: 1, ease: 'linear' }}
              className={`h-full ${countdown <= 4 ? 'bg-rose-500' : 'bg-amber-400'}`}
            />
          </div>
        )}

        {/* Finished Winner Stamp */}
        {player.hasFinished && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-[1px] flex items-center justify-center gap-1 text-amber-300 font-black text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>FINISHED (#{player.rank})</span>
          </div>
        )}
      </motion.div>
    </div>
  );
};

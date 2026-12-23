import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Bot,
  Users,
  Swords,
  Play,
  Globe,
  Shield,
  Zap,
  Flame,
} from 'lucide-react';
import { GameMode, Language, Player, PlayerColor, Token } from '../types';
import { useT } from '../i18n/translations';
import { sound } from '../utils/audio';

interface GameSetupModalProps {
  isOpen: boolean;
  mode: GameMode;
  language?: Language;
  playerName?: string;
  playerAvatar?: string;
  onClose: () => void;
  onStartGame: (players: Player[], isOnlineRoom?: boolean, roomCode?: string) => void;
  onOpenOnline?: () => void;
}

const DEFAULT_AVATARS = ['👑', '🦁', '🦊', '🐼', '🐯', '🦅', '🦄', '🐲'];

export const GameSetupModal: React.FC<GameSetupModalProps> = ({
  isOpen,
  mode,
  language,
  playerName,
  playerAvatar,
  onClose,
  onStartGame,
  onOpenOnline,
}) => {
  const lang: Language = language ?? 'en';
  const t = useT(lang);
  const myName = (playerName && playerName.trim()) || (lang === 'hi' ? 'आप' : 'You');
  const myAvatar = playerAvatar || '👑';

  const [playerCount, setPlayerCount] = useState<number>(
    mode === '1v1_bot' || mode === 'quick_play' ? 2 : 4
  );
  const [selectedDifficulty, setSelectedDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [customNames, setCustomNames] = useState<string[]>([
    myName,
    lang === 'hi' ? 'खिलाड़ी 2' : 'Player 2',
    lang === 'hi' ? 'खिलाड़ी 3' : 'Player 3',
    lang === 'hi' ? 'खिलाड़ी 4' : 'Player 4',
  ]);
  const [allBotsDemo, setAllBotsDemo] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setPlayerCount(mode === '1v1_bot' || mode === 'quick_play' ? 2 : 4);
    setAllBotsDemo(false);
    setCustomNames((prev) => [
      myName,
      prev[1] || (lang === 'hi' ? 'खिलाड़ी 2' : 'Player 2'),
      prev[2] || (lang === 'hi' ? 'खिलाड़ी 3' : 'Player 3'),
      prev[3] || (lang === 'hi' ? 'खिलाड़ी 4' : 'Player 4'),
    ]);
  }, [isOpen, mode, myName, lang]);

  if (!isOpen) return null;

  const isBotMode = mode === '1v1_bot' || mode === 'vs_bots' || mode === 'quick_play';
  const isLocalOrFriends = mode === 'local' || mode === 'friends';

  const createInitialTokens = (color: PlayerColor): Token[] => {
    return [0, 1, 2, 3].map((idx) => ({
      id: `${color}-${idx}`,
      color,
      index: idx,
      step: -1,
      isFinished: false,
    }));
  };

  const handleStart = () => {
    sound.playClick();
    const colors: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];
    const activeColors = colors.slice(0, playerCount);

    const players: Player[] = activeColors.map((color, idx) => {
      let name = customNames[idx]?.trim() || (lang === 'hi' ? `खिलाड़ी ${idx + 1}` : `Player ${idx + 1}`);
      let isBot = false;
      let avatar = DEFAULT_AVATARS[idx % DEFAULT_AVATARS.length];

      if (isBotMode) {
        if (idx === 0 && !allBotsDemo) {
          name = myName;
          isBot = false;
          avatar = myAvatar;
        } else {
          const botNames =
            lang === 'hi'
              ? ['बॉट अल्फ़ा', 'बॉट टर्बो', 'बॉट टाइटन', 'बॉट रॉयल']
              : ['Bot Alpha', 'Bot Turbo', 'Bot Titan', 'Bot Royal'];
          name = botNames[allBotsDemo ? idx : idx - 1] || `Bot ${idx + 1}`;
          isBot = true;
          avatar = '🤖';
        }
      } else {
        if (idx === 0) {
          avatar = myAvatar;
        }
      }

      return {
        id: `p-${color}`,
        name,
        color,
        isBot,
        botDifficulty: selectedDifficulty,
        avatar,
        tokens: createInitialTokens(color),
        hasFinished: false,
        consecutiveSixes: 0,
        captures: 0,
      };
    });

    onStartGame(players, false);
  };

  const getTitle = () => {
    if (mode === '1v1_bot' || mode === 'quick_play') {
      return lang === 'hi' ? 'कंप्यूटर मोड (1 बनाम 1)' : '1 vs 1 Bot Match';
    }
    if (mode === 'vs_bots') {
      return lang === 'hi' ? 'कंप्यूटर बनाम मुकाबला' : t.computerMode;
    }
    if (mode === 'local') {
      return t.localMultiplayer;
    }
    if (mode === 'online') {
      return t.onlineMultiplayer;
    }
    return t.playWithFriends;
  };

  const getDescription = () => {
    if (mode === '1v1_bot' || mode === 'quick_play') {
      return lang === 'hi'
        ? 'स्मार्ट एआई के साथ तेज़ 1 बनाम 1 रॉयल मुकाबला।'
        : 'Fast 1-on-1 match against our smart AI engine.';
    }
    if (mode === 'vs_bots') {
      return lang === 'hi'
        ? 'अपनी पसंद की कठिनाई और 2 से 4 खिलाड़ियों का चयन करें।'
        : 'Pick 2–4 players, AI difficulty, or even 4-AI demo mode.';
    }
    return lang === 'hi'
      ? 'एक ही डिवाइस पर दोस्तों के साथ खेलें या लाइव ऑनलाइन रूम बनाएँ।'
      : 'Play pass & play on this device or jump into a live online room.';
  };

  return (
    <div
      id="game-setup-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md select-none overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 18 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 18 }}
        className="relative w-full max-w-lg rounded-3xl royal-card border border-[var(--rl-gold)]/55 shadow-2xl p-5 sm:p-6 overflow-hidden my-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[var(--rl-border)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#d4a017] to-[#fde68a] flex items-center justify-center text-[#121633] shadow-md">
              {isLocalOrFriends ? (
                <Users className="w-5 h-5" />
              ) : mode === 'vs_bots' ? (
                <Swords className="w-5 h-5" />
              ) : (
                <Bot className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[var(--rl-text)] font-display">
                {getTitle()}
              </h2>
              <p className="text-xs text-[var(--rl-muted)]">{getDescription()}</p>
            </div>
          </div>

          <button
            id="close-setup-modal-btn"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-2 rounded-full bg-white/5 text-[var(--rl-muted)] hover:text-[var(--rl-text)] hover:bg-white/10 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5 py-4">
          {/* Player Count Selection */}
          {mode !== '1v1_bot' && mode !== 'quick_play' && (
            <div>
              <label className="block text-xs font-semibold text-[var(--rl-muted)] uppercase tracking-wider mb-2">
                {lang === 'hi' ? 'खिलाड़ियों की संख्या' : 'Number of Players'}
              </label>

              <div className="grid grid-cols-3 gap-2.5">
                {[2, 3, 4].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setPlayerCount(count);
                    }}
                    className={`py-3 px-2 rounded-2xl border text-xs font-semibold flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                      playerCount === count
                        ? 'bg-[#f5c451]/15 border-[#f5c451] text-[#fde68a]'
                        : 'bg-white/5 border-[var(--rl-border)] text-[var(--rl-muted)] hover:text-[var(--rl-text)]'
                    }`}
                  >
                    <span className="text-base tabular-nums">{count}</span>
                    <span className="text-center">
                      {lang === 'hi' ? `${count} खिलाड़ी` : `${count} Players`}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bot Difficulty */}
          {isBotMode && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--rl-muted)] uppercase tracking-wider mb-2">
                  {lang === 'hi' ? 'एआई स्तर चुनें' : 'AI Difficulty'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    {
                      id: 'easy' as const,
                      label: lang === 'hi' ? 'आसान' : 'Easy',
                      desc: lang === 'hi' ? 'सरल चालें' : 'Relaxed',
                      icon: Shield,
                    },
                    {
                      id: 'medium' as const,
                      label: lang === 'hi' ? 'मध्यम' : 'Medium',
                      desc: lang === 'hi' ? 'संतुलित' : 'Balanced',
                      icon: Zap,
                    },
                    {
                      id: 'hard' as const,
                      label: lang === 'hi' ? 'कठिन' : 'Hard',
                      desc: lang === 'hi' ? 'तेज़ रणनीतिक' : 'Smart Hunter',
                      icon: Flame,
                    },
                  ].map((diff) => {
                    const Icon = diff.icon;
                    const isSelected = selectedDifficulty === diff.id;
                    return (
                      <button
                        key={diff.id}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSelectedDifficulty(diff.id);
                        }}
                        className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition cursor-pointer ${
                          isSelected
                            ? 'bg-[#f5c451]/15 border-[#f5c451] text-[#fde68a]'
                            : 'bg-white/5 border-[var(--rl-border)] text-[var(--rl-muted)] hover:text-[var(--rl-text)]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{diff.label}</span>
                        <span className="text-[10px] font-normal opacity-75">{diff.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {mode === 'vs_bots' && playerCount === 4 && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setAllBotsDemo((prev) => !prev);
                  }}
                  className={`w-full py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                    allBotsDemo
                      ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300'
                      : 'bg-white/5 border-[var(--rl-border)] text-[var(--rl-muted)]'
                  }`}
                >
                  <span>
                    {lang === 'hi' ? '4-खिलाड़ी एआई मुकाबला (वॉच मोड)' : '4-Player AI Mode (Watch Match)'}
                  </span>
                  <span className="uppercase tracking-wider text-[10px]">
                    {allBotsDemo ? (lang === 'hi' ? 'चालू' : 'ON') : lang === 'hi' ? 'बंद' : 'OFF'}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* Local / Friends options */}
          {isLocalOrFriends && (
            <div className="space-y-4">
              {mode === 'friends' && onOpenOnline && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onClose();
                    onOpenOnline();
                  }}
                  className="w-full p-3.5 rounded-2xl border border-[#f5c451]/55 bg-[#f5c451]/10 hover:bg-[#f5c451]/20 text-[var(--rl-text)] flex items-center justify-between transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-5 h-5 text-[#f5c451]" />
                    <div className="text-left">
                      <div className="text-xs font-bold">
                        {lang === 'hi' ? 'लाइव ऑनलाइन रूम बनाएँ / जुड़ें' : 'Create / Join Live Online Room'}
                      </div>
                      <div className="text-[11px] text-[var(--rl-muted)]">
                        {lang === 'hi' ? 'रूम कोड व आमंत्रण लिंक के साथ' : 'Real-time sync with room code & invite link'}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#f5c451]">→</span>
                </button>
              )}

              <div>
                <label className="block text-xs font-semibold text-[var(--rl-muted)] uppercase tracking-wider mb-2">
                  {lang === 'hi' ? 'खिलाड़ियों के नाम (पास एंड प्ले)' : 'Player Names (Pass & Play)'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: playerCount }).map((_, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 bg-black/25 px-3 py-2 rounded-xl border border-[var(--rl-border)]"
                    >
                      <span className="text-xs font-bold text-[#f5c451] tabular-nums">P{idx + 1}</span>
                      <input
                        type="text"
                        maxLength={20}
                        value={customNames[idx] || ''}
                        onChange={(e) => {
                          const next = [...customNames];
                          next[idx] = e.target.value;
                          setCustomNames(next);
                        }}
                        placeholder={lang === 'hi' ? `खिलाड़ी ${idx + 1}` : `Player ${idx + 1}`}
                        className="w-full bg-transparent text-xs text-[var(--rl-text)] font-medium focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Start Game Action */}
        <div className="mt-2 pt-4 border-t border-[var(--rl-border)]">
          <button
            id="start-match-btn"
            type="button"
            onClick={handleStart}
            className="w-full py-3.5 rounded-2xl royal-gold-btn font-bold text-sm sm:text-base tracking-wide flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            {t.startMatch}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

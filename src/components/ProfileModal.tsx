import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trophy, Award, History, Pencil, Check } from 'lucide-react';
import { Language, MatchRecord, PlayerProfile } from '../types';
import { useT } from '../i18n/translations';
import { ACHIEVEMENTS_CATALOG, xpForLevel } from '../utils/storage';
import { sound } from '../utils/audio';

const AVATAR_OPTIONS = ['👑', '🦁', '🐯', '🦅', '🐲', '💎', '🦊', '🐼'];

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  profile: PlayerProfile;
  matchHistory: MatchRecord[];
  onUpdateProfile: (updates: Partial<PlayerProfile>) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  language,
  profile,
  matchHistory,
  onUpdateProfile,
}) => {
  const t = useT(language);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(profile.username);

  const winRate =
    profile.totalMatches > 0
      ? Math.round((profile.wins / profile.totalMatches) * 100)
      : 0;
  const levelTarget = xpForLevel(profile.level);
  const xpPct = Math.min(100, Math.round(((profile.xp % levelTarget) / levelTarget) * 100));

  const saveName = () => {
    const clean = draftName.trim().slice(0, 24);
    if (clean) {
      sound.playClick();
      onUpdateProfile({ username: clean });
    }
    setEditingName(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl royal-glass shadow-2xl overflow-hidden my-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
              <h2 className="font-royal text-xl font-bold royal-gold-text">
                {t.profile}
              </h2>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                className="w-9 h-9 rounded-xl royal-card flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5 max-h-[76vh] overflow-y-auto">
              {/* Identity */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-400/20 border-2 border-amber-400/60 flex items-center justify-center text-3xl shrink-0">
                  {profile.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  {editingName ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={draftName}
                        maxLength={24}
                        onChange={(e) => setDraftName(e.target.value)}
                        className="px-3 py-1.5 rounded-lg bg-black/30 border border-amber-400/60 text-sm font-semibold focus:outline-none w-full max-w-[220px]"
                      />
                      <button
                        type="button"
                        onClick={saveName}
                        className="px-3 py-1.5 rounded-lg royal-gold-btn text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        {t.save}
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold truncate">{profile.username}</h3>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftName(profile.username);
                          setEditingName(true);
                        }}
                        className="text-xs text-amber-300 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        {t.editName}
                      </button>
                    </div>
                  )}
                  <div className="text-xs text-[var(--text-muted)] font-num mt-0.5">
                    {t.playerId}: {profile.playerId} · {t.level} {profile.level} · {profile.xp} {t.xp}
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-black/30 overflow-hidden max-w-sm">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500"
                      style={{ width: `${xpPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Avatar Picker */}
              <div className="flex flex-wrap gap-2">
                {AVATAR_OPTIONS.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onUpdateProfile({ avatar: av });
                    }}
                    className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition cursor-pointer ${
                      profile.avatar === av
                        ? 'bg-amber-400/25 border-2 border-amber-400'
                        : 'royal-card hover:border-amber-400/50'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {[
                  { label: t.totalMatches, val: profile.totalMatches },
                  { label: t.wins, val: profile.wins },
                  { label: t.losses, val: profile.losses },
                  { label: t.winRate, val: `${winRate}%` },
                  { label: t.bestStreak, val: profile.bestStreak },
                ].map((stat) => (
                  <div key={stat.label} className="royal-card rounded-xl p-3 text-center">
                    <div className="font-num text-xl font-extrabold text-amber-300">
                      {stat.val}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Achievements */}
              <div>
                <div className="flex items-center gap-2 text-sm font-bold mb-2.5">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>{t.achievements}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ACHIEVEMENTS_CATALOG.map((ach) => {
                    const unlocked = profile.achievements.includes(ach.id);
                    return (
                      <div
                        key={ach.id}
                        className={`royal-card rounded-xl p-3 flex items-center gap-3 ${
                          unlocked ? 'border-amber-400/50' : 'opacity-55'
                        }`}
                      >
                        <span className="text-2xl">{ach.icon}</span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">
                            {language === 'hi' ? ach.titleHi : ach.titleEn}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] truncate">
                            {language === 'hi' ? ach.descHi : ach.descEn}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Match History */}
              <div>
                <div className="flex items-center gap-2 text-sm font-bold mb-2.5">
                  <History className="w-4 h-4 text-amber-400" />
                  <span>{t.matchHistory}</span>
                </div>
                {matchHistory.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] royal-card rounded-xl p-4 text-center">
                    {t.noMatchesYet}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {matchHistory.slice(0, 8).map((m) => (
                      <div
                        key={m.id}
                        className="royal-card rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Trophy
                            className={`w-4 h-4 shrink-0 ${
                              m.result === 'win' ? 'text-amber-400' : 'text-slate-500'
                            }`}
                          />
                          <div className="min-w-0">
                            <span className="font-bold capitalize">
                              {m.result === 'win' ? t.wins : t.losses} · #{m.rank}
                            </span>
                            <span className="text-[var(--text-muted)] ml-2 capitalize">
                              {m.mode}
                            </span>
                          </div>
                        </div>
                        <div className="font-num text-amber-300 font-semibold shrink-0">
                          +{m.xpEarned} XP
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

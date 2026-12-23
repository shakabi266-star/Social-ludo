import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trophy, Crown } from 'lucide-react';
import { Language, LeaderboardEntry, PlayerProfile } from '../types';
import { useT } from '../i18n/translations';
import { auth, db, collection, query, orderBy, limit, getDocs } from '../firebase';
import { sound } from '../utils/audio';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  profile: PlayerProfile;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  onClose,
  language,
  profile,
}) => {
  const t = useT(language);
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const myRate =
      profile.totalMatches > 0 ? Math.round((profile.wins / profile.totalMatches) * 100) : 0;
    const myEntry: LeaderboardEntry = {
      uid: profile.uid,
      username: profile.username,
      avatar: profile.avatar,
      level: profile.level,
      xp: profile.xp,
      wins: profile.wins,
      totalMatches: profile.totalMatches,
      winRate: myRate,
    };

    if (!auth.currentUser) {
      setRows([myEntry]);
      return;
    }

    setLoading(true);
    const q = query(collection(db, 'leaderboards'), orderBy('wins', 'desc'), limit(20));
    getDocs(q)
      .then((snap) => {
        const fetched = snap.docs.map((d) => {
          const data = d.data();
          return {
            uid: String(data.uid || d.id),
            username: String(data.username || 'Player'),
            avatar: String(data.avatar || '👑'),
            level: Number(data.level || 1),
            xp: Number(data.xp || 0),
            wins: Number(data.wins || 0),
            totalMatches: Number(data.totalMatches || 0),
            winRate: Number(data.winRate || 0),
          };
        });
        setRows(fetched.length > 0 ? fetched : [myEntry]);
      })
      .catch(() => {
        setRows([myEntry]);
      })
      .finally(() => setLoading(false));
  }, [isOpen, profile]);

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
            className="w-full max-w-lg rounded-2xl royal-glass shadow-2xl overflow-hidden my-auto"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-amber-400" />
                <h2 className="font-royal text-xl font-bold royal-gold-text">
                  {t.leaderboard}
                </h2>
              </div>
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

            <div className="p-5 max-h-[70vh] overflow-y-auto space-y-2">
              {loading ? (
                <div className="text-center text-xs text-[var(--text-muted)] py-8">
                  Loading...
                </div>
              ) : (
                rows.map((row, idx) => {
                  const isMe = row.uid === profile.uid;
                  return (
                    <div
                      key={row.uid}
                      className={`rounded-xl px-4 py-3 flex items-center justify-between gap-3 ${
                        isMe ? 'bg-amber-400/15 border border-amber-400/60' : 'royal-card'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-num text-sm font-extrabold w-6 text-amber-300 shrink-0">
                          {idx === 0 ? <Crown className="w-4 h-4 text-amber-400" /> : `#${idx + 1}`}
                        </span>
                        <span className="text-xl shrink-0">{row.avatar}</span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold truncate">{row.username}</div>
                          <div className="text-[11px] text-[var(--text-muted)] font-num">
                            {t.level} {row.level} · {row.winRate}% {t.winRate}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-num text-sm font-extrabold text-amber-300">
                          {row.wins} {t.wins}
                        </div>
                        <div className="font-num text-[11px] text-[var(--text-muted)]">
                          {row.xp} XP
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              {!auth.currentUser && (
                <p className="text-xs text-[var(--text-muted)] text-center pt-3">
                  {language === 'hi'
                    ? 'ग्लोबल रैंकिंग देखने के लिए Google से लॉगिन करें।'
                    : 'Sign in with Google to view and compete on the global leaderboard.'}
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

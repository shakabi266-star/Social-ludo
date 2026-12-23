import React from 'react';
import { motion } from 'motion/react';
import {
  Bot,
  Users,
  Globe,
  Zap,
  Trophy,
  BarChart3,
  UserCircle2,
  BookOpen,
  MessageSquare,
  Settings,
  Play,
  LogIn,
  LogOut,
  Crown,
  Gamepad2,
} from 'lucide-react';
import { BoardThemeId, GameMode, Language, PlayerProfile } from '../types';
import { useT } from '../i18n/translations';
import { BOARD_THEME_OPTIONS, BoardSurfaceSvg } from './BoardArtwork';
import { xpForLevel } from '../utils/storage';
import { sound } from '../utils/audio';

interface HomePageProps {
  language: Language;
  selectedBoard: BoardThemeId;
  profile: PlayerProfile;
  isSignedIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onQuickPlay: () => void;
  onSelectMode: (mode: GameMode) => void;
  onOpenOnline: () => void;
  onOpenProfile: () => void;
  onOpenLeaderboard: () => void;
  onOpenWorldChat: () => void;
  onOpenRules: () => void;
  onOpenSettings: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  language,
  selectedBoard,
  profile,
  isSignedIn,
  onSignIn,
  onSignOut,
  onQuickPlay,
  onSelectMode,
  onOpenOnline,
  onOpenProfile,
  onOpenLeaderboard,
  onOpenWorldChat,
  onOpenRules,
  onOpenSettings,
}) => {
  const t = useT(language);
  const activeBoardMeta =
    BOARD_THEME_OPTIONS.find((b) => b.id === selectedBoard) || BOARD_THEME_OPTIONS[0];
  const isCompact = selectedBoard === 'madhubani';

  const levelTarget = xpForLevel(profile.level);
  const xpPct = Math.min(100, Math.round(((profile.xp % levelTarget) / levelTarget) * 100));

  return (
    <div id="ludo-home-page" className="min-h-screen w-full royal-canvas flex flex-col justify-between px-4 sm:px-6 py-4 select-none">
      {/* Top Bar Contract: Brand | Nav Actions | Settings */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between gap-4 pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          <div className="w-10 h-10 rounded-xl royal-gold-btn flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5 text-[#1c1204]" />
          </div>
          <h1 className="font-royal text-lg sm:text-2xl font-bold tracking-wide royal-gold-text whitespace-nowrap">
            {t.brandTitle}
          </h1>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-secondary)]">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenLeaderboard();
            }}
            className="hover:text-amber-300 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.leaderboard}
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenProfile();
            }}
            className="hover:text-amber-300 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.profile}
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenRules();
            }}
            className="hover:text-amber-300 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.howToPlay}
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenWorldChat();
            }}
            className="hover:text-amber-300 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.worldChat}
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            id="home-world-chat-btn"
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenWorldChat();
            }}
            className="md:hidden w-10 h-10 rounded-xl royal-card text-[var(--text-primary)] flex items-center justify-center cursor-pointer"
            aria-label={t.worldChat}
            title={t.worldChat}
          >
            <MessageSquare className="w-4 h-4 text-amber-400" />
          </button>

          {/* Settings Gear Button (replaces Audio Icon) */}
          <button
            id="home-settings-btn"
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenSettings();
            }}
            className="w-10 h-10 rounded-xl royal-card hover:border-amber-400/70 text-[var(--text-primary)] hover:text-amber-300 flex items-center justify-center transition cursor-pointer"
            aria-label={t.settings}
            title={t.settings}
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-6xl mx-auto my-auto py-5 sm:py-7 space-y-6">
        {/* Player Profile Strip */}
        <section className="royal-glass rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenProfile();
            }}
            className="flex items-center gap-3 text-left min-w-0 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400/25 to-purple-500/25 border border-amber-400/50 flex items-center justify-center text-2xl shrink-0">
              {profile.avatar}
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-bold truncate group-hover:text-amber-300 transition">
                {profile.username}
              </div>
              <div className="text-xs text-[var(--text-muted)] flex items-center gap-2 font-num">
                <span>{t.level} {profile.level}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.xp} {t.xp}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{profile.playerId}</span>
              </div>
              <div className="mt-1.5 w-36 sm:w-48 h-1.5 rounded-full bg-black/30 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500 transition-all duration-300"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {isSignedIn ? (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onSignOut();
                }}
                className="px-3.5 py-2 rounded-xl royal-card text-xs font-semibold flex items-center gap-1.5 hover:border-rose-400/50 transition cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.signOut}</span>
              </button>
            ) : (
              <button
                id="home-google-signin-btn"
                type="button"
                onClick={() => {
                  sound.playClick();
                  onSignIn();
                }}
                className="px-4 py-2 rounded-xl royal-gold-btn text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t.signInGoogle}</span>
              </button>
            )}
          </div>
        </section>

        {/* Hero Split: Play Now + Live Fusion Board Preview */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 royal-glass rounded-3xl p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div>
              <div className="text-xs font-semibold text-amber-300 mb-2">
                {t.brandTag}
              </div>
              <h2 className="font-royal text-3xl sm:text-4xl font-extrabold leading-tight royal-gold-text">
                {t.brandTitle}
              </h2>
              <p className="mt-2.5 text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed">
                {language === 'hi'
                  ? 'फ्लोरल पेटल और मधुबनी लोक-कला के संगम वाला प्रीमियम 3D लूडो। असली रैंडम 3D पासा, स्मार्ट AI, और दोस्तों के साथ लाइव ऑनलाइन मैच।'
                  : 'Premium 3D Ludo blending Floral Petal mandala and Madhubani folk artwork with authentic random dice physics, smart AI, and real-time online rooms.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                id="home-play-now-btn"
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  sound.playClick();
                  onQuickPlay();
                }}
                className="px-7 py-3.5 rounded-2xl royal-gold-btn font-bold text-sm sm:text-base flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-[#1c1204]" />
                <span>{t.playNow}</span>
              </motion.button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenSettings();
                }}
                className="px-5 py-3.5 rounded-2xl royal-card hover:border-amber-400/60 text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap transition"
              >
                <span>{t.changeBoard}</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenSettings();
            }}
            className="lg:col-span-5 royal-glass rounded-3xl p-4 sm:p-5 flex items-center gap-4 text-left hover:border-amber-400/70 transition cursor-pointer group"
          >
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border-2 border-amber-400/70 shadow-xl shrink-0 group-hover:scale-[1.03] transition">
              <BoardSurfaceSvg theme={selectedBoard} isMini />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-amber-300">
                {t.activeBoard}
              </div>
              <div className="font-royal text-lg font-bold leading-snug mt-0.5">
                {language === 'hi' ? activeBoardMeta.labelHi : activeBoardMeta.labelEn}
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2">
                {language === 'hi' ? activeBoardMeta.descHi : activeBoardMeta.descEn}
              </p>
              <div className="mt-2.5 text-xs font-semibold text-amber-300 underline underline-offset-4">
                {t.chooseTheme}
              </div>
            </div>
          </button>
        </section>

        {/* Game Modes Grid */}
        <section
          className={`grid ${
            isCompact
              ? 'grid-cols-2 md:grid-cols-5 gap-2.5'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3'
          }`}
        >
          {[
            { id: 'quick_play', title: t.quickPlay, icon: Zap, color: 'text-amber-300', onClick: onQuickPlay },
            { id: 'computer', title: t.computerMode, icon: Bot, color: 'text-emerald-400', onClick: () => onSelectMode('vs_bots') },
            { id: 'friends', title: t.playWithFriends, icon: Users, color: 'text-cyan-400', onClick: () => onSelectMode('friends') },
            { id: 'local', title: t.localMultiplayer, icon: Gamepad2, color: 'text-rose-400', onClick: () => onSelectMode('local') },
            { id: 'online', title: t.onlineMultiplayer, icon: Globe, color: 'text-violet-300', onClick: onOpenOnline },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                id={`mode-btn-${item.id}`}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  sound.playClick();
                  item.onClick();
                }}
                className={`royal-glass rounded-2xl ${
                  isCompact ? 'p-3' : 'p-4'
                } flex flex-col items-start gap-2.5 text-left hover:border-amber-400/75 transition cursor-pointer`}
              >
                <div className={`w-10 h-10 rounded-xl royal-card flex items-center justify-center ${item.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold leading-snug">
                  {item.title}
                </span>
              </motion.button>
            );
          })}
        </section>

        {/* Secondary Actions Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: t.statistics, icon: BarChart3, onClick: onOpenProfile },
            { label: t.leaderboard, icon: Trophy, onClick: onOpenLeaderboard },
            { label: t.profile, icon: UserCircle2, onClick: onOpenProfile },
            { label: t.howToPlay, icon: BookOpen, onClick: onOpenRules },
          ].map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.label}
                type="button"
                onClick={() => {
                  sound.playClick();
                  btn.onClick();
                }}
                className="royal-card rounded-xl px-3.5 py-3 flex items-center gap-2.5 text-xs sm:text-sm font-semibold hover:border-amber-400/60 transition cursor-pointer"
              >
                <Icon className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="truncate">{btn.label}</span>
              </button>
            );
          })}
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="w-full max-w-6xl mx-auto pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span>{t.brandTitle}</span>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onOpenWorldChat();
          }}
          className="hover:text-amber-300 transition cursor-pointer"
        >
          {t.worldChat}
        </button>
      </footer>
    </div>
  );
};

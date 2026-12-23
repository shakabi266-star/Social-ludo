import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Settings,
  Check,
  Lock,
  Languages,
  LayoutGrid,
  Monitor,
  Volume2,
  Gamepad2,
  ScrollText,
  Palette,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  AnimationSpeed,
  AppearanceTheme,
  BoardThemeId,
  GameSettings,
  GraphicsQuality,
  Language,
} from '../types';
import { BOARD_THEME_OPTIONS, BoardSurfaceSvg } from './BoardArtwork';
import { useT } from '../i18n/translations';
import { sound } from '../utils/audio';

type SettingsTab =
  | 'language'
  | 'boards'
  | 'graphics'
  | 'sound'
  | 'gameplay'
  | 'rules'
  | 'appearance'
  | 'other';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onResetSettings: () => void;
  playerLevel: number;
  unlockedThemes: BoardThemeId[];
  onOpenRules?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetSettings,
  playerLevel,
  unlockedThemes,
  onOpenRules,
}) => {
  const t = useT(settings.language);
  const [activeTab, setActiveTab] = useState<SettingsTab>('language');
  const [infoToast, setInfoToast] = useState<string | null>(null);

  const patch = <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    sound.playClick();
    onUpdateSettings({ ...settings, [key]: value });
  };

  const patchRule = <K extends keyof GameSettings['rules']>(
    key: K,
    value: GameSettings['rules'][K]
  ) => {
    sound.playClick();
    onUpdateSettings({
      ...settings,
      rules: { ...settings.rules, [key]: value },
    });
  };

  const tabs: { id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'language', label: t.tabLanguage, icon: Languages },
    { id: 'boards', label: t.tabBoards, icon: LayoutGrid },
    { id: 'graphics', label: t.tabGraphics, icon: Monitor },
    { id: 'sound', label: t.tabSound, icon: Volume2 },
    { id: 'gameplay', label: t.tabGameplay, icon: Gamepad2 },
    { id: 'rules', label: t.tabRules, icon: ScrollText },
    { id: 'appearance', label: t.tabAppearance, icon: Palette },
    { id: 'other', label: t.tabOther, icon: Info },
  ];

  const ToggleRow: React.FC<{
    label: string;
    checked: boolean;
    onToggle: () => void;
  }> = ({ label, checked, onToggle }) => (
    <div className="flex items-center justify-between gap-4 py-3 px-4 rounded-xl royal-card">
      <span className="text-sm font-medium">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
          checked ? 'bg-amber-400' : 'bg-slate-700'
        }`}
      >
        <span
          className={`block w-5 h-5 rounded-full bg-slate-950 shadow-sm transform transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  const VolumeSlider: React.FC<{
    label: string;
    value: number;
    onChange: (v: number) => void;
  }> = ({ label, value, onChange }) => (
    <div className="py-3 px-4 rounded-xl royal-card space-y-2">
      <div className="flex items-center justify-between text-sm font-medium">
        <span>{label}</span>
        <span className="font-num text-amber-300 font-bold">{value}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-amber-400 cursor-pointer"
      />
    </div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="settings-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
        >
          <motion.div
            id="settings-modal-panel"
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-2xl royal-glass shadow-2xl overflow-hidden my-auto flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)] shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl royal-gold-btn flex items-center justify-center">
                  <Settings className="w-5 h-5 text-[#1c1204]" />
                </div>
                <div>
                  <h2 className="font-royal text-lg sm:text-xl font-bold royal-gold-text">
                    {t.settings}
                  </h2>
                </div>
              </div>

              <button
                id="settings-close-btn"
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                className="w-9 h-9 rounded-xl royal-card flex items-center justify-center cursor-pointer"
                aria-label="Close Settings"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs Navigation */}
            <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] flex items-center gap-1.5 overflow-x-auto shrink-0">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`settings-tab-${tab.id}`}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setActiveTab(tab.id);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition cursor-pointer ${
                      active
                        ? 'royal-gold-btn font-bold'
                        : 'royal-card text-[var(--text-secondary)] hover:text-amber-300'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              {infoToast && (
                <div className="px-4 py-2 rounded-xl bg-amber-400/20 border border-amber-400/50 text-xs font-semibold text-amber-200">
                  {infoToast}
                </div>
              )}

              {/* LANGUAGE TAB (English / Hindi) */}
              {activeTab === 'language' && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold">{t.language}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(
                      [
                        { id: 'en', title: 'English', sub: 'Switch entire interface to English' },
                        { id: 'hi', title: 'हिंदी (Hindi)', sub: 'पूरा गेम और सेटिंग्स हिंदी में बदलें' },
                      ] as { id: Language; title: string; sub: string }[]
                    ).map((lang) => {
                      const active = settings.language === lang.id;
                      return (
                        <button
                          key={lang.id}
                          id={`lang-option-${lang.id}`}
                          type="button"
                          onClick={() => patch('language', lang.id)}
                          className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between gap-3 ${
                            active
                              ? 'bg-amber-400/15 border-amber-400 ring-1 ring-amber-400/50'
                              : 'royal-card hover:border-amber-400/50'
                          }`}
                        >
                          <div>
                            <div className="text-base font-bold">{lang.title}</div>
                            <div className="text-xs text-[var(--text-muted)] mt-0.5">{lang.sub}</div>
                          </div>
                          {active && (
                            <div className="w-7 h-7 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                              <Check className="w-4 h-4 stroke-[3]" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* BOARDS & THEMES TAB */}
              {activeTab === 'boards' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold">{t.chooseTheme}</h3>
                    <span className="text-xs text-[var(--text-muted)] font-num">
                      {t.level} {playerLevel}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {BOARD_THEME_OPTIONS.map((opt) => {
                      const isUnlocked =
                        opt.unlockLevel <= playerLevel || unlockedThemes.includes(opt.id);
                      const isSelected = settings.boardTheme === opt.id;
                      return (
                        <button
                          key={opt.id}
                          id={`board-option-${opt.id}`}
                          type="button"
                          disabled={!isUnlocked}
                          onClick={() => isUnlocked && patch('boardTheme', opt.id)}
                          className={`relative p-2.5 rounded-xl border text-left transition flex flex-col ${
                            !isUnlocked
                              ? 'royal-card opacity-60 cursor-not-allowed'
                              : isSelected
                              ? 'bg-amber-400/15 border-amber-400 ring-1 ring-amber-400/50 cursor-pointer'
                              : 'royal-card hover:border-amber-400/60 cursor-pointer'
                          }`}
                        >
                          <div className="relative w-full aspect-square rounded-lg overflow-hidden mb-2 border border-white/15">
                            <BoardSurfaceSvg theme={opt.id} isMini />
                            {!isUnlocked && (
                              <div className="absolute inset-0 bg-black/65 flex flex-col items-center justify-center gap-1 text-amber-300 text-xs font-bold">
                                <Lock className="w-5 h-5" />
                                <span>{t.unlockAtLvl} {opt.unlockLevel}</span>
                              </div>
                            )}
                            {isSelected && (
                              <div className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow">
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </div>
                            )}
                          </div>
                          <div className="text-[10px] text-[var(--text-muted)] flex items-center gap-1.5">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: opt.accentHex }}
                            />
                            <span>{settings.language === 'hi' ? opt.layoutTagHi : opt.layoutTagEn}</span>
                          </div>
                          <div className="text-xs font-bold mt-0.5 leading-tight truncate">
                            {settings.language === 'hi' ? opt.labelHi : opt.labelEn}
                          </div>
                          <p className="text-[10px] text-[var(--text-muted)] mt-0.5 line-clamp-2">
                            {settings.language === 'hi' ? opt.descHi : opt.descEn}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* GRAPHICS TAB */}
              {activeTab === 'graphics' && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold">{t.graphicsQuality}</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {(
                      [
                        { id: 'low', label: t.low },
                        { id: 'medium', label: t.medium },
                        { id: 'high', label: t.high },
                        { id: 'ultra', label: t.ultra },
                      ] as { id: GraphicsQuality; label: string }[]
                    ).map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => patch('graphics', q.id)}
                        className={`py-3.5 px-3 rounded-xl border text-sm font-bold transition cursor-pointer ${
                          settings.graphics === q.id
                            ? 'royal-gold-btn'
                            : 'royal-card hover:border-amber-400/50'
                        }`}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* SOUND MIXER TAB */}
              {activeTab === 'sound' && (
                <div className="space-y-2.5">
                  <ToggleRow
                    label={t.bgMusic}
                    checked={settings.musicEnabled}
                    onToggle={() => patch('musicEnabled', !settings.musicEnabled)}
                  />
                  <VolumeSlider
                    label={t.masterVolume}
                    value={settings.masterVolume}
                    onChange={(v) => onUpdateSettings({ ...settings, masterVolume: v })}
                  />
                  <VolumeSlider
                    label={t.musicVolume}
                    value={settings.musicVolume}
                    onChange={(v) => onUpdateSettings({ ...settings, musicVolume: v })}
                  />
                  <VolumeSlider
                    label={t.diceSound}
                    value={settings.diceVolume}
                    onChange={(v) => onUpdateSettings({ ...settings, diceVolume: v })}
                  />
                  <VolumeSlider
                    label={t.moveSound}
                    value={settings.moveVolume}
                    onChange={(v) => onUpdateSettings({ ...settings, moveVolume: v })}
                  />
                  <VolumeSlider
                    label={t.buttonSound}
                    value={settings.buttonVolume}
                    onChange={(v) => onUpdateSettings({ ...settings, buttonVolume: v })}
                  />
                </div>
              )}

              {/* GAMEPLAY TAB */}
              {activeTab === 'gameplay' && (
                <div className="space-y-2.5">
                  <div className="py-3 px-4 rounded-xl royal-card flex items-center justify-between gap-3">
                    <span className="text-sm font-medium">{t.animationSpeed}</span>
                    <div className="flex gap-1">
                      {(
                        [
                          { id: 'slow', label: t.slow },
                          { id: 'normal', label: t.normal },
                          { id: 'fast', label: t.fast },
                        ] as { id: AnimationSpeed; label: string }[]
                      ).map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => patch('animationSpeed', sp.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                            settings.animationSpeed === sp.id ? 'royal-gold-btn' : 'bg-black/25 text-[var(--text-secondary)]'
                          }`}
                        >
                          {sp.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <ToggleRow
                    label={t.autoMove}
                    checked={settings.autoMove}
                    onToggle={() => patch('autoMove', !settings.autoMove)}
                  />
                  <ToggleRow
                    label={t.highlightLegal}
                    checked={settings.highlightLegalMoves}
                    onToggle={() => patch('highlightLegalMoves', !settings.highlightLegalMoves)}
                  />
                  <ToggleRow
                    label={t.vibration}
                    checked={settings.vibration}
                    onToggle={() => patch('vibration', !settings.vibration)}
                  />
                  <ToggleRow
                    label={t.showHints}
                    checked={settings.showHints}
                    onToggle={() => patch('showHints', !settings.showHints)}
                  />
                  <div className="py-3 px-4 rounded-xl royal-card flex items-center justify-between gap-3">
                    <span className="text-sm font-medium">{t.turnTimer}</span>
                    <div className="flex gap-1">
                      {[10, 15, 20, 30].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => patchRule('turnTimerSeconds', sec)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-num font-bold cursor-pointer ${
                            settings.rules.turnTimerSeconds === sec
                              ? 'royal-gold-btn'
                              : 'bg-black/25 text-[var(--text-secondary)]'
                          }`}
                        >
                          {sec}s
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* RULES TAB */}
              {activeTab === 'rules' && (
                <div className="space-y-2.5">
                  <ToggleRow
                    label={t.threeSixesRule}
                    checked={settings.rules.threeSixesRule}
                    onToggle={() => patchRule('threeSixesRule', !settings.rules.threeSixesRule)}
                  />
                  <ToggleRow
                    label={t.captureBonus}
                    checked={settings.rules.captureBonus}
                    onToggle={() => patchRule('captureBonus', !settings.rules.captureBonus)}
                  />
                  <ToggleRow
                    label={t.homeBonus}
                    checked={settings.rules.homeBonus}
                    onToggle={() => patchRule('homeBonus', !settings.rules.homeBonus)}
                  />
                  <ToggleRow
                    label={t.safeZones}
                    checked={settings.rules.safeZonesEnabled}
                    onToggle={() => patchRule('safeZonesEnabled', !settings.rules.safeZonesEnabled)}
                  />
                  <div className="py-3 px-4 rounded-xl royal-card flex items-center justify-between gap-3">
                    <span className="text-sm font-medium">{t.gameTimer}</span>
                    <div className="flex gap-1">
                      {[
                        { val: 0, label: t.unlimited },
                        { val: 5, label: '5m' },
                        { val: 10, label: '10m' },
                        { val: 15, label: '15m' },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => patchRule('gameTimerMinutes', opt.val)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            settings.rules.gameTimerMinutes === opt.val
                              ? 'royal-gold-btn'
                              : 'bg-black/25 text-[var(--text-secondary)]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {onOpenRules && (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onClose();
                        onOpenRules();
                      }}
                      className="w-full py-3 px-4 rounded-xl royal-card hover:border-amber-400/60 text-sm font-semibold text-amber-300 cursor-pointer"
                    >
                      {t.howToPlay}
                    </button>
                  )}
                </div>
              )}

              {/* APPEARANCE TAB */}
              {activeTab === 'appearance' && (
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      { id: 'royal_gold', label: t.themeRoyalGold, swatch: 'linear-gradient(135deg,#070b1a,#261852,#f5c451)' },
                      { id: 'dark', label: t.themeDark, swatch: 'linear-gradient(135deg,#090c12,#1e293b,#fbbf24)' },
                      { id: 'light', label: t.themeLight, swatch: 'linear-gradient(135deg,#f7f3ea,#e6dac2,#b87c14)' },
                      { id: 'classic', label: t.themeClassic, swatch: 'linear-gradient(135deg,#0d2b1e,#14532d,#facc15)' },
                    ] as { id: AppearanceTheme; label: string; swatch: string }[]
                  ).map((ap) => {
                    const active = settings.appearance === ap.id;
                    return (
                      <button
                        key={ap.id}
                        type="button"
                        onClick={() => patch('appearance', ap.id)}
                        className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                          active
                            ? 'border-amber-400 bg-amber-400/15 ring-1 ring-amber-400/50'
                            : 'royal-card hover:border-amber-400/50'
                        }`}
                      >
                        <div
                          className="w-full h-14 rounded-xl mb-2.5 border border-white/20"
                          style={{ background: ap.swatch }}
                        />
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold">{ap.label}</span>
                          {active && <Check className="w-4 h-4 text-amber-400" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* OTHER TAB */}
              {activeTab === 'other' && (
                <div className="space-y-2.5">
                  <div className="p-4 rounded-xl royal-card space-y-1">
                    <div className="text-sm font-bold">{t.aboutGame}</div>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      Royal Ludo combines traditional 15×15 authentic Ludo gameplay, fair random 3D dice physics, Floral Petal & Madhubani folk art fusion, and real-time online multiplayer.
                    </p>
                  </div>
                  <div className="p-4 rounded-xl royal-card space-y-1">
                    <div className="text-sm font-bold">{t.privacyPolicy}</div>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      Preferences are saved locally. When signed in with Google, your email is stored strictly in an owner-only private document while public rankings display only your chosen username, avatar, and stats.
                    </p>
                  </div>
                  <div className="p-4 rounded-xl royal-card space-y-1">
                    <div className="text-sm font-bold">{t.terms}</div>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      Fair play applies to all online rooms. Dice results are generated independently using unbiased randomness.
                    </p>
                  </div>
                  <button
                    id="settings-reset-btn"
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onResetSettings();
                      setInfoToast(t.resetConfirm);
                      setTimeout(() => setInfoToast(null), 2500);
                    }}
                    className="w-full py-3 px-4 rounded-xl border border-rose-400/50 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {t.resetSettings}
                  </button>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3 shrink-0">
              <span className="text-xs text-[var(--text-muted)] truncate">
                {t.savedAuto}
              </span>
              <button
                id="settings-done-btn"
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                className="px-6 py-2 rounded-xl royal-gold-btn text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                {t.done}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

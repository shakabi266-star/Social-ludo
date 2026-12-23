import React from 'react';
import { motion } from 'motion/react';
import { BoardThemeId, Language, PlayerColor } from '../types';
import { useT } from '../i18n/translations';

interface DiceRollerProps {
  value: number | null;
  isRolling: boolean;
  canRoll: boolean;
  activeColor: PlayerColor;
  onRoll: () => void;
  isBotTurn: boolean;
  isWaitingRemote?: boolean;
  boardTheme?: BoardThemeId;
  language?: Language;
}

// Exact 3D Euler rotation so the requested face (1..6) points straight toward the camera!
// Face 1 = front (0,0), Face 2 = right (-90Y), Face 3 = top (-90X),
// Face 4 = bottom (+90X), Face 5 = left (+90Y), Face 6 = back (+180Y)
const FACE_ROTATIONS: Record<number, { rotateX: number; rotateY: number }> = {
  1: { rotateX: 0, rotateY: 0 },
  2: { rotateX: 0, rotateY: -90 },
  3: { rotateX: -90, rotateY: 0 },
  4: { rotateX: 90, rotateY: 0 },
  5: { rotateX: 0, rotateY: 90 },
  6: { rotateX: 0, rotateY: 180 },
};

const PIP_COLORS: Record<PlayerColor, string> = {
  green: '#059669',
  yellow: '#d97706',
  blue: '#2563eb',
  red: '#dc2626',
};

const DICE_THEMES: Record<string, { faceBg: string; border: string; pipOverride?: string }> = {
  royal_gold: {
    faceBg: 'linear-gradient(145deg, #fffdf5 0%, #f5e6bf 100%)',
    border: '#d4a017',
  },
  diamond: {
    faceBg: 'linear-gradient(145deg, #f0f9ff 0%, #bae6fd 100%)',
    border: '#38bdf8',
  },
  neon_cyber: {
    faceBg: 'linear-gradient(145deg, #0f172a 0%, #1e1b4b 100%)',
    border: '#22d3ee',
    pipOverride: '#22d3ee',
  },
  wooden: {
    faceBg: 'linear-gradient(145deg, #f5e0c2 0%, #deb887 100%)',
    border: '#7c4a1d',
  },
  marble: {
    faceBg: 'linear-gradient(145deg, #ffffff 0%, #e5e7eb 100%)',
    border: '#9ca3af',
  },
  galaxy: {
    faceBg: 'linear-gradient(145deg, #1e1b4b 0%, #312e81 100%)',
    border: '#c084fc',
    pipOverride: '#fde047',
  },
  default: {
    faceBg: 'linear-gradient(145deg, #ffffff 0%, #f1f5f9 100%)',
    border: '#d4a017',
  },
};

const PIP_LAYOUTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const DieFaceGrid: React.FC<{ face: number; pipColor: string }> = ({ face, pipColor }) => {
  const active = PIP_LAYOUTS[face] || [];
  return (
    <div className="w-full h-full grid grid-cols-3 grid-rows-3 p-2 place-items-center">
      {Array.from({ length: 9 }).map((_, idx) => (
        <div key={idx} className="w-full h-full flex items-center justify-center">
          {active.includes(idx) && (
            <span
              className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full shadow-inner block"
              style={{
                backgroundColor: pipColor,
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.45)',
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
};

export const DiceRoller: React.FC<DiceRollerProps> = ({
  value,
  isRolling,
  canRoll,
  activeColor,
  onRoll,
  isBotTurn,
  isWaitingRemote = false,
  boardTheme,
  language,
}) => {
  const activeLang: Language = language ?? 'en';
  const activeTheme: BoardThemeId = boardTheme ?? 'royal_fusion';
  const t = useT(activeLang);
  const shownValue = value && value >= 1 && value <= 6 ? value : 1;
  const targetRot = FACE_ROTATIONS[shownValue];
  const isSix = value === 6 && !isRolling;
  const themeStyle = DICE_THEMES[activeTheme] || DICE_THEMES.default;
  const pipColor = themeStyle.pipOverride || PIP_COLORS[activeColor];
  const interactive = canRoll && !isBotTurn && !isWaitingRemote && !isRolling;

  const size = 60;
  const half = size / 2;

  const faceTransforms = [
    { face: 1, transform: `rotateY(0deg) translateZ(${half}px)` },
    { face: 2, transform: `rotateY(90deg) translateZ(${half}px)` },
    { face: 3, transform: `rotateX(90deg) translateZ(${half}px)` },
    { face: 4, transform: `rotateX(-90deg) translateZ(${half}px)` },
    { face: 5, transform: `rotateY(-90deg) translateZ(${half}px)` },
    { face: 6, transform: `rotateY(180deg) translateZ(${half}px)` },
  ];

  return (
    <div className="flex flex-col items-center justify-center select-none">
      <button
        id="ludo-dice-roller-btn"
        type="button"
        onClick={interactive ? onRoll : undefined}
        disabled={!interactive}
        aria-label={interactive ? t.tapToRoll : t.rolling}
        className={`relative flex items-center justify-center p-2.5 rounded-2xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
          interactive
            ? 'cursor-pointer hover:scale-105 active:scale-95'
            : 'cursor-default opacity-95'
        }`}
      >
        {/* Subtle turn glow beneath die */}
        {interactive && (
          <motion.div
            animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0.7, 0.35] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(245,196,81,0.55) 0%, rgba(245,196,81,0) 70%)',
            }}
          />
        )}

        {/* 3D Scene & Shadow */}
        <div className="flex flex-col items-center">
          <div className="dice-scene" style={{ width: size, height: size }}>
            <motion.div
              className="dice-cube w-full h-full"
              animate={
                isRolling
                  ? {
                      rotateX: [0, 290, 540, 720 + targetRot.rotateX],
                      rotateY: [0, 340, 620, 720 + targetRot.rotateY],
                      y: [0, -18, 4, -8, 0],
                      scale: [1, 1.1, 0.96, 1.04, 1],
                    }
                  : {
                      rotateX: targetRot.rotateX,
                      rotateY: targetRot.rotateY,
                      y: 0,
                      scale: isSix ? 1.06 : 1,
                    }
              }
              transition={
                isRolling
                  ? { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 0.25, ease: [0.16, 1, 0.3, 1] }
              }
            >
              {faceTransforms.map(({ face, transform }) => (
                <div
                  key={face}
                  className="dice-face"
                  style={{
                    transform,
                    background: themeStyle.faceBg,
                    border: `2px solid ${themeStyle.border}`,
                    boxShadow: 'inset 0 2px 6px rgba(255,255,255,0.65), 0 2px 8px rgba(0,0,0,0.28)',
                  }}
                >
                  <DieFaceGrid face={face} pipColor={pipColor} />
                </div>
              ))}
            </motion.div>
          </div>
          {/* Ground shadow */}
          <div
            className="mt-2 h-2 rounded-full bg-black/45 blur-[3px] transition-transform"
            style={{ width: isRolling ? 38 : 48 }}
          />
        </div>
      </button>

      {/* Numeric Readout + Clear Status Label */}
      <div className="mt-0.5 text-center min-h-[20px] flex items-center justify-center gap-2">
        {value !== null && !isRolling && (
          <span className="font-num text-xs font-extrabold text-amber-300">
            {value}
          </span>
        )}
        {isRolling ? (
          <span className="text-xs font-semibold text-amber-300 animate-pulse">
            {t.rolling}
          </span>
        ) : isSix ? (
          <span className="text-xs font-bold text-amber-300">
            {t.bonusRoll}
          </span>
        ) : interactive ? (
          <span className="text-xs font-semibold text-amber-200">
            {t.tapToRoll}
          </span>
        ) : isBotTurn ? (
          <span className="text-xs text-slate-400">{t.aiThinking}</span>
        ) : isWaitingRemote ? (
          <span className="text-xs text-slate-400">{t.waitingOpponent}</span>
        ) : null}
      </div>
    </div>
  );
};

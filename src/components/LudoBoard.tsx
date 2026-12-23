import React from 'react';
import { motion } from 'motion/react';
import { BoardThemeId, GraphicsQuality, Player, Token, TokenFilterId } from '../types';
import { getTokenCoordinate, isSafeStep } from '../utils/boardCoordinates';
import { BoardSurfaceSvg } from './BoardArtwork';

interface LudoBoardProps {
  players: Player[];
  activePlayer: Player;
  validTokenIds: string[];
  movingTokenId: string | null;
  onTokenClick: (tokenId: string) => void;
  isBotTurn: boolean;
  boardTheme: BoardThemeId;
  tokenFilter?: TokenFilterId;
  highlightLegal?: boolean;
  showHints?: boolean;
  safeZonesEnabled?: boolean;
  graphics?: GraphicsQuality;
}

const TOKEN_VISUALS = {
  green: 'from-emerald-300 via-emerald-500 to-emerald-800',
  yellow: 'from-yellow-200 via-amber-400 to-amber-700',
  blue: 'from-sky-300 via-blue-500 to-blue-800',
  red: 'from-rose-300 via-rose-500 to-rose-800',
};

const FRAME_STYLES: Record<BoardThemeId, { outer: string; inner: string; starFill: string; starStroke: string }> = {
  royal_fusion: {
    outer: 'bg-gradient-to-br from-[#2a1d54] via-[#13183d] to-[#3d2148] border-[3px] border-[#f5c451] shadow-[0_22px_50px_rgba(0,0,0,0.7),0_0_24px_rgba(245,196,81,0.2)]',
    inner: 'border-2 border-[#f5c451]/90',
    starFill: '#f5c451',
    starStroke: '#0c1230',
  },
  petal: {
    outer: 'bg-[#fbcfe8] border-4 border-[#0f1d3d] shadow-[0_18px_45px_rgba(15,29,61,0.65)] ring-4 ring-[#f9a8d4]/60',
    inner: 'border-2 border-[#0f1d3d]',
    starFill: '#fbbf24',
    starStroke: '#0f1d3d',
  },
  madhubani: {
    outer: 'bg-[#e6d5b8] border-4 border-[#292019] shadow-[0_16px_40px_rgba(0,0,0,0.65)] ring-2 ring-[#b5976d]',
    inner: 'border-2 border-[#292019]',
    starFill: '#f59e0b',
    starStroke: '#292019',
  },
  royal_gold: {
    outer: 'bg-gradient-to-br from-[#1d224f] to-[#0a0d24] border-[3px] border-[#f5c451] shadow-[0_20px_50px_rgba(0,0,0,0.75)]',
    inner: 'border-2 border-[#f5c451]',
    starFill: '#f5c451',
    starStroke: '#0a0d24',
  },
  wooden: {
    outer: 'bg-gradient-to-br from-[#7c4a1d] to-[#4a280d] border-4 border-[#c99b52] shadow-[0_20px_45px_rgba(0,0,0,0.7)]',
    inner: 'border-2 border-[#543011]',
    starFill: '#fbbf24',
    starStroke: '#4a280d',
  },
  marble: {
    outer: 'bg-gradient-to-br from-[#e2e8f0] to-[#cbd5e1] border-[3px] border-[#b45309] shadow-[0_20px_45px_rgba(0,0,0,0.5)]',
    inner: 'border-2 border-[#94a3b8]',
    starFill: '#d97706',
    starStroke: '#1e293b',
  },
  diamond: {
    outer: 'bg-gradient-to-br from-[#0284c7] via-[#38bdf8] to-[#0369a1] border-[3px] border-[#e0f2fe] shadow-[0_20px_50px_rgba(14,165,233,0.35)]',
    inner: 'border-2 border-[#bae6fd]',
    starFill: '#f0f9ff',
    starStroke: '#0369a1',
  },
  neon_cyber: {
    outer: 'bg-[#09091f] border-[3px] border-[#22d3ee] shadow-[0_0_32px_rgba(34,211,238,0.4)]',
    inner: 'border-2 border-[#e879f9]',
    starFill: '#e879f9',
    starStroke: '#09091f',
  },
  galaxy: {
    outer: 'bg-gradient-to-br from-[#1e1044] via-[#2e1065] to-[#0f172a] border-[3px] border-[#fde047] shadow-[0_0_36px_rgba(168,85,247,0.38)]',
    inner: 'border-2 border-[#c084fc]',
    starFill: '#fde047',
    starStroke: '#1e1044',
  },
};

const SAFE_GRID_POSITIONS = [
  { col: 2, row: 7 },
  { col: 7, row: 3 },
  { col: 9, row: 2 },
  { col: 13, row: 7 },
  { col: 14, row: 9 },
  { col: 9, row: 13 },
  { col: 7, row: 14 },
  { col: 3, row: 9 },
];

const SafeStarIcon: React.FC<{ fill: string; stroke: string }> = ({ fill, stroke }) => (
  <svg viewBox="0 0 24 24" className="w-full h-full p-[18%] drop-shadow-sm" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M12 2.4l2.75 6.4 6.95.62-5.28 4.6 1.58 6.98L12 17.3l-6 3.7 1.58-6.98-5.28-4.6 6.95-.62L12 2.4z"
      fill={fill}
      stroke={stroke}
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

function matchesTokenFilter(token: Token, filter: TokenFilterId): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'yard':
      return token.step === -1;
    case 'active':
      return token.step >= 0 && token.step < 56 && !token.isFinished;
    case 'home':
      return token.step === 56 || token.isFinished;
    case 'safe':
      return token.step >= 0 && token.step < 56 && isSafeStep(token.color, token.step);
    default:
      return true;
  }
}

export const LudoBoard: React.FC<LudoBoardProps> = ({
  players,
  activePlayer,
  validTokenIds,
  movingTokenId,
  onTokenClick,
  isBotTurn,
  boardTheme,
  tokenFilter,
  highlightLegal = true,
  showHints = true,
  safeZonesEnabled = true,
  graphics = 'high',
}) => {
  const activeFilter: TokenFilterId = tokenFilter ?? 'all';
  const frame = FRAME_STYLES[boardTheme] || FRAME_STYLES.royal_fusion;

  const allTokens: { token: Token; player: Player }[] = [];
  players.forEach((p) => {
    p.tokens.forEach((t) => {
      allTokens.push({ token: t, player: p });
    });
  });

  const cellTokenGroups: Record<string, { token: Token; player: Player }[]> = {};
  allTokens.forEach((item) => {
    const coord = getTokenCoordinate(item.player.color, item.token.index, item.token.step);
    const key = `${coord.x.toFixed(1)}_${coord.y.toFixed(1)}`;
    if (!cellTokenGroups[key]) cellTokenGroups[key] = [];
    cellTokenGroups[key].push(item);
  });

  const isCompactBoard = boardTheme === 'madhubani';

  return (
    <div
      id={`ludo-board-theme-${boardTheme}`}
      className={`relative w-full ${
        isCompactBoard
          ? 'max-w-[390px] sm:max-w-[445px] md:max-w-[485px] p-2'
          : 'max-w-[420px] sm:max-w-[480px] md:max-w-[520px] p-2.5 sm:p-3.5'
      } aspect-square rounded-2xl transition-colors duration-200 select-none ${frame.outer}`}
    >
      {/* Subtle 3D glossy sheen on High/Ultra graphics */}
      {(graphics === 'high' || graphics === 'ultra') && (
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background:
              'linear-gradient(135deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 42%)',
          }}
        />
      )}

      {boardTheme === 'petal' && (
        <div
          aria-hidden="true"
          className="absolute inset-1 rounded-xl border border-dashed border-[#be185d]/45 pointer-events-none"
        />
      )}

      <div className={`relative w-full h-full rounded-xl overflow-hidden shadow-inner ${frame.inner}`}>
        <div className="absolute inset-0 pointer-events-none">
          <BoardSurfaceSvg theme={boardTheme} />
        </div>

        {/* Safe Stars Layer */}
        {safeZonesEnabled && (
          <div className="absolute inset-0 grid grid-cols-15 grid-rows-15 pointer-events-none">
            {SAFE_GRID_POSITIONS.map((pos, idx) => (
              <div
                key={idx}
                style={{ gridColumn: pos.col, gridRow: pos.row }}
                className="flex items-center justify-center"
              >
                <SafeStarIcon fill={frame.starFill} stroke={frame.starStroke} />
              </div>
            ))}
          </div>
        )}

        {/* Interactive 3D Tokens Layer */}
        {Object.entries(cellTokenGroups).map(([, groupItems]) => {
          const count = groupItems.length;
          return groupItems.map((item, stackIdx) => {
            const { token, player } = item;
            const coord = getTokenCoordinate(player.color, token.index, token.step);
            const isSelectable =
              validTokenIds.includes(token.id) &&
              activePlayer?.color === player.color &&
              !activePlayer?.isBot;
            const isMoving = movingTokenId === token.id;
            const isFilterMatch = matchesTokenFilter(token, activeFilter);
            const isDimmed = activeFilter !== 'all' && !isFilterMatch && !isSelectable && !isMoving;

            let offsetX = 0;
            let offsetY = 0;
            if (count > 1 && token.step !== -1) {
              const offsets = [
                { x: -15, y: -15 },
                { x: 15, y: 15 },
                { x: 15, y: -15 },
                { x: -15, y: 15 },
              ];
              const o = offsets[stackIdx % offsets.length];
              offsetX = o.x;
              offsetY = o.y;
            }

            return (
              <motion.div
                key={token.id}
                id={`token-${token.id}`}
                layout
                initial={false}
                animate={{
                  left: `${(coord.x / 15) * 100}%`,
                  top: `${(coord.y / 15) * 100}%`,
                  x: `${offsetX}%`,
                  y: `${offsetY}%`,
                  opacity: isDimmed ? 0.24 : 1,
                  scale: isMoving
                    ? 1.32
                    : isSelectable && highlightLegal
                    ? [1, 1.14, 1]
                    : activeFilter !== 'all' && isFilterMatch
                    ? 1.08
                    : 1,
                  zIndex: isMoving ? 40 : isSelectable ? 30 : isFilterMatch ? 24 + stackIdx : 18 + stackIdx,
                }}
                transition={
                  isMoving
                    ? { type: 'spring', damping: 18, stiffness: 210 }
                    : isSelectable && highlightLegal
                    ? { repeat: Infinity, duration: 1.15 }
                    : { type: 'spring', damping: 20, stiffness: 185 }
                }
                style={{
                  width: `${(1 / 15) * 100}%`,
                  height: `${(1 / 15) * 100}%`,
                  position: 'absolute',
                }}
                onClick={isSelectable && !isBotTurn ? () => onTokenClick(token.id) : undefined}
                className={`flex items-center justify-center p-0.5 select-none ${
                  isSelectable && !isBotTurn ? 'cursor-pointer' : 'pointer-events-none'
                }`}
                title={`${player.name} · Pawn ${token.index + 1}`}
              >
                <div
                  className={`relative w-full h-full max-w-[28px] max-h-[28px] sm:max-w-[34px] sm:max-h-[34px] rounded-full bg-gradient-to-br ${
                    TOKEN_VISUALS[player.color]
                  } border-2 border-[#fef3c7] shadow-[0_4px_10px_rgba(0,0,0,0.6),inset_0_-2px_4px_rgba(0,0,0,0.35)] flex items-center justify-center ${
                    isSelectable && highlightLegal
                      ? 'ring-4 ring-amber-300 ring-offset-1 ring-offset-slate-950'
                      : activeFilter !== 'all' && isFilterMatch
                      ? 'ring-2 ring-amber-300'
                      : ''
                  }`}
                >
                  <div className="absolute top-0.5 left-1 right-1 h-1.5 rounded-full bg-white/75 pointer-events-none" />
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-white/95 border border-slate-500 flex items-center justify-center text-[8px] font-black text-slate-900 font-num">
                    {token.isFinished ? '★' : token.index + 1}
                  </div>
                  {count > 1 && stackIdx === count - 1 && token.step !== -1 && (
                    <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-slate-950 border border-amber-300 text-amber-300 font-bold text-[9px] flex items-center justify-center shadow-md font-num">
                      {count}
                    </div>
                  )}
                  {isSelectable && !isBotTurn && showHints && (
                    <div className="absolute -top-5 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none animate-bounce">
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-300 border border-slate-950 shadow-sm" />
                    </div>
                  )}
                </div>
              </motion.div>
            );
          });
        })}
      </div>
    </div>
  );
};

export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

export type Language = 'en' | 'hi';

export type AppearanceTheme = 'royal_gold' | 'dark' | 'light' | 'classic';

export type GraphicsQuality = 'low' | 'medium' | 'high' | 'ultra';

export type AnimationSpeed = 'slow' | 'normal' | 'fast';

export type BoardThemeId =
  | 'royal_fusion'
  | 'petal'
  | 'madhubani'
  | 'royal_gold'
  | 'diamond'
  | 'neon_cyber'
  | 'wooden'
  | 'marble'
  | 'galaxy';

export type TokenFilterId = 'all' | 'active' | 'yard' | 'safe' | 'home';

export interface Token {
  id: string;
  color: PlayerColor;
  index: number; // 0..3
  step: number; // -1 = Yard, 0 = Start, 1..50 = Track, 51..55 = Home Run, 56 = Home Win
  isFinished: boolean;
}

export interface Player {
  id: string;
  uid?: string;
  name: string;
  color: PlayerColor;
  isBot: boolean;
  botDifficulty?: 'easy' | 'medium' | 'hard';
  avatar: string;
  tokens: Token[];
  rank?: number;
  hasFinished: boolean;
  consecutiveSixes: number;
  isReady?: boolean;
  captures?: number;
}

export type GameMode = 'quick_play' | '1v1_bot' | 'vs_bots' | 'friends' | 'local' | 'online';

export type GameStatus =
  | 'idle'
  | 'waiting_roll'
  | 'rolling'
  | 'waiting_move'
  | 'moving'
  | 'game_over';

export interface GameRules {
  threeSixesRule: boolean;
  captureBonus: boolean;
  homeBonus: boolean;
  safeZonesEnabled: boolean;
  turnTimerSeconds: number;
  gameTimerMinutes: number; // 0 = unlimited
}

export interface GameSettings {
  language: Language;
  appearance: AppearanceTheme;
  boardTheme: BoardThemeId;
  graphics: GraphicsQuality;
  masterVolume: number; // 0..100
  musicVolume: number; // 0..100
  diceVolume: number; // 0..100
  moveVolume: number; // 0..100
  buttonVolume: number; // 0..100
  musicEnabled: boolean;
  animationSpeed: AnimationSpeed;
  autoMove: boolean;
  highlightLegalMoves: boolean;
  vibration: boolean;
  showHints: boolean;
  rules: GameRules;
}

export interface GameState {
  mode: GameMode;
  players: Player[];
  activePlayerIndex: number;
  currentDiceValue: number | null;
  status: GameStatus;
  winnerOrder: PlayerColor[];
  validMovesTokenIds: string[];
  lastActionMessage: string;
  movingTokenId: string | null;
  capturedTokenId: string | null;
  turnCountdown: number;
  matchElapsedSec: number;
  totalTurns: number;
  totalCaptures: number;
  soundEnabled: boolean;
  isPaused: boolean;
  roomCode?: string;
  isOnlineLive?: boolean;
  diceRollSeq: number;
  rules: GameRules;
}

export interface PlayerProfile {
  uid: string;
  username: string;
  avatar: string;
  playerId: string;
  level: number;
  xp: number;
  totalMatches: number;
  wins: number;
  losses: number;
  currentStreak: number;
  bestStreak: number;
  unlockedThemes: BoardThemeId[];
  achievements: string[];
}

export interface MatchRecord {
  id: string;
  ownerId: string;
  mode: string;
  result: 'win' | 'loss';
  rank: number;
  playerCount: number;
  durationSec: number;
  xpEarned: number;
  themeId: BoardThemeId;
  createdAt: string;
}

export interface LeaderboardEntry {
  uid: string;
  username: string;
  avatar: string;
  level: number;
  xp: number;
  wins: number;
  totalMatches: number;
  winRate: number;
}

export interface OnlineRoom {
  roomCode: string;
  hostId: string;
  status: 'waiting' | 'playing' | 'finished';
  isPublic: boolean;
  maxPlayers: number;
  playerIds: string[];
  players: Player[];
  activePlayerIndex: number;
  currentDiceValue: number | null;
  diceRollSeq: number;
  gameStatus: GameStatus;
  winnerOrder: PlayerColor[];
  lastActionMessage: string;
  rules?: GameRules;
}

export interface ChatMessage {
  id: string;
  sender: string;
  avatar: string;
  color?: PlayerColor;
  text: string;
  timestamp: string;
  isUser: boolean;
  badge?: string;
  isEmojiOnly?: boolean;
}

export interface FriendUser {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'in-game' | 'offline';
  level: number;
  winRate: string;
}

export interface BoardCoordinates {
  x: number;
  y: number;
}

export interface BoardThemeOption {
  id: BoardThemeId;
  optionNumber: string;
  labelEn: string;
  labelHi: string;
  descEn: string;
  descHi: string;
  unlockLevel: number;
  layoutTagEn: string;
  layoutTagHi: string;
  accentHex: string;
}

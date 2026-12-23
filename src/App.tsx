import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  RotateCcw,
  MessageSquare,
  Settings,
  ArrowLeft,
  LayoutGrid,
  Filter,
  Clock,
  Wifi,
} from 'lucide-react';
import {
  BoardThemeId,
  GameMode,
  GameSettings,
  GameState,
  Language,
  MatchRecord,
  OnlineRoom,
  Player,
  PlayerColor,
  PlayerProfile,
  Token,
  TokenFilterId,
} from './types';
import {
  auth,
  db,
  doc,
  onAuthStateChanged,
  onSnapshot,
  serverTimestamp,
  signInWithGoogle,
  signOutUser,
  testConnection,
  updateDoc,
} from './firebase';
import { sound } from './utils/audio';
import {
  checkForCapture,
  chooseBotMove,
  getNextPlayerIndex,
  getStepSequence,
  getValidMoves,
  isGameOver,
  rollFairDie,
} from './utils/ludoEngine';
import {
  DEFAULT_SETTINGS,
  computeLevelFromXp,
  createDefaultProfile,
  fetchCloudMatchHistory,
  getUnlockedThemesForLevel,
  loadLocalHistory,
  loadLocalProfile,
  loadSettings,
  recordMatchToCloud,
  saveLocalProfile,
  saveProfileToCloud,
  saveSettings,
  syncProfileFromCloud,
} from './utils/storage';
import { useT } from './i18n/translations';
import { SplashScreen } from './components/SplashScreen';
import { HomePage } from './components/HomePage';
import { GameSetupModal } from './components/GameSetupModal';
import { LudoBoard } from './components/LudoBoard';
import { DiceRoller } from './components/DiceRoller';
import { PlayerCard } from './components/PlayerCard';
import { WorldChatModal } from './components/WorldChatModal';
import { InGameChatDrawer } from './components/InGameChatDrawer';
import { WinnerModal } from './components/WinnerModal';
import { RulesGuideModal } from './components/RulesGuideModal';
import { SettingsModal } from './components/SettingsModal';
import { ProfileModal } from './components/ProfileModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { OnlineMultiplayerModal } from './components/OnlineMultiplayerModal';
import { BOARD_THEME_OPTIONS } from './components/BoardArtwork';

function makeInitialTokens(color: PlayerColor): Token[] {
  return [0, 1, 2, 3].map((idx) => ({
    id: `${color}-${idx}`,
    color,
    index: idx,
    step: -1,
    isFinished: false,
  }));
}

function getHopMs(speed: GameSettings['animationSpeed']): number {
  if (speed === 'fast') return 85;
  if (speed === 'slow') return 240;
  return 155;
}

function formatClock(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function App() {
  // Navigation & Modals
  const [currentScreen, setCurrentScreen] = useState<'splash' | 'home' | 'game'>('splash');
  const [selectedMode, setSelectedMode] = useState<GameMode>('1v1_bot');
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [isWorldChatOpen, setIsWorldChatOpen] = useState(false);
  const [isInGameChatOpen, setIsInGameChatOpen] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isOnlineOpen, setIsOnlineOpen] = useState(false);
  const [isWinnerOpen, setIsWinnerOpen] = useState(false);
  const [showFilterBar, setShowFilterBar] = useState(false);
  const [tokenFilter, setTokenFilter] = useState<TokenFilterId>('all');

  // Toast notice for lightweight feedback (no window.alert)
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Persisted Settings
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const lang: Language = settings.language;
  const t = useT(lang);

  // Auth & Profile State
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [profile, setProfile] = useState<PlayerProfile>(() => loadLocalProfile());
  const [matchHistory, setMatchHistory] = useState<MatchRecord[]>(() => loadLocalHistory());
  const [lastXpEarned, setLastXpEarned] = useState(0);
  const [lastDidUserWin, setLastDidUserWin] = useState(false);

  // Speech bubbles over player cards during gameplay
  const [speechBubbles, setSpeechBubbles] = useState<Record<string, string>>({});

  // Core Game State
  const [gameState, setGameState] = useState<GameState>(() => ({
    mode: '1v1_bot',
    players: [],
    activePlayerIndex: 0,
    currentDiceValue: null,
    status: 'idle',
    winnerOrder: [],
    validMovesTokenIds: [],
    lastActionMessage: '',
    movingTokenId: null,
    capturedTokenId: null,
    turnCountdown: settings.rules.turnTimerSeconds,
    matchElapsedSec: 0,
    totalTurns: 0,
    totalCaptures: 0,
    soundEnabled: settings.masterVolume > 0,
    isPaused: false,
    diceRollSeq: 0,
    rules: settings.rules,
  }));

  // Refs to prevent stale closures inside timers/animations
  const gameStateRef = useRef<GameState>(gameState);
  gameStateRef.current = gameState;
  const settingsRef = useRef<GameSettings>(settings);
  settingsRef.current = settings;
  const profileRef = useRef<PlayerProfile>(profile);
  profileRef.current = profile;
  const hopTimerRef = useRef<number | null>(null);
  const matchRecordedRef = useRef<boolean>(false);

  const clearHopTimer = () => {
    if (hopTimerRef.current !== null) {
      window.clearInterval(hopTimerRef.current);
      hopTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearHopTimer();
      sound.stopMusic();
    };
  }, []);

  // Apply settings globally (appearance theme, graphics mode, HTML lang, audio channels)
  useEffect(() => {
    saveSettings(settings);
    document.documentElement.dataset.appearance = settings.appearance;
    document.documentElement.dataset.graphics = settings.graphics;
    document.documentElement.lang = settings.language;
    sound.syncFromSettings({
      masterVolume: settings.masterVolume,
      musicVolume: settings.musicVolume,
      diceVolume: settings.diceVolume,
      moveVolume: settings.moveVolume,
      buttonVolume: settings.buttonVolume,
      musicEnabled: settings.musicEnabled,
      vibration: settings.vibration,
    });
    setGameState((prev) => ({
      ...prev,
      soundEnabled: settings.masterVolume > 0,
      rules: prev.isOnlineLive ? prev.rules : settings.rules,
    }));
  }, [settings]);

  // Firebase startup connectivity check + auth listener
  useEffect(() => {
    testConnection().catch(() => {});
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setIsSignedIn(true);
        try {
          const cloudProfile = await syncProfileFromCloud(user);
          setProfile(cloudProfile);
          const hist = await fetchCloudMatchHistory();
          setMatchHistory(hist);
        } catch {
          // Fallback to local profile if offline or rules reject
          setProfile((prev) => ({ ...prev, uid: user.uid }));
        }
      } else {
        setIsSignedIn(false);
        setProfile(loadLocalProfile());
        setMatchHistory(loadLocalHistory());
      }
    });
    return () => unsub();
  }, []);

  // Auto-open Online modal if arriving via ?room=XXXXXX invite link
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const room = params.get('room');
      if (room && /^[A-Z0-9]{4,12}$/i.test(room)) {
        setCurrentScreen('home');
        setIsOnlineOpen(true);
      }
    } catch {
      // Ignore URL parse issues
    }
  }, []);

  // Live Firestore Online Room Sync during active match
  useEffect(() => {
    if (
      currentScreen !== 'game' ||
      !gameState.isOnlineLive ||
      !gameState.roomCode
    ) {
      return;
    }

    const roomRef = doc(db, 'rooms', gameState.roomCode);
    const unsub = onSnapshot(
      roomRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data() as OnlineRoom;
        setGameState((prev) => {
          // Ignore stale echo while local hopping animation is in progress
          if (prev.status === 'moving') return prev;
          const nextPlayers = Array.isArray(data.players) && data.players.length > 0
            ? data.players
            : prev.players;
          const nextIdx = typeof data.activePlayerIndex === 'number'
            ? data.activePlayerIndex
            : prev.activePlayerIndex;
          const nextDice = typeof data.currentDiceValue === 'number'
            ? data.currentDiceValue
            : null;
          const nextStatus = data.gameStatus || prev.status;
          const activeP = nextPlayers[nextIdx];
          const myUid = auth.currentUser?.uid;
          const isMyTurn = activeP && myUid && activeP.uid === myUid;

          const validTokenIds =
            isMyTurn && nextStatus === 'waiting_move' && nextDice
              ? getValidMoves(activeP, nextDice)
              : [];

          const nextWinnerOrder = Array.isArray(data.winnerOrder)
            ? data.winnerOrder
            : prev.winnerOrder;

          return {
            ...prev,
            players: nextPlayers,
            activePlayerIndex: nextIdx,
            currentDiceValue: nextDice,
            diceRollSeq: data.diceRollSeq ?? prev.diceRollSeq,
            status: nextStatus,
            winnerOrder: nextWinnerOrder,
            validMovesTokenIds: validTokenIds,
            lastActionMessage: data.lastActionMessage || prev.lastActionMessage,
            rules: data.rules || prev.rules,
          };
        });

        if (data.gameStatus === 'game_over' && !matchRecordedRef.current) {
          matchRecordedRef.current = true;
          const winnerColor = data.winnerOrder?.[0];
          const myUid = auth.currentUser?.uid;
          const myPlayer = data.players?.find((p) => p.uid === myUid);
          const didWin = Boolean(myPlayer && myPlayer.color === winnerColor);
          recordFinishedMatch(didWin, myPlayer?.rank || (didWin ? 1 : 2), data.players?.length || 2, 0);
          window.setTimeout(() => setIsWinnerOpen(true), 600);
        }
      },
      (err) => {
        console.error('Online room sync error:', err);
      }
    );

    return () => unsub();
  }, [currentScreen, gameState.isOnlineLive, gameState.roomCode]);

  const pushOnlineRoomUpdate = useCallback(async (patch: Record<string, unknown>) => {
    const gs = gameStateRef.current;
    if (!gs.isOnlineLive || !gs.roomCode) return;
    try {
      await updateDoc(doc(db, 'rooms', gs.roomCode), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Failed to sync online move:', error);
    }
  }, []);

  // Auth handlers
  const handleSignIn = async () => {
    sound.playClick();
    const user = await signInWithGoogle();
    if (user) {
      showToast(lang === 'hi' ? 'Google से लॉगिन सफल!' : 'Signed in with Google!');
    }
  };

  const handleSignOut = async () => {
    sound.playClick();
    await signOutUser();
    const guest = createDefaultProfile(null);
    saveLocalProfile(guest);
    setProfile(guest);
    showToast(lang === 'hi' ? 'साइन आउट हो गया' : 'Signed out');
  };

  // Profile updates
  const handleUpdateProfile = (updates: Partial<PlayerProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...updates };
      saveProfileToCloud(next).catch(() => {});
      return next;
    });
  };

  // Settings updates
  const handleUpdateSettings = (next: GameSettings) => {
    setSettings(next);
    if (next.boardTheme === 'madhubani') {
      setShowFilterBar(false);
      setTokenFilter('all');
    }
  };

  const handleResetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    showToast(lang === 'hi' ? 'सेटिंग्स रीसेट हो गईं' : 'Settings reset to default');
  };

  // Record finished match & update XP/Level/Achievements
  const recordFinishedMatch = useCallback(
    (didWin: boolean, rank: number, playerCount: number, capturesByUser: number) => {
      const gs = gameStateRef.current;
      const cur = profileRef.current;
      const xpEarned = (didWin ? 150 : 50) + capturesByUser * 15;
      const nextXp = cur.xp + xpEarned;
      const nextLevel = computeLevelFromXp(nextXp);
      const nextWins = cur.wins + (didWin ? 1 : 0);
      const nextLosses = cur.losses + (didWin ? 0 : 1);
      const nextMatches = cur.totalMatches + 1;
      const nextStreak = didWin ? cur.currentStreak + 1 : 0;
      const nextBestStreak = Math.max(cur.bestStreak, nextStreak);

      const unlockedSet = new Set<BoardThemeId>([
        ...cur.unlockedThemes,
        ...getUnlockedThemesForLevel(nextLevel),
      ]);

      const achSet = new Set<string>(cur.achievements);
      if (nextWins >= 1) achSet.add('first_win');
      if (nextBestStreak >= 3) achSet.add('streak_3');
      if (nextMatches >= 10) achSet.add('veteran_10');
      if (nextLevel >= 3) achSet.add('theme_master');
      if (capturesByUser >= 3) achSet.add('hunter');

      const nextProfile: PlayerProfile = {
        ...cur,
        xp: nextXp,
        level: nextLevel,
        totalMatches: nextMatches,
        wins: nextWins,
        losses: nextLosses,
        currentStreak: nextStreak,
        bestStreak: nextBestStreak,
        unlockedThemes: Array.from(unlockedSet),
        achievements: Array.from(achSet),
      };

      setLastXpEarned(xpEarned);
      setLastDidUserWin(didWin);
      setProfile(nextProfile);
      saveProfileToCloud(nextProfile).catch(() => {});

      recordMatchToCloud({
        mode: gs.mode,
        result: didWin ? 'win' : 'loss',
        rank,
        playerCount,
        durationSec: gs.matchElapsedSec,
        xpEarned,
        themeId: settingsRef.current.boardTheme,
      })
        .then((hist) => setMatchHistory(hist))
        .catch(() => {});
    },
    []
  );

  // Mode Launching
  const handleSelectMode = (mode: GameMode) => {
    setSelectedMode(mode);
    setIsSetupOpen(true);
  };

  const handleQuickPlay = () => {
    sound.playClick();
    const players: Player[] = [
      {
        id: 'p-red',
        name: profile.username || (lang === 'hi' ? 'आप' : 'You'),
        color: 'red',
        isBot: false,
        avatar: profile.avatar || '👑',
        tokens: makeInitialTokens('red'),
        hasFinished: false,
        consecutiveSixes: 0,
        captures: 0,
      },
      {
        id: 'p-green',
        name: lang === 'hi' ? 'बॉट टर्बो' : 'Bot Turbo',
        color: 'green',
        isBot: true,
        botDifficulty: 'medium',
        avatar: '🤖',
        tokens: makeInitialTokens('green'),
        hasFinished: false,
        consecutiveSixes: 0,
        captures: 0,
      },
    ];
    setSelectedMode('quick_play');
    handleStartGame(players, false);
  };

  const handleStartGame = (
    players: Player[],
    isOnlineLive?: boolean,
    roomCode?: string,
    customRules?: GameSettings['rules']
  ) => {
    clearHopTimer();
    matchRecordedRef.current = false;
    setIsSetupOpen(false);
    setIsWinnerOpen(false);
    setLastXpEarned(0);
    setTokenFilter('all');

    const rules = customRules || settings.rules;
    setGameState({
      mode: isOnlineLive ? 'online' : selectedMode,
      players,
      activePlayerIndex: 0,
      currentDiceValue: null,
      status: 'waiting_roll',
      winnerOrder: [],
      validMovesTokenIds: [],
      lastActionMessage:
        lang === 'hi'
          ? `${players[0]?.name} की चाल है`
          : `${players[0]?.name}'s turn to roll`,
      movingTokenId: null,
      capturedTokenId: null,
      turnCountdown: rules.turnTimerSeconds,
      matchElapsedSec: 0,
      totalTurns: 0,
      totalCaptures: 0,
      soundEnabled: settings.masterVolume > 0,
      isPaused: false,
      roomCode,
      isOnlineLive: Boolean(isOnlineLive),
      diceRollSeq: 0,
      rules,
    });
    setCurrentScreen('game');
  };

  const handleEnterOnlineRoom = (room: OnlineRoom) => {
    setIsOnlineOpen(false);
    handleStartGame(room.players, true, room.roomCode, room.rules);
  };

  // Active player convenience
  const activePlayer = gameState.players[gameState.activePlayerIndex] || gameState.players[0];
  const isLocalControlledTurn = (() => {
    if (!activePlayer) return false;
    if (!gameState.isOnlineLive) return !activePlayer.isBot;
    return Boolean(auth.currentUser?.uid && activePlayer.uid === auth.currentUser.uid);
  })();
  const isWaitingRemote =
    gameState.isOnlineLive && !isLocalControlledTurn && gameState.status !== 'game_over';

  const showSpeechReaction = (playerId: string, text: string) => {
    setSpeechBubbles((prev) => ({ ...prev, [playerId]: text }));
    window.setTimeout(() => {
      setSpeechBubbles((prev) => {
        const next = { ...prev };
        delete next[playerId];
        return next;
      });
    }, 3500);
  };

  // Advance turn
  const advanceToNextTurn = useCallback(
    (earnedExtra: boolean) => {
      const prev = gameStateRef.current;
      if (prev.players.length === 0) return;
      const nextIdx = earnedExtra
        ? prev.activePlayerIndex
        : getNextPlayerIndex(prev.players, prev.activePlayerIndex);
      const nextPlayer = prev.players[nextIdx];
      const msg =
        settingsRef.current.language === 'hi'
          ? `${nextPlayer.name} की चाल है`
          : `${nextPlayer.name}'s turn to roll`;

      setGameState((cur) => ({
        ...cur,
        activePlayerIndex: nextIdx,
        status: 'waiting_roll',
        currentDiceValue: null,
        validMovesTokenIds: [],
        movingTokenId: null,
        capturedTokenId: null,
        turnCountdown: cur.rules.turnTimerSeconds,
        lastActionMessage: msg,
      }));

      if (prev.isOnlineLive) {
        pushOnlineRoomUpdate({
          activePlayerIndex: nextIdx,
          currentDiceValue: null,
          gameStatus: 'waiting_roll',
          lastActionMessage: msg,
        });
      }
    },
    [pushOnlineRoomUpdate]
  );

  // Finalize move after hopping animation completes
  const finishTokenMove = useCallback(
    (tokenId: string, finalStep: number, diceRoll: number) => {
      const gs = gameStateRef.current;
      const activeP = gs.players[gs.activePlayerIndex];
      if (!activeP) return;

      const isFinished = finalStep === 56;
      const rules = gs.rules;
      let extraRollEarned = diceRoll === 6;
      let captureOccurred = false;
      let capturedPlayerName = '';
      let capturedTokenId: string | null = null;

      if (isFinished) {
        sound.playHome();
        if (rules.homeBonus) extraRollEarned = true;
      }

      const captureResult = checkForCapture(
        gs.players,
        activeP.color,
        finalStep,
        rules.safeZonesEnabled
      );

      if (captureResult.hasCapture && captureResult.capturedToken) {
        sound.playCapture();
        captureOccurred = true;
        capturedTokenId = captureResult.capturedToken.id;
        if (rules.captureBonus) extraRollEarned = true;
        const capPlayer = gs.players.find((p) => p.color === captureResult.capturedPlayerColor);
        capturedPlayerName = capPlayer ? capPlayer.name : 'opponent';
      }

      let updatedPlayers = gs.players.map((p) => {
        if (captureOccurred && p.color === captureResult.capturedPlayerColor) {
          return {
            ...p,
            tokens: p.tokens.map((t) =>
              t.id === captureResult.capturedToken?.id
                ? { ...t, step: -1, isFinished: false }
                : t
            ),
          };
        }

        if (p.color === activeP.color) {
          const nextTokens = p.tokens.map((t) =>
            t.id === tokenId ? { ...t, step: finalStep, isFinished } : t
          );
          const playerWon = nextTokens.every((t) => t.isFinished || t.step === 56);
          return {
            ...p,
            tokens: nextTokens,
            hasFinished: playerWon,
            captures: (p.captures || 0) + (captureOccurred ? 1 : 0),
          };
        }

        return p;
      });

      const curPlayerUpdated = updatedPlayers.find((p) => p.color === activeP.color);
      const nextWinnerOrder = [...gs.winnerOrder];
      if (curPlayerUpdated?.hasFinished && !nextWinnerOrder.includes(activeP.color)) {
        nextWinnerOrder.push(activeP.color);
        const assignedRank = nextWinnerOrder.length;
        updatedPlayers = updatedPlayers.map((p) =>
          p.color === activeP.color ? { ...p, rank: assignedRank } : p
        );
      }

      const matchOver = isGameOver(updatedPlayers);
      const hi = settingsRef.current.language === 'hi';

      let actionMsg = '';
      if (isFinished) {
        actionMsg = hi
          ? `${activeP.name} की गोटी होम पहुँची!${rules.homeBonus ? ' बोनस चांस!' : ''}`
          : `${activeP.name} reached Home!${rules.homeBonus ? ' Bonus roll!' : ''}`;
      } else if (captureOccurred) {
        actionMsg = hi
          ? `${activeP.name} ने ${capturedPlayerName} को काटा!${rules.captureBonus ? ' बोनस चांस!' : ''}`
          : `${activeP.name} captured ${capturedPlayerName}!${rules.captureBonus ? ' Bonus roll!' : ''}`;
      } else if (diceRoll === 6) {
        actionMsg = hi
          ? `${activeP.name} ने 6 चला! अतिरिक्त चांस!`
          : `${activeP.name} rolled a 6! Extra roll!`;
      } else {
        actionMsg = hi ? `${activeP.name} ने चाल चली।` : `${activeP.name} moved.`;
      }

      if (matchOver) {
        // Assign last player rank if not set
        const finalPlayers = updatedPlayers.map((p) =>
          p.rank ? p : { ...p, rank: updatedPlayers.length }
        );
        const finalMsg = hi ? 'मैच पूरा हुआ!' : 'Match completed!';

        setGameState((prev) => ({
          ...prev,
          players: finalPlayers,
          winnerOrder: nextWinnerOrder,
          status: 'game_over',
          movingTokenId: null,
          capturedTokenId,
          totalCaptures: prev.totalCaptures + (captureOccurred ? 1 : 0),
          lastActionMessage: finalMsg,
        }));

        if (gs.isOnlineLive) {
          pushOnlineRoomUpdate({
            players: finalPlayers,
            winnerOrder: nextWinnerOrder,
            gameStatus: 'game_over',
            status: 'finished',
            lastActionMessage: finalMsg,
          });
        }

        if (!matchRecordedRef.current) {
          matchRecordedRef.current = true;
          const myUid = auth.currentUser?.uid;
          const primaryPlayer = gs.isOnlineLive
            ? finalPlayers.find((p) => p.uid === myUid) || finalPlayers[0]
            : finalPlayers[0];
          const didWin = Boolean(primaryPlayer && primaryPlayer.color === nextWinnerOrder[0]);
          recordFinishedMatch(
            didWin,
            primaryPlayer?.rank || (didWin ? 1 : 2),
            finalPlayers.length,
            primaryPlayer?.captures || 0
          );
        }

        window.setTimeout(() => setIsWinnerOpen(true), 750);
        return;
      }

      setGameState((prev) => ({
        ...prev,
        players: updatedPlayers,
        winnerOrder: nextWinnerOrder,
        movingTokenId: null,
        capturedTokenId,
        totalCaptures: prev.totalCaptures + (captureOccurred ? 1 : 0),
        lastActionMessage: actionMsg,
      }));

      if (gs.isOnlineLive) {
        if (extraRollEarned && !curPlayerUpdated?.hasFinished) {
          pushOnlineRoomUpdate({
            players: updatedPlayers,
            winnerOrder: nextWinnerOrder,
            gameStatus: 'waiting_roll',
            currentDiceValue: null,
            lastActionMessage: actionMsg,
          });
        } else {
          const nextIdx = getNextPlayerIndex(updatedPlayers, gs.activePlayerIndex);
          pushOnlineRoomUpdate({
            players: updatedPlayers,
            winnerOrder: nextWinnerOrder,
            activePlayerIndex: nextIdx,
            gameStatus: 'waiting_roll',
            currentDiceValue: null,
            lastActionMessage: hi
              ? `${updatedPlayers[nextIdx]?.name} की चाल है`
              : `${updatedPlayers[nextIdx]?.name}'s turn to roll`,
          });
        }
      }

      if (extraRollEarned && !curPlayerUpdated?.hasFinished) {
        window.setTimeout(() => {
          setGameState((prev) => ({
            ...prev,
            status: 'waiting_roll',
            currentDiceValue: null,
            capturedTokenId: null,
            turnCountdown: prev.rules.turnTimerSeconds,
            lastActionMessage: hi
              ? `${activeP.name} को बोनस चांस मिला!`
              : `${activeP.name} gets a bonus roll!`,
          }));
        }, 620);
      } else {
        window.setTimeout(() => {
          advanceToNextTurn(false);
        }, 620);
      }
    },
    [advanceToNextTurn, pushOnlineRoomUpdate, recordFinishedMatch]
  );

  // Move Token handler (step-by-step hopping)
  const handleMoveToken = useCallback(
    (tokenId: string) => {
      const gs = gameStateRef.current;
      if (gs.status !== 'waiting_move') return;
      const activeP = gs.players[gs.activePlayerIndex];
      if (!activeP) return;

      const token = activeP.tokens.find((t) => t.id === tokenId);
      const dice = gs.currentDiceValue;
      if (!token || !dice) return;
      if (!gs.validMovesTokenIds.includes(tokenId)) return;

      const fromStep = token.step;
      const stepSequence = getStepSequence(fromStep, dice);
      const finalStep = stepSequence[stepSequence.length - 1];
      const hi = settingsRef.current.language === 'hi';

      setGameState((prev) => ({
        ...prev,
        status: 'moving',
        movingTokenId: tokenId,
        validMovesTokenIds: [],
        lastActionMessage: hi ? `${activeP.name} आगे बढ़ रहा है...` : `${activeP.name} is moving...`,
      }));

      clearHopTimer();
      let hopIndex = 0;
      const hopMs = getHopMs(settingsRef.current.animationSpeed);
      hopTimerRef.current = window.setInterval(() => {
        if (hopIndex < stepSequence.length) {
          const intermediateStep = stepSequence[hopIndex];
          sound.playHop(hopIndex + 1);

          setGameState((prev) => ({
            ...prev,
            players: prev.players.map((p) => {
              if (p.color !== activeP.color) return p;
              return {
                ...p,
                tokens: p.tokens.map((t) =>
                  t.id === tokenId ? { ...t, step: intermediateStep } : t
                ),
              };
            }),
          }));
          hopIndex++;
        } else {
          clearHopTimer();
          finishTokenMove(tokenId, finalStep, dice);
        }
      }, hopMs);
    },
    [finishTokenMove]
  );

  // Fair Random Dice Roll handler
  const handleRollDice = useCallback(() => {
    const gs = gameStateRef.current;
    if (gs.status !== 'waiting_roll') return;
    const activeP = gs.players[gs.activePlayerIndex];
    if (!activeP) return;

    if (gs.isOnlineLive && activeP.uid !== auth.currentUser?.uid) {
      return;
    }

    sound.playDiceRoll();
    const hi = settingsRef.current.language === 'hi';

    setGameState((prev) => ({
      ...prev,
      status: 'rolling',
      totalTurns: prev.totalTurns + 1,
      lastActionMessage: hi
        ? `${activeP.name} पासा फेंक रहा है...`
        : `${activeP.name} is rolling...`,
    }));

    window.setTimeout(() => {
      const latest = gameStateRef.current;
      const curPlayer = latest.players[latest.activePlayerIndex];
      if (!curPlayer) return;

      // Genuinely random fair die result: Math.floor(Math.random() * 6) + 1
      const rolledValue = rollFairDie();
      const isSix = rolledValue === 6;
      const nextSeq = latest.diceRollSeq + 1;

      sound.playDiceLand();
      if (isSix) {
        sound.playSixChime();
      }

      const nextConsecutiveSixes = isSix ? curPlayer.consecutiveSixes + 1 : 0;

      // Configurable three consecutive 6s penalty
      if (latest.rules.threeSixesRule && nextConsecutiveSixes >= 3) {
        const updatedPlayers = latest.players.map((p, idx) =>
          idx === latest.activePlayerIndex ? { ...p, consecutiveSixes: 0 } : p
        );
        const msg = hi
          ? `लगातार 3 बार 6! ${curPlayer.name} की बारी गई!`
          : `3 sixes in a row! ${curPlayer.name} passes turn!`;

        setGameState((prev) => ({
          ...prev,
          players: updatedPlayers,
          currentDiceValue: rolledValue,
          diceRollSeq: nextSeq,
          status: 'idle',
          validMovesTokenIds: [],
          lastActionMessage: msg,
        }));

        if (latest.isOnlineLive) {
          const nextIdx = getNextPlayerIndex(updatedPlayers, latest.activePlayerIndex);
          pushOnlineRoomUpdate({
            players: updatedPlayers,
            currentDiceValue: rolledValue,
            diceRollSeq: nextSeq,
            activePlayerIndex: nextIdx,
            gameStatus: 'waiting_roll',
            lastActionMessage: msg,
          });
        }

        window.setTimeout(() => advanceToNextTurn(false), 1150);
        return;
      }

      const updatedPlayers = latest.players.map((p, idx) =>
        idx === latest.activePlayerIndex
          ? { ...p, consecutiveSixes: nextConsecutiveSixes }
          : p
      );

      const validTokenIds = getValidMoves(
        { ...curPlayer, consecutiveSixes: nextConsecutiveSixes },
        rolledValue
      );

      if (validTokenIds.length === 0) {
        const msg = hi
          ? `${rolledValue} आया! कोई चाल उपलब्ध नहीं।`
          : `Rolled ${rolledValue}. No legal moves!`;

        setGameState((prev) => ({
          ...prev,
          players: updatedPlayers,
          currentDiceValue: rolledValue,
          diceRollSeq: nextSeq,
          status: 'idle',
          validMovesTokenIds: [],
          lastActionMessage: msg,
        }));

        if (latest.isOnlineLive) {
          const nextIdx = getNextPlayerIndex(updatedPlayers, latest.activePlayerIndex);
          pushOnlineRoomUpdate({
            players: updatedPlayers,
            currentDiceValue: rolledValue,
            diceRollSeq: nextSeq,
            activePlayerIndex: nextIdx,
            gameStatus: 'waiting_roll',
            lastActionMessage: msg,
          });
        }

        window.setTimeout(() => advanceToNextTurn(false), 1000);
        return;
      }

      const msg = hi
        ? `${rolledValue} आया! गोटी चुनें।`
        : `Rolled ${rolledValue}! Pick a token.`;

      setGameState((prev) => ({
        ...prev,
        players: updatedPlayers,
        currentDiceValue: rolledValue,
        diceRollSeq: nextSeq,
        status: 'waiting_move',
        validMovesTokenIds: validTokenIds,
        turnCountdown: prev.rules.turnTimerSeconds,
        lastActionMessage: msg,
      }));

      if (latest.isOnlineLive) {
        pushOnlineRoomUpdate({
          players: updatedPlayers,
          currentDiceValue: rolledValue,
          diceRollSeq: nextSeq,
          gameStatus: 'waiting_move',
          lastActionMessage: msg,
        });
      }

      // Auto-move when enabled & human has exactly 1 legal move
      if (
        settingsRef.current.autoMove &&
        !curPlayer.isBot &&
        validTokenIds.length === 1
      ) {
        window.setTimeout(() => {
          handleMoveToken(validTokenIds[0]);
        }, 380);
      }
    }, 650);
  }, [advanceToNextTurn, handleMoveToken, pushOnlineRoomUpdate]);

  // Match elapsed timer & game time limit
  useEffect(() => {
    if (currentScreen !== 'game' || gameState.status === 'game_over' || gameState.isPaused) {
      return;
    }

    const interval = window.setInterval(() => {
      setGameState((prev) => {
        const nextElapsed = prev.matchElapsedSec + 1;
        const limitSec = prev.rules.gameTimerMinutes * 60;
        const timeUp = limitSec > 0 && nextElapsed >= limitSec;

        if (timeUp) {
          // Score players by total progress and finish match
          const ranked = [...prev.players]
            .map((p) => ({
              color: p.color,
              progress: p.tokens.reduce((s, tk) => s + (tk.step < 0 ? 0 : tk.step), 0),
            }))
            .sort((a, b) => b.progress - a.progress);
          const order = ranked.map((r) => r.color);
          const finalPlayers = prev.players.map((p) => ({
            ...p,
            rank: order.indexOf(p.color) + 1,
          }));
          window.setTimeout(() => setIsWinnerOpen(true), 500);
          return {
            ...prev,
            matchElapsedSec: nextElapsed,
            players: finalPlayers,
            winnerOrder: order,
            status: 'game_over',
            lastActionMessage:
              settingsRef.current.language === 'hi' ? 'समय समाप्त!' : 'Time is up!',
          };
        }

        const nextCountdown =
          prev.status === 'waiting_roll' || prev.status === 'waiting_move'
            ? Math.max(0, prev.turnCountdown - 1)
            : prev.turnCountdown;

        return {
          ...prev,
          matchElapsedSec: nextElapsed,
          turnCountdown: nextCountdown,
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [currentScreen, gameState.status, gameState.isPaused]);

  // Auto-trigger on turn countdown reaching 0 (local player turns only)
  useEffect(() => {
    if (
      currentScreen !== 'game' ||
      gameState.status === 'game_over' ||
      !isLocalControlledTurn ||
      gameState.turnCountdown > 0
    ) {
      return;
    }

    if (gameState.status === 'waiting_roll') {
      handleRollDice();
    } else if (gameState.status === 'waiting_move' && gameState.validMovesTokenIds.length > 0) {
      handleMoveToken(gameState.validMovesTokenIds[0]);
    }
  }, [
    currentScreen,
    gameState.status,
    gameState.turnCountdown,
    gameState.validMovesTokenIds,
    isLocalControlledTurn,
    handleRollDice,
    handleMoveToken,
  ]);

  // AI Bot turn automation
  useEffect(() => {
    if (
      currentScreen !== 'game' ||
      gameState.status === 'game_over' ||
      gameState.isOnlineLive ||
      !activePlayer ||
      !activePlayer.isBot
    ) {
      return;
    }

    if (gameState.status === 'waiting_roll') {
      const timeout = window.setTimeout(() => handleRollDice(), 800);
      return () => window.clearTimeout(timeout);
    }

    if (gameState.status === 'waiting_move') {
      const timeout = window.setTimeout(() => {
        const chosen = chooseBotMove(gameStateRef.current, activePlayer, gameState.validMovesTokenIds);
        if (chosen) {
          handleMoveToken(chosen);
        } else {
          advanceToNextTurn(false);
        }
      }, 720);
      return () => window.clearTimeout(timeout);
    }
  }, [
    currentScreen,
    gameState.status,
    gameState.activePlayerIndex,
    gameState.isOnlineLive,
    gameState.validMovesTokenIds,
    activePlayer,
    handleRollDice,
    handleMoveToken,
    advanceToNextTurn,
  ]);

  // Restart match with same players
  const handleRestartMatch = () => {
    sound.playClick();
    clearHopTimer();
    matchRecordedRef.current = false;
    const resetPlayers = gameState.players.map((p) => ({
      ...p,
      tokens: makeInitialTokens(p.color),
      hasFinished: false,
      rank: undefined,
      consecutiveSixes: 0,
      captures: 0,
    }));

    setGameState((prev) => ({
      ...prev,
      players: resetPlayers,
      activePlayerIndex: 0,
      currentDiceValue: null,
      status: 'waiting_roll',
      winnerOrder: [],
      validMovesTokenIds: [],
      movingTokenId: null,
      capturedTokenId: null,
      turnCountdown: prev.rules.turnTimerSeconds,
      matchElapsedSec: 0,
      totalTurns: 0,
      totalCaptures: 0,
      lastActionMessage:
        lang === 'hi'
          ? `${resetPlayers[0]?.name} की चाल है`
          : `${resetPlayers[0]?.name}'s turn to roll`,
    }));
    setIsWinnerOpen(false);

    if (gameState.isOnlineLive) {
      pushOnlineRoomUpdate({
        players: resetPlayers,
        activePlayerIndex: 0,
        currentDiceValue: null,
        winnerOrder: [],
        gameStatus: 'waiting_roll',
        status: 'playing',
      });
    }
  };

  const getPlayerByColor = (color: PlayerColor) =>
    gameState.players.find((p) => p.color === color);

  const greenPlayer = getPlayerByColor('green');
  const yellowPlayer = getPlayerByColor('yellow');
  const redPlayer = getPlayerByColor('red');
  const bluePlayer = getPlayerByColor('blue');

  const isCompactBoard = settings.boardTheme === 'madhubani';
  const cardVariant = isCompactBoard
    ? 'compact'
    : showFilterBar
    ? 'detailed'
    : 'default';
  const boardMeta = BOARD_THEME_OPTIONS.find((b) => b.id === settings.boardTheme);

  const remainingGameTimerSec =
    gameState.rules.gameTimerMinutes > 0
      ? Math.max(0, gameState.rules.gameTimerMinutes * 60 - gameState.matchElapsedSec)
      : null;

  return (
    <div className="min-h-screen w-full royal-canvas flex flex-col items-center select-none overflow-x-hidden">
      {/* Subtle Toast Notice */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-xl royal-glass border border-[#f5c451]/60 text-xs font-semibold text-[#fde68a] shadow-xl">
          {toastMessage}
        </div>
      )}

      {/* 1. Splash Screen */}
      <AnimatePresence>
        {currentScreen === 'splash' && (
          <SplashScreen onEnter={() => setCurrentScreen('home')} />
        )}
      </AnimatePresence>

      {/* 2. Home Page */}
      {currentScreen === 'home' && (
        <HomePage
          language={lang}
          selectedBoard={settings.boardTheme}
          profile={profile}
          isSignedIn={isSignedIn}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onQuickPlay={handleQuickPlay}
          onSelectMode={handleSelectMode}
          onOpenOnline={() => setIsOnlineOpen(true)}
          onOpenProfile={() => setIsProfileOpen(true)}
          onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
          onOpenWorldChat={() => setIsWorldChatOpen(true)}
          onOpenRules={() => setIsRulesOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      )}

      {/* 3. Active Game Arena */}
      {currentScreen === 'game' && (
        <div className="w-full min-h-screen flex flex-col justify-between p-2 sm:p-4">
          {/* Top Bar (No audio icon — Settings gear button lives here) */}
          <header className="w-full max-w-4xl mx-auto flex items-center justify-between gap-2 py-1 px-1">
            <button
              onClick={() => {
                sound.playClick();
                clearHopTimer();
                setCurrentScreen('home');
              }}
              className="px-3 py-1.5 rounded-xl royal-glass text-[var(--rl-text)] text-xs font-semibold flex items-center gap-1.5 hover:border-[#f5c451]/60 transition cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.menu}</span>
            </button>

            {/* Center Status / Room / Timer */}
            <div className="flex items-center gap-2 min-w-0">
              <div className="px-3 py-1 rounded-xl royal-glass text-xs font-medium text-[var(--rl-text)] flex items-center gap-2 min-w-0">
                {gameState.isOnlineLive ? (
                  <Wifi className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-[#f5c451] shrink-0" />
                )}
                {gameState.roomCode && (
                  <span className="hidden sm:inline font-mono text-[#f5c451] font-bold">
                    #{gameState.roomCode}
                  </span>
                )}
                <span className="truncate max-w-[140px] sm:max-w-[240px]">
                  {gameState.lastActionMessage}
                </span>
                {remainingGameTimerSec !== null && (
                  <span className="inline-flex items-center gap-1 text-[#f5c451] font-numbers tabular-nums shrink-0 pl-1 border-l border-white/10">
                    <Clock className="w-3 h-3" />
                    {formatClock(remainingGameTimerSec)}
                  </span>
                )}
              </div>
            </div>

            {/* Right Quick Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowFilterBar((prev) => !prev);
                }}
                className={`p-2 rounded-xl border transition cursor-pointer ${
                  showFilterBar
                    ? 'bg-[#f5c451]/20 border-[#f5c451] text-[#fde68a]'
                    : 'royal-glass text-[var(--rl-muted)] hover:text-[var(--rl-text)]'
                }`}
                title={t.filterLabel}
                aria-label={t.filterLabel}
              >
                <Filter className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setIsInGameChatOpen(true);
                }}
                className="p-2 rounded-xl royal-glass text-[#f5c451] hover:border-[#f5c451]/60 transition cursor-pointer"
                title={t.chat}
                aria-label={t.chat}
              >
                <MessageSquare className="w-4 h-4" />
              </button>

              {!gameState.isOnlineLive && (
                <button
                  onClick={handleRestartMatch}
                  className="p-2 rounded-xl royal-glass text-[var(--rl-muted)] hover:text-[var(--rl-text)] hover:border-[#f5c451]/60 transition cursor-pointer"
                  title={t.restart}
                  aria-label={t.restart}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}

              {/* Settings Gear Button (replaces Audio/Sound icon) */}
              <button
                id="game-settings-btn"
                onClick={() => {
                  sound.playClick();
                  setIsSettingsOpen(true);
                }}
                className="p-2 rounded-xl royal-glass text-[var(--rl-text)] hover:text-[#f5c451] hover:border-[#f5c451]/60 transition cursor-pointer"
                title={t.settings}
                aria-label={t.settings}
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Main Arena */}
          <main className="w-full max-w-4xl mx-auto my-auto flex flex-col items-center justify-center py-2">
            {/* Optional Detailed Token Filter Bar */}
            {showFilterBar && (
              <div
                id="detailed-filter-bar"
                className="w-full max-w-[460px] sm:max-w-[520px] mb-2 flex items-center justify-between gap-2 px-1"
              >
                <span className="text-xs text-[var(--rl-muted)] font-medium whitespace-nowrap">
                  {t.filterLabel}:
                </span>
                <div className="flex items-center gap-1 p-1 rounded-xl royal-glass overflow-x-auto">
                  {(
                    [
                      { id: 'all', label: t.filterAll },
                      { id: 'active', label: t.filterTrack },
                      { id: 'yard', label: t.filterYard },
                      { id: 'safe', label: t.filterSafe },
                      { id: 'home', label: t.filterHome },
                    ] as { id: TokenFilterId; label: string }[]
                  ).map((tab) => {
                    const active = tokenFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        id={`filter-tab-${tab.id}`}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setTokenFilter(tab.id);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#f5c451] text-[#121633]'
                            : 'text-[var(--rl-muted)] hover:text-[var(--rl-text)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Top Player Cards Row (Green & Yellow) */}
            <div
              className={`w-full ${
                isCompactBoard
                  ? 'max-w-[390px] sm:max-w-[445px] md:max-w-[485px] mb-1.5'
                  : 'max-w-[420px] sm:max-w-[480px] md:max-w-[520px] mb-2'
              } flex items-center justify-between px-1`}
            >
              {greenPlayer ? (
                <PlayerCard
                  player={greenPlayer}
                  isActive={true}
                  isCurrentTurn={activePlayer?.color === 'green'}
                  countdown={gameState.turnCountdown}
                  speechBubble={speechBubbles[greenPlayer.id]}
                  variant={cardVariant}
                />
              ) : (
                <div className="w-36 sm:w-44" />
              )}

              {yellowPlayer ? (
                <PlayerCard
                  player={yellowPlayer}
                  isActive={true}
                  isCurrentTurn={activePlayer?.color === 'yellow'}
                  countdown={gameState.turnCountdown}
                  speechBubble={speechBubbles[yellowPlayer.id]}
                  variant={cardVariant}
                />
              ) : (
                <div className="w-36 sm:w-44" />
              )}
            </div>

            {/* Ludo Board */}
            <div className="relative w-full flex items-center justify-center">
              <LudoBoard
                players={gameState.players}
                activePlayer={activePlayer}
                validTokenIds={gameState.validMovesTokenIds}
                movingTokenId={gameState.movingTokenId}
                onTokenClick={handleMoveToken}
                isBotTurn={!isLocalControlledTurn}
                boardTheme={settings.boardTheme}
                tokenFilter={showFilterBar ? tokenFilter : 'all'}
                highlightLegal={settings.highlightLegalMoves}
                showHints={settings.showHints}
                safeZonesEnabled={gameState.rules.safeZonesEnabled}
                graphics={settings.graphics}
              />
            </div>

            {/* Bottom Player Cards Row (Red & Blue) */}
            <div
              className={`w-full ${
                isCompactBoard
                  ? 'max-w-[390px] sm:max-w-[445px] md:max-w-[485px] mt-1.5'
                  : 'max-w-[420px] sm:max-w-[480px] md:max-w-[520px] mt-2'
              } flex items-center justify-between px-1`}
            >
              {redPlayer ? (
                <PlayerCard
                  player={redPlayer}
                  isActive={true}
                  isCurrentTurn={activePlayer?.color === 'red'}
                  countdown={gameState.turnCountdown}
                  speechBubble={speechBubbles[redPlayer.id]}
                  variant={cardVariant}
                />
              ) : (
                <div className="w-36 sm:w-44" />
              )}

              {bluePlayer ? (
                <PlayerCard
                  player={bluePlayer}
                  isActive={true}
                  isCurrentTurn={activePlayer?.color === 'blue'}
                  countdown={gameState.turnCountdown}
                  speechBubble={speechBubbles[bluePlayer.id]}
                  variant={cardVariant}
                />
              ) : (
                <div className="w-36 sm:w-44" />
              )}
            </div>

            {/* Dice Control Area */}
            {isCompactBoard ? (
              <div className="mt-2.5 w-full max-w-[445px] flex items-center justify-between gap-3 px-3 py-2 rounded-2xl royal-glass">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setIsSettingsOpen(true);
                  }}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[var(--rl-text)] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-teal-400" />
                  <span>{t.board}</span>
                </button>

                <DiceRoller
                  value={gameState.currentDiceValue}
                  isRolling={gameState.status === 'rolling'}
                  canRoll={gameState.status === 'waiting_roll' && isLocalControlledTurn}
                  activeColor={activePlayer?.color || 'red'}
                  onRoll={handleRollDice}
                  isBotTurn={Boolean(activePlayer?.isBot)}
                  isWaitingRemote={isWaitingRemote}
                  boardTheme={settings.boardTheme}
                  language={lang}
                />

                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setIsInGameChatOpen(true);
                  }}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[var(--rl-text)] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#f5c451]" />
                  <span>{t.chat}</span>
                </button>
              </div>
            ) : (
              <div className="mt-3 flex flex-col items-center">
                <DiceRoller
                  value={gameState.currentDiceValue}
                  isRolling={gameState.status === 'rolling'}
                  canRoll={gameState.status === 'waiting_roll' && isLocalControlledTurn}
                  activeColor={activePlayer?.color || 'red'}
                  onRoll={handleRollDice}
                  isBotTurn={Boolean(activePlayer?.isBot)}
                  isWaitingRemote={isWaitingRemote}
                  boardTheme={settings.boardTheme}
                  language={lang}
                />
                {showFilterBar && (
                  <div className="mt-1.5 text-[11px] text-[var(--rl-muted)]">
                    {t.activeBoard}: {lang === 'hi' ? boardMeta?.labelHi : boardMeta?.labelEn} ·{' '}
                    {activePlayer?.name}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      )}

      {/* Modals */}
      <GameSetupModal
        isOpen={isSetupOpen}
        mode={selectedMode}
        language={lang}
        playerName={profile.username}
        playerAvatar={profile.avatar}
        onClose={() => setIsSetupOpen(false)}
        onStartGame={(players, isOnline, roomCode) =>
          handleStartGame(players, isOnline, roomCode)
        }
        onOpenOnline={() => setIsOnlineOpen(true)}
      />

      <OnlineMultiplayerModal
        isOpen={isOnlineOpen}
        onClose={() => setIsOnlineOpen(false)}
        language={lang}
        profile={profile}
        rules={settings.rules}
        isSignedIn={isSignedIn}
        onSignIn={handleSignIn}
        onEnterRoomGame={handleEnterOnlineRoom}
      />

      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        language={lang}
        profile={profile}
        matchHistory={matchHistory}
        onUpdateProfile={handleUpdateProfile}
      />

      <LeaderboardModal
        isOpen={isLeaderboardOpen}
        onClose={() => setIsLeaderboardOpen(false)}
        language={lang}
        profile={profile}
      />

      <WorldChatModal
        isOpen={isWorldChatOpen}
        onClose={() => setIsWorldChatOpen(false)}
        onInviteFriend={() => {
          setIsWorldChatOpen(false);
          setIsOnlineOpen(true);
        }}
      />

      <InGameChatDrawer
        isOpen={isInGameChatOpen}
        onClose={() => setIsInGameChatOpen(false)}
        onSendReaction={(text) => {
          showSpeechReaction(activePlayer?.id || 'p-red', text);
        }}
      />

      <WinnerModal
        isOpen={isWinnerOpen}
        players={gameState.players}
        language={lang}
        durationSec={gameState.matchElapsedSec}
        totalTurns={gameState.totalTurns}
        totalCaptures={gameState.totalCaptures}
        xpEarned={lastXpEarned}
        didUserWin={lastDidUserWin}
        onPlayAgain={handleRestartMatch}
        onHome={() => {
          setIsWinnerOpen(false);
          setCurrentScreen('home');
        }}
      />

      <RulesGuideModal
        isOpen={isRulesOpen}
        onClose={() => setIsRulesOpen(false)}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onResetSettings={handleResetSettings}
        playerLevel={profile.level}
        unlockedThemes={profile.unlockedThemes}
        onOpenRules={() => setIsRulesOpen(true)}
      />
    </div>
  );
}

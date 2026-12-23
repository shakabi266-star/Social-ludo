import { GameState, Player, PlayerColor, Token } from '../types';
import { getTrackIndex, isSafeStep } from './boardCoordinates';

// Genuinely random fair die roll (1..6) using Math.floor(Math.random() * 6) + 1
export function rollFairDie(): number {
  return Math.floor(Math.random() * 6) + 1;
}

// Check which tokens can legally move for the current player with diceValue
export function getValidMoves(player: Player, diceValue: number): string[] {
  if (diceValue < 1 || diceValue > 6) return [];

  const validTokenIds: string[] = [];

  for (const token of player.tokens) {
    if (token.isFinished || token.step === 56) {
      continue;
    }

    if (token.step === -1) {
      // In base yard: can only leave starting area when a 6 is rolled
      if (diceValue === 6) {
        validTokenIds.push(token.id);
      }
    } else {
      // Exact finish required (cannot overshoot 56)
      const targetStep = token.step + diceValue;
      if (targetStep <= 56) {
        validTokenIds.push(token.id);
      }
    }
  }

  return validTokenIds;
}

// Generate the sequence of steps a token takes for smooth hopping animation
export function getStepSequence(fromStep: number, diceValue: number): number[] {
  if (fromStep === -1) {
    return [0]; // Spawn directly onto start square
  }

  const sequence: number[] = [];
  const targetStep = Math.min(56, fromStep + diceValue);
  for (let s = fromStep + 1; s <= targetStep; s++) {
    sequence.push(s);
  }
  return sequence;
}

export interface CaptureResult {
  hasCapture: boolean;
  capturedToken: Token | null;
  capturedPlayerColor: PlayerColor | null;
}

export function checkForCapture(
  players: Player[],
  movingColor: PlayerColor,
  targetStep: number,
  safeZonesEnabled: boolean = true
): CaptureResult {
  // Yard and home lane cannot have captures
  if (targetStep < 0 || targetStep > 50) {
    return { hasCapture: false, capturedToken: null, capturedPlayerColor: null };
  }

  // Respect configurable safe zones rule
  if (safeZonesEnabled && isSafeStep(movingColor, targetStep)) {
    return { hasCapture: false, capturedToken: null, capturedPlayerColor: null };
  }

  const movingTrackIdx = getTrackIndex(movingColor, targetStep);
  if (movingTrackIdx === -1) {
    return { hasCapture: false, capturedToken: null, capturedPlayerColor: null };
  }

  for (const player of players) {
    if (player.color === movingColor) continue;

    for (const token of player.tokens) {
      if (token.step >= 0 && token.step <= 50 && !token.isFinished) {
        const oppTrackIdx = getTrackIndex(player.color, token.step);
        if (oppTrackIdx === movingTrackIdx) {
          return {
            hasCapture: true,
            capturedToken: token,
            capturedPlayerColor: player.color,
          };
        }
      }
    }
  }

  return { hasCapture: false, capturedToken: null, capturedPlayerColor: null };
}

export function hasPlayerWon(player: Player): boolean {
  return player.tokens.every((t) => t.isFinished || t.step === 56);
}

export function getNextPlayerIndex(players: Player[], currentIndex: number): number {
  const total = players.length;
  let next = (currentIndex + 1) % total;
  let attempts = 0;

  while (players[next]?.hasFinished && attempts < total) {
    next = (next + 1) % total;
    attempts++;
  }

  return next;
}

export function isGameOver(players: Player[]): boolean {
  const unfinishedCount = players.filter((p) => !p.hasFinished).length;
  return unfinishedCount <= 1;
}

// Intelligent Bot Decision Engine respecting configurable rules & difficulty
export function chooseBotMove(
  gameState: GameState,
  botPlayer: Player,
  validTokenIds: string[]
): string | null {
  if (validTokenIds.length === 0) return null;
  if (validTokenIds.length === 1) return validTokenIds[0];

  const dice = gameState.currentDiceValue || 1;
  const safeZonesEnabled = gameState.rules?.safeZonesEnabled ?? true;
  const candidates: { tokenId: string; score: number }[] = [];

  for (const tokenId of validTokenIds) {
    const token = botPlayer.tokens.find((t) => t.id === tokenId);
    if (!token) continue;

    let score = 0;
    const currentStep = token.step;
    const targetStep = currentStep === -1 ? 0 : currentStep + dice;

    // 1. Finishing a token into Home Triangle
    if (targetStep === 56) {
      score += 1000;
    }

    // 2. Capturing an opponent
    const capture = checkForCapture(gameState.players, botPlayer.color, targetStep, safeZonesEnabled);
    if (capture.hasCapture) {
      score += gameState.rules?.captureBonus ? 850 : 720;
    }

    // 3. Opening a new token on 6
    if (currentStep === -1 && dice === 6) {
      const outTokens = botPlayer.tokens.filter((t) => t.step >= 0 && !t.isFinished).length;
      score += 500 - outTokens * 45;
    }

    // 4. Moving to a safe star square
    if (safeZonesEnabled && isSafeStep(botPlayer.color, targetStep)) {
      score += 340;
    }

    // 5. Escaping danger
    if (
      currentStep >= 0 &&
      currentStep <= 50 &&
      (!safeZonesEnabled || !isSafeStep(botPlayer.color, currentStep))
    ) {
      const curTrackIdx = getTrackIndex(botPlayer.color, currentStep);
      let inDanger = false;
      for (const other of gameState.players) {
        if (other.color === botPlayer.color) continue;
        for (const ot of other.tokens) {
          if (ot.step >= 0 && ot.step <= 50) {
            const oppTrackIdx = getTrackIndex(other.color, ot.step);
            const dist = (curTrackIdx - oppTrackIdx + 52) % 52;
            if (dist >= 1 && dist <= 6) {
              inDanger = true;
              break;
            }
          }
        }
        if (inDanger) break;
      }
      if (inDanger) score += 420;
    }

    // 6. Entering home stretch safety
    if (targetStep >= 51 && targetStep < 56 && currentStep < 51) {
      score += 310;
    }

    // 7. General progress towards home
    score += targetStep * 4;

    if (botPlayer.botDifficulty === 'easy') {
      score += (Math.random() - 0.5) * 650;
    } else if (botPlayer.botDifficulty === 'medium') {
      score += (Math.random() - 0.5) * 160;
    }

    candidates.push({ tokenId, score });
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.tokenId || validTokenIds[0];
}

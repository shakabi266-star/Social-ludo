import { BoardCoordinates, PlayerColor } from '../types';

// The 52 track tiles in clockwise sequence on a 15x15 board
export const TRACK_COORDINATES: BoardCoordinates[] = [
  /* 0..4: Green arm top-horizontal */
  { x: 1, y: 6 }, // 0: Green Start [SAFE]
  { x: 2, y: 6 }, // 1
  { x: 3, y: 6 }, // 2
  { x: 4, y: 6 }, // 3
  { x: 5, y: 6 }, // 4

  /* 5..10: Top-arm left vertical */
  { x: 6, y: 5 }, // 5
  { x: 6, y: 4 }, // 6
  { x: 6, y: 3 }, // 7
  { x: 6, y: 2 }, // 8: Safe Star [SAFE]
  { x: 6, y: 1 }, // 9
  { x: 6, y: 0 }, // 10

  /* 11..12: Top turn */
  { x: 7, y: 0 }, // 11
  { x: 8, y: 0 }, // 12

  /* 13..17: Top-arm right vertical */
  { x: 8, y: 1 }, // 13: Yellow Start [SAFE]
  { x: 8, y: 2 }, // 14
  { x: 8, y: 3 }, // 15
  { x: 8, y: 4 }, // 16
  { x: 8, y: 5 }, // 17

  /* 18..23: Right-arm top horizontal */
  { x: 9, y: 6 }, // 18
  { x: 10, y: 6 }, // 19
  { x: 11, y: 6 }, // 20
  { x: 12, y: 6 }, // 21: Safe Star [SAFE]
  { x: 13, y: 6 }, // 22
  { x: 14, y: 6 }, // 23

  /* 24..25: Right turn */
  { x: 14, y: 7 }, // 24
  { x: 14, y: 8 }, // 25

  /* 26..30: Right-arm bottom horizontal */
  { x: 13, y: 8 }, // 26: Blue Start [SAFE]
  { x: 12, y: 8 }, // 27
  { x: 11, y: 8 }, // 28
  { x: 10, y: 8 }, // 29
  { x: 9, y: 8 }, // 30

  /* 31..36: Bottom-arm right vertical */
  { x: 8, y: 9 }, // 31
  { x: 8, y: 10 }, // 32
  { x: 8, y: 11 }, // 33
  { x: 8, y: 12 }, // 34: Safe Star [SAFE]
  { x: 8, y: 13 }, // 35
  { x: 8, y: 14 }, // 36

  /* 37..38: Bottom turn */
  { x: 7, y: 14 }, // 37
  { x: 6, y: 14 }, // 38

  /* 39..43: Bottom-arm left vertical */
  { x: 6, y: 13 }, // 39: Red Start [SAFE]
  { x: 6, y: 12 }, // 40
  { x: 6, y: 11 }, // 41
  { x: 6, y: 10 }, // 42
  { x: 6, y: 9 }, // 43

  /* 44..49: Left-arm bottom horizontal */
  { x: 5, y: 8 }, // 44
  { x: 4, y: 8 }, // 45
  { x: 3, y: 8 }, // 46
  { x: 2, y: 8 }, // 47: Safe Star [SAFE]
  { x: 1, y: 8 }, // 48
  { x: 0, y: 8 }, // 49

  /* 50..51: Left turn */
  { x: 0, y: 7 }, // 50
  { x: 0, y: 6 }, // 51
];

// Color starting offsets on the 52-cell track
export const COLOR_START_TRACK_INDEX: Record<PlayerColor, number> = {
  green: 0,
  yellow: 13,
  blue: 26,
  red: 39,
};

// Safe spot indices on the 52-cell track
export const SAFE_TRACK_INDICES = new Set<number>([
  0, 8, 13, 21, 26, 34, 39, 47,
]);

// 5 Home Run path coordinates leading to center triangle for each color
export const HOME_PATHS: Record<PlayerColor, BoardCoordinates[]> = {
  green: [
    { x: 1, y: 7 },
    { x: 2, y: 7 },
    { x: 3, y: 7 },
    { x: 4, y: 7 },
    { x: 5, y: 7 },
  ],
  yellow: [
    { x: 7, y: 1 },
    { x: 7, y: 2 },
    { x: 7, y: 3 },
    { x: 7, y: 4 },
    { x: 7, y: 5 },
  ],
  blue: [
    { x: 13, y: 7 },
    { x: 12, y: 7 },
    { x: 11, y: 7 },
    { x: 10, y: 7 },
    { x: 9, y: 7 },
  ],
  red: [
    { x: 7, y: 13 },
    { x: 7, y: 12 },
    { x: 7, y: 11 },
    { x: 7, y: 10 },
    { x: 7, y: 9 },
  ],
};

// Home center winning coordinates
export const HOME_CENTER_COORDINATES: Record<PlayerColor, BoardCoordinates> = {
  green: { x: 6.3, y: 7 },
  yellow: { x: 7, y: 6.3 },
  blue: { x: 7.7, y: 7 },
  red: { x: 7, y: 7.7 },
};

// 4 Yard spawn spots for each base
export const YARD_COORDINATES: Record<PlayerColor, BoardCoordinates[]> = {
  green: [
    { x: 1.5, y: 1.5 },
    { x: 3.5, y: 1.5 },
    { x: 1.5, y: 3.5 },
    { x: 3.5, y: 3.5 },
  ],
  yellow: [
    { x: 10.5, y: 1.5 },
    { x: 12.5, y: 1.5 },
    { x: 10.5, y: 3.5 },
    { x: 12.5, y: 3.5 },
  ],
  blue: [
    { x: 10.5, y: 10.5 },
    { x: 12.5, y: 10.5 },
    { x: 10.5, y: 12.5 },
    { x: 12.5, y: 12.5 },
  ],
  red: [
    { x: 1.5, y: 10.5 },
    { x: 3.5, y: 10.5 },
    { x: 1.5, y: 12.5 },
    { x: 3.5, y: 12.5 },
  ],
};

// Calculate exact board coordinates (x: 0..14, y: 0..14) for any token step
export function getTokenCoordinate(
  color: PlayerColor,
  tokenIndex: number,
  step: number
): BoardCoordinates {
  if (step === -1) {
    // Inside base yard
    return YARD_COORDINATES[color][tokenIndex] || { x: 0, y: 0 };
  }

  if (step >= 0 && step <= 50) {
    // On the 52-cell track
    const startIdx = COLOR_START_TRACK_INDEX[color];
    const trackIdx = (startIdx + step) % 52;
    return TRACK_COORDINATES[trackIdx];
  }

  if (step >= 51 && step <= 55) {
    // In color home run stretch
    const homeIdx = step - 51;
    return HOME_PATHS[color][homeIdx];
  }

  // Step === 56: Home Center Winner slot
  return HOME_CENTER_COORDINATES[color];
}

// Check if a given step position is a safe cell
export function isSafeStep(color: PlayerColor, step: number): boolean {
  if (step < 0) return true; // Yard is safe
  if (step >= 51) return true; // Home path & center are safe
  const startIdx = COLOR_START_TRACK_INDEX[color];
  const trackIdx = (startIdx + step) % 52;
  return SAFE_TRACK_INDICES.has(trackIdx);
}

// Convert step to global track index (or -1 if in yard/home)
export function getTrackIndex(color: PlayerColor, step: number): number {
  if (step < 0 || step > 50) return -1;
  const startIdx = COLOR_START_TRACK_INDEX[color];
  return (startIdx + step) % 52;
}

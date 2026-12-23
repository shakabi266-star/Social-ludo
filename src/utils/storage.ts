import {
  BoardThemeId,
  GameSettings,
  MatchRecord,
  PlayerProfile,
} from '../types';
import {
  auth,
  db,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  addDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
  OperationType,
  handleFirestoreError,
  User,
} from '../firebase';

export const DEFAULT_SETTINGS: GameSettings = {
  language: 'en',
  appearance: 'royal_gold',
  boardTheme: 'royal_fusion',
  graphics: 'high',
  masterVolume: 85,
  musicVolume: 35,
  diceVolume: 90,
  moveVolume: 85,
  buttonVolume: 70,
  musicEnabled: false,
  animationSpeed: 'normal',
  autoMove: false,
  highlightLegalMoves: true,
  vibration: true,
  showHints: true,
  rules: {
    threeSixesRule: true,
    captureBonus: true,
    homeBonus: true,
    safeZonesEnabled: true,
    turnTimerSeconds: 20,
    gameTimerMinutes: 0,
  },
};

export const ACHIEVEMENTS_CATALOG = [
  { id: 'first_win', titleEn: 'First Victory', titleHi: 'पहली जीत', icon: '🏆', descEn: 'Win your first Ludo match', descHi: 'अपना पहला लूडो मैच जीतें' },
  { id: 'streak_3', titleEn: 'Hat-Trick', titleHi: 'हैट-ट्रिक', icon: '🔥', descEn: 'Reach a 3-win streak', descHi: 'लगातार 3 मैच जीतें' },
  { id: 'veteran_10', titleEn: 'Royal Veteran', titleHi: 'रॉयल दिग्गज', icon: '👑', descEn: 'Play 10 matches', descHi: '10 मैच पूरे करें' },
  { id: 'theme_master', titleEn: 'Theme Collector', titleHi: 'थीम संग्राहक', icon: '💎', descEn: 'Reach Level 3 to unlock themes', descHi: 'लेवल 3 तक पहुँचें' },
  { id: 'hunter', titleEn: 'Sharp Hunter', titleHi: 'सटीक शिकारी', icon: '⚔️', descEn: 'Capture 3+ pawns in one match', descHi: 'एक मैच में 3+ गोटियाँ काटें' },
];

const SETTINGS_KEY = 'royal_ludo_settings_v1';
const PROFILE_KEY = 'royal_ludo_profile_v1';
const HISTORY_KEY = 'royal_ludo_history_v1';

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      rules: {
        ...DEFAULT_SETTINGS.rules,
        ...(parsed.rules || {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function xpForLevel(level: number): number {
  return level * 250;
}

export function computeLevelFromXp(xp: number): number {
  let lvl = 1;
  let remaining = xp;
  while (remaining >= xpForLevel(lvl) && lvl < 999) {
    remaining -= xpForLevel(lvl);
    lvl++;
  }
  return lvl;
}

export function createDefaultProfile(user?: User | null): PlayerProfile {
  const uid = user?.uid || 'guest-local';
  const shortId = uid === 'guest-local' ? 'RL-GUEST' : `RL-${uid.slice(0, 6).toUpperCase()}`;
  return {
    uid,
    username: user?.displayName?.slice(0, 24) || 'Royal Player',
    avatar: '👑',
    playerId: shortId,
    level: 1,
    xp: 0,
    totalMatches: 0,
    wins: 0,
    losses: 0,
    currentStreak: 0,
    bestStreak: 0,
    unlockedThemes: ['royal_fusion', 'petal', 'madhubani', 'royal_gold', 'wooden'],
    achievements: [],
  };
}

export function loadLocalProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return createDefaultProfile(null);
    return { ...createDefaultProfile(null), ...JSON.parse(raw) };
  } catch {
    return createDefaultProfile(null);
  }
}

export function saveLocalProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore
  }
}

export function loadLocalHistory(): MatchRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalHistory(records: MatchRecord[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(records.slice(0, 30)));
  } catch {
    // Ignore
  }
}

// Compute which themes are unlocked at a given level (always allow our 3 custom/photo boards + starter royal themes)
export function getUnlockedThemesForLevel(level: number): BoardThemeId[] {
  const unlocked: BoardThemeId[] = ['royal_fusion', 'petal', 'madhubani', 'royal_gold', 'wooden'];
  if (level >= 2) unlocked.push('marble');
  if (level >= 3) unlocked.push('diamond');
  if (level >= 4) unlocked.push('neon_cyber');
  if (level >= 5) unlocked.push('galaxy');
  return unlocked;
}

// Sync user profile from Firestore on login
export async function syncProfileFromCloud(user: User): Promise<PlayerProfile> {
  const userPath = `users/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', user.uid));
    if (snap.exists()) {
      const d = snap.data();
      const profile: PlayerProfile = {
        uid: user.uid,
        username: String(d.username || user.displayName || 'Royal Player').slice(0, 32),
        avatar: String(d.avatar || '👑').slice(0, 16),
        playerId: `RL-${user.uid.slice(0, 6).toUpperCase()}`,
        level: Number(d.level || 1),
        xp: Number(d.xp || 0),
        totalMatches: Number(d.totalMatches || 0),
        wins: Number(d.wins || 0),
        losses: Number(d.losses || 0),
        currentStreak: Number(d.currentStreak || 0),
        bestStreak: Number(d.bestStreak || 0),
        unlockedThemes: Array.isArray(d.unlockedThemes)
          ? d.unlockedThemes
          : getUnlockedThemesForLevel(Number(d.level || 1)),
        achievements: Array.isArray(d.achievements) ? d.achievements : [],
      };
      saveLocalProfile(profile);
      return profile;
    }

    // First-time cloud profile creation (strictly matching firestore.rules blueprint)
    const fresh = createDefaultProfile(user);
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      username: fresh.username,
      avatar: fresh.avatar,
      level: fresh.level,
      xp: fresh.xp,
      totalMatches: fresh.totalMatches,
      wins: fresh.wins,
      losses: fresh.losses,
      currentStreak: fresh.currentStreak,
      bestStreak: fresh.bestStreak,
      unlockedThemes: fresh.unlockedThemes,
      achievements: fresh.achievements,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Store PII strictly in isolated private doc
    if (user.email) {
      await setDoc(doc(db, 'users', user.uid, 'private', 'account'), {
        ownerId: user.uid,
        email: user.email.slice(0, 254),
        updatedAt: serverTimestamp(),
      });
    }

    // Seed leaderboard row
    await setDoc(doc(db, 'leaderboards', user.uid), {
      uid: user.uid,
      username: fresh.username,
      avatar: fresh.avatar,
      level: fresh.level,
      xp: fresh.xp,
      wins: fresh.wins,
      totalMatches: fresh.totalMatches,
      winRate: 0,
      updatedAt: serverTimestamp(),
    });

    saveLocalProfile(fresh);
    return fresh;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }
}

export async function saveProfileToCloud(profile: PlayerProfile): Promise<void> {
  saveLocalProfile(profile);
  const user = auth.currentUser;
  if (!user || profile.uid !== user.uid) return;
  const userRef = doc(db, 'users', user.uid);
  const lbRef = doc(db, 'leaderboards', user.uid);
  const safeFields = {
    username: profile.username.slice(0, 32) || 'Royal Player',
    avatar: profile.avatar.slice(0, 16) || '👑',
    level: Math.max(1, Math.min(999, Math.round(profile.level))),
    xp: Math.max(0, Math.round(profile.xp)),
    totalMatches: Math.max(0, Math.round(profile.totalMatches)),
    wins: Math.max(0, Math.round(profile.wins)),
    losses: Math.max(0, Math.round(profile.losses)),
    currentStreak: Math.max(0, Math.round(profile.currentStreak)),
    bestStreak: Math.max(0, Math.round(profile.bestStreak)),
    unlockedThemes: profile.unlockedThemes.slice(0, 20),
    achievements: profile.achievements.slice(0, 30),
  };
  const winRate =
    safeFields.totalMatches > 0
      ? Math.min(100, Math.round((safeFields.wins / safeFields.totalMatches) * 100))
      : 0;

  try {
    const existingSnap = await getDoc(userRef);
    if (existingSnap.exists()) {
      await updateDoc(userRef, {
        ...safeFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(userRef, {
        uid: user.uid,
        ...safeFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const lbSnap = await getDoc(lbRef);
    const lbPayload = {
      username: safeFields.username,
      avatar: safeFields.avatar,
      level: safeFields.level,
      xp: safeFields.xp,
      wins: safeFields.wins,
      totalMatches: safeFields.totalMatches,
      winRate,
      updatedAt: serverTimestamp(),
    };
    if (lbSnap.exists()) {
      await updateDoc(lbRef, lbPayload);
    } else {
      await setDoc(lbRef, {
        uid: user.uid,
        ...lbPayload,
      });
    }
  } catch (error) {
    console.error('Could not sync profile to cloud:', error);
  }
}

export async function recordMatchToCloud(
  record: Omit<MatchRecord, 'id' | 'ownerId' | 'createdAt'>
): Promise<MatchRecord[]> {
  const user = auth.currentUser;
  const localItem: MatchRecord = {
    id: `local-${Date.now()}`,
    ownerId: user?.uid || 'guest-local',
    ...record,
    createdAt: new Date().toISOString(),
  };
  const updatedLocal = [localItem, ...loadLocalHistory()].slice(0, 30);
  saveLocalHistory(updatedLocal);

  if (!user) return updatedLocal;

  try {
    await addDoc(collection(db, 'matches'), {
      ownerId: user.uid,
      mode: record.mode.slice(0, 32),
      result: record.result,
      rank: Math.max(1, Math.min(4, record.rank)),
      playerCount: Math.max(2, Math.min(4, record.playerCount)),
      durationSec: Math.max(0, Math.min(86400, Math.round(record.durationSec))),
      xpEarned: Math.max(0, Math.min(5000, Math.round(record.xpEarned))),
      themeId: record.themeId.slice(0, 32),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Could not record match to cloud:', error);
  }
  return updatedLocal;
}

export async function fetchCloudMatchHistory(): Promise<MatchRecord[]> {
  const user = auth.currentUser;
  if (!user) return loadLocalHistory();
  try {
    const q = query(
      collection(db, 'matches'),
      where('ownerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId || user.uid),
        mode: String(data.mode || 'classic'),
        result: data.result === 'win' ? 'win' : 'loss',
        rank: Number(data.rank || 1),
        playerCount: Number(data.playerCount || 2),
        durationSec: Number(data.durationSec || 0),
        xpEarned: Number(data.xpEarned || 0),
        themeId: (data.themeId || 'royal_fusion') as BoardThemeId,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch {
    return loadLocalHistory();
  }
}

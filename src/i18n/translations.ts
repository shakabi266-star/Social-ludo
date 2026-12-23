import { Language } from '../types';

export interface Translations {
  brandTitle: string;
  brandTag: string;
  playNow: string;
  quickPlay: string;
  playWithFriends: string;
  computerMode: string;
  localMultiplayer: string;
  onlineMultiplayer: string;
  statistics: string;
  leaderboard: string;
  profile: string;
  settings: string;
  howToPlay: string;
  worldChat: string;
  signInGoogle: string;
  signOut: string;
  guestPlayer: string;
  level: string;
  xp: string;
  chooseTheme: string;
  changeBoard: string;
  activeBoard: string;
  language: string;
  english: string;
  hindi: string;
  // Game Screen
  menu: string;
  restart: string;
  chat: string;
  board: string;
  tapToRoll: string;
  rolling: string;
  bonusRoll: string;
  aiThinking: string;
  waitingOpponent: string;
  yourTurn: string;
  moveHint: string;
  // Filters
  filterLabel: string;
  filterAll: string;
  filterTrack: string;
  filterYard: string;
  filterSafe: string;
  filterHome: string;
  yard: string;
  track: string;
  home: string;
  // Settings Tabs
  tabLanguage: string;
  tabBoards: string;
  tabGraphics: string;
  tabSound: string;
  tabGameplay: string;
  tabRules: string;
  tabAppearance: string;
  tabOther: string;
  // Graphics
  graphicsQuality: string;
  low: string;
  medium: string;
  high: string;
  ultra: string;
  // Sound
  masterVolume: string;
  musicVolume: string;
  diceSound: string;
  moveSound: string;
  buttonSound: string;
  bgMusic: string;
  // Gameplay
  animationSpeed: string;
  slow: string;
  normal: string;
  fast: string;
  autoMove: string;
  highlightLegal: string;
  vibration: string;
  showHints: string;
  turnTimer: string;
  gameTimer: string;
  unlimited: string;
  // Rules
  threeSixesRule: string;
  captureBonus: string;
  homeBonus: string;
  safeZones: string;
  // Appearance
  themeRoyalGold: string;
  themeDark: string;
  themeLight: string;
  themeClassic: string;
  // Other
  privacyPolicy: string;
  terms: string;
  aboutGame: string;
  resetSettings: string;
  resetConfirm: string;
  done: string;
  savedAuto: string;
  selected: string;
  select: string;
  locked: string;
  unlockAtLvl: string;
  // Profile & Stats
  playerId: string;
  totalMatches: string;
  wins: string;
  losses: string;
  winRate: string;
  bestStreak: string;
  achievements: string;
  matchHistory: string;
  noMatchesYet: string;
  editName: string;
  save: string;
  // Online Multiplayer
  createRoom: string;
  joinRoom: string;
  publicRooms: string;
  privateRoom: string;
  roomCode: string;
  copyLink: string;
  copied: string;
  ready: string;
  startMatch: string;
  waitingPlayers: string;
  signInRequiredOnline: string;
  noPublicRooms: string;
  enterRoomCode: string;
  leaveRoom: string;
  // Winner Modal
  victory: string;
  defeat: string;
  matchCompleted: string;
  playAgain: string;
  returnHome: string;
  duration: string;
  captures: string;
  turns: string;
  xpEarned: string;
}

const EN: Translations = {
  brandTitle: 'ROYAL LUDO',
  brandTag: 'Premium 3D Board Game',
  playNow: 'Play Now',
  quickPlay: 'Quick Play',
  playWithFriends: 'Play With Friends',
  computerMode: 'Computer Mode',
  localMultiplayer: 'Local Multiplayer',
  onlineMultiplayer: 'Online Multiplayer',
  statistics: 'Game Statistics',
  leaderboard: 'Leaderboard',
  profile: 'Player Profile',
  settings: 'Settings',
  howToPlay: 'How To Play',
  worldChat: 'World Chat',
  signInGoogle: 'Sign in with Google',
  signOut: 'Sign Out',
  guestPlayer: 'Royal Guest',
  level: 'Level',
  xp: 'XP',
  chooseTheme: 'Choose Board & Theme',
  changeBoard: 'Change Board',
  activeBoard: 'Active Board',
  language: 'Language',
  english: 'English',
  hindi: 'हिंदी (Hindi)',
  menu: 'Menu',
  restart: 'Restart',
  chat: 'Chat',
  board: 'Board',
  tapToRoll: 'TAP TO ROLL',
  rolling: 'ROLLING...',
  bonusRoll: 'BONUS ROLL! (6)',
  aiThinking: 'AI Thinking...',
  waitingOpponent: 'Waiting for opponent...',
  yourTurn: 'Your Turn',
  moveHint: 'Tap a glowing pawn to move',
  filterLabel: 'Filter:',
  filterAll: 'All',
  filterTrack: 'Track',
  filterYard: 'Yard',
  filterSafe: 'Safe',
  filterHome: 'Home',
  yard: 'Yard',
  track: 'Track',
  home: 'Home',
  tabLanguage: 'Language',
  tabBoards: 'Boards',
  tabGraphics: 'Graphics',
  tabSound: 'Sound',
  tabGameplay: 'Gameplay',
  tabRules: 'Rules',
  tabAppearance: 'Theme',
  tabOther: 'Other',
  graphicsQuality: 'Graphics Quality',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  ultra: 'Ultra',
  masterVolume: 'Master Volume',
  musicVolume: 'Music Volume',
  diceSound: 'Dice Sound',
  moveSound: 'Token Move Sound',
  buttonSound: 'Button Sound',
  bgMusic: 'Background Music',
  animationSpeed: 'Animation Speed',
  slow: 'Slow',
  normal: 'Normal',
  fast: 'Fast',
  autoMove: 'Auto-Move Single Legal Pawn',
  highlightLegal: 'Highlight Legal Moves',
  vibration: 'Haptic Vibration',
  showHints: 'Show Move Hints',
  turnTimer: 'Turn Timer (seconds)',
  gameTimer: 'Match Timer Limit',
  unlimited: 'Unlimited',
  threeSixesRule: 'Three Consecutive 6s Pass Turn',
  captureBonus: 'Extra Turn After Capture',
  homeBonus: 'Extra Turn on Reaching Home',
  safeZones: 'Star Safe Zones Protection',
  themeRoyalGold: 'Royal Gold',
  themeDark: 'Dark',
  themeLight: 'Light',
  themeClassic: 'Classic Emerald',
  privacyPolicy: 'Privacy Policy',
  terms: 'Terms & Conditions',
  aboutGame: 'About Royal Ludo',
  resetSettings: 'Reset All Settings',
  resetConfirm: 'Settings restored to defaults',
  done: 'Done',
  savedAuto: 'Changes apply immediately & save automatically',
  selected: 'Selected',
  select: 'Select',
  locked: 'Locked',
  unlockAtLvl: 'Unlock at Lv.',
  playerId: 'Player ID',
  totalMatches: 'Total Matches',
  wins: 'Wins',
  losses: 'Losses',
  winRate: 'Win Rate',
  bestStreak: 'Best Streak',
  achievements: 'Achievements',
  matchHistory: 'Match History',
  noMatchesYet: 'Play a match to record your history here.',
  editName: 'Edit',
  save: 'Save',
  createRoom: 'Create Room',
  joinRoom: 'Join Room',
  publicRooms: 'Public Rooms',
  privateRoom: 'Private Room',
  roomCode: 'Room Code',
  copyLink: 'Copy Invite Link',
  copied: 'Copied!',
  ready: 'Ready',
  startMatch: 'Start Match',
  waitingPlayers: 'Waiting for players...',
  signInRequiredOnline: 'Sign in with Google to create or join live online rooms.',
  noPublicRooms: 'No open public rooms yet. Create one to play!',
  enterRoomCode: 'Enter 6-character code',
  leaveRoom: 'Leave',
  victory: 'ROYAL VICTORY!',
  defeat: 'MATCH FINISHED',
  matchCompleted: 'MATCH COMPLETED',
  playAgain: 'Play Again',
  returnHome: 'Return Home',
  duration: 'Duration',
  captures: 'Captures',
  turns: 'Turns',
  xpEarned: 'XP Earned',
};

const HI: Translations = {
  brandTitle: 'रॉयल लूडो',
  brandTag: 'प्रीमियम 3D बोर्ड गेम',
  playNow: 'अभी खेलें',
  quickPlay: 'क्विक प्ले',
  playWithFriends: 'दोस्तों के साथ खेलें',
  computerMode: 'कंप्यूटर मोड',
  localMultiplayer: 'लोकल मल्टीप्लेयर',
  onlineMultiplayer: 'ऑनलाइन मल्टीप्लेयर',
  statistics: 'गेम आंकड़े',
  leaderboard: 'लीडरबोर्ड',
  profile: 'प्लेयर प्रोफ़ाइल',
  settings: 'सेटिंग्स',
  howToPlay: 'खेल के नियम',
  worldChat: 'वर्ल्ड चैट',
  signInGoogle: 'Google से लॉगिन करें',
  signOut: 'लॉग आउट',
  guestPlayer: 'रॉयल गेस्ट',
  level: 'लेवल',
  xp: 'XP',
  chooseTheme: 'बोर्ड और थीम चुनें',
  changeBoard: 'बोर्ड बदलें',
  activeBoard: 'सक्रिय बोर्ड',
  language: 'भाषा (Language)',
  english: 'English (अंग्रेज़ी)',
  hindi: 'हिंदी (Hindi)',
  menu: 'मेन्यू',
  restart: 'पुनः प्रारंभ',
  chat: 'चैट',
  board: 'बोर्ड',
  tapToRoll: 'पासा फेंकें',
  rolling: 'घूम रहा है...',
  bonusRoll: 'बोनस चाल! (6)',
  aiThinking: 'AI सोच रहा है...',
  waitingOpponent: 'प्रतिद्वंद्वी की प्रतीक्षा...',
  yourTurn: 'आपकी चाल',
  moveHint: 'चमकती हुई गोटी पर टैप करें',
  filterLabel: 'फ़िल्टर:',
  filterAll: 'सभी',
  filterTrack: 'ट्रैक',
  filterYard: 'बेस',
  filterSafe: 'सेफ़',
  filterHome: 'होम',
  yard: 'बेस',
  track: 'ट्रैक',
  home: 'होम',
  tabLanguage: 'भाषा',
  tabBoards: 'बोर्ड',
  tabGraphics: 'ग्राफ़िक्स',
  tabSound: 'साउंड',
  tabGameplay: 'गेमप्ले',
  tabRules: 'नियम',
  tabAppearance: 'थीम',
  tabOther: 'अन्य',
  graphicsQuality: 'ग्राफ़िक्स क्वालिटी',
  low: 'लो',
  medium: 'मीडियम',
  high: 'हाई',
  ultra: 'अल्ट्रा',
  masterVolume: 'मास्टर वॉल्यूम',
  musicVolume: 'बैकग्राउंड म्यूज़िक वॉल्यूम',
  diceSound: 'पासा रोल साउंड',
  moveSound: 'गोटी चाल साउंड',
  buttonSound: 'बटन साउंड',
  bgMusic: 'बैकग्राउंड म्यूज़िक',
  animationSpeed: 'एनीमेशन गति',
  slow: 'धीमी',
  normal: 'सामान्य',
  fast: 'तेज़',
  autoMove: 'एकमात्र चाल ऑटो-मूव करें',
  highlightLegal: 'वैध चालें हाईलाइट करें',
  vibration: 'वाइब्रेशन',
  showHints: 'चाल के संकेत दिखाएँ',
  turnTimer: 'टर्न टाइमर (सेकंड)',
  gameTimer: 'मैच समय सीमा',
  unlimited: 'असीमित',
  threeSixesRule: 'लगातार तीन 6 पर चाल समाप्त',
  captureBonus: 'गोटी काटने पर अतिरिक्त चाल',
  homeBonus: 'होम पहुँचने पर अतिरिक्त चाल',
  safeZones: 'स्टार सेफ़ ज़ोन सुरक्षा',
  themeRoyalGold: 'रॉयल गोल्ड',
  themeDark: 'डार्क',
  themeLight: 'लाइट',
  themeClassic: 'क्लासिक एमराल्ड',
  privacyPolicy: 'गोपनीयता नीति',
  terms: 'नियम और शर्तें',
  aboutGame: 'रॉयल लूडो के बारे में',
  resetSettings: 'सभी सेटिंग्स रीसेट करें',
  resetConfirm: 'सेटिंग्स डिफ़ॉल्ट पर रीसेट हुईं',
  done: 'हो गया',
  savedAuto: 'बदलाव तुरंत लागू होते हैं और अपने आप सहेजे जाते हैं',
  selected: 'चयनित',
  select: 'चुनें',
  locked: 'लॉक्ड',
  unlockAtLvl: 'अनलॉक लेवल',
  playerId: 'प्लेयर ID',
  totalMatches: 'कुल मैच',
  wins: 'जीत',
  losses: 'हार',
  winRate: 'जीत प्रतिशत',
  bestStreak: 'सर्वश्रेष्ठ स्ट्रीक',
  achievements: 'उपलब्धियाँ',
  matchHistory: 'मैच इतिहास',
  noMatchesYet: 'इतिहास देखने के लिए कोई मैच खेलें।',
  editName: 'बदलें',
  save: 'सहेजें',
  createRoom: 'रूम बनाएँ',
  joinRoom: 'रूम जॉइन करें',
  publicRooms: 'पब्लिक रूम',
  privateRoom: 'प्राइवेट रूम',
  roomCode: 'रूम कोड',
  copyLink: 'इनवाइट लिंक कॉपी करें',
  copied: 'कॉपी हुआ!',
  ready: 'तैयार',
  startMatch: 'मैच शुरू करें',
  waitingPlayers: 'खिलाड़ियों की प्रतीक्षा...',
  signInRequiredOnline: 'लाइव ऑनलाइन रूम बनाने या जुड़ने के लिए Google से लॉगिन करें।',
  noPublicRooms: 'अभी कोई पब्लिक रूम खुला नहीं है। नया रूम बनाएँ!',
  enterRoomCode: '6 अंकों का कोड लिखें',
  leaveRoom: 'छोड़ें',
  victory: 'शाही जीत!',
  defeat: 'मैच समाप्त',
  matchCompleted: 'मैच पूरा हुआ',
  playAgain: 'फिर से खेलें',
  returnHome: 'होम जाएँ',
  duration: 'समय',
  captures: 'कैप्चर',
  turns: 'चालें',
  xpEarned: 'प्राप्त XP',
};

export const TRANSLATIONS: Record<Language, Translations> = {
  en: EN,
  hi: HI,
};

export function useT(lang: Language): Translations {
  return TRANSLATIONS[lang] || EN;
}

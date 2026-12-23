import { ChatMessage, FriendUser } from '../types';

export const INITIAL_WORLD_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'Aarav_King',
    avatar: '👑',
    color: 'yellow',
    text: 'Who is ready for a 4-player high stakes match? 🎲🔥',
    timestamp: '2m ago',
    isUser: false,
    badge: 'Pro 🏆',
  },
  {
    id: 'msg-2',
    sender: 'LudoQueen99',
    avatar: '👸',
    color: 'red',
    text: 'Just rolled three 6s in a row haha! Unstoppable!',
    timestamp: '1m ago',
    isUser: false,
    badge: 'Master 🌟',
  },
  {
    id: 'msg-3',
    sender: 'DiceStriker',
    avatar: '⚡',
    color: 'blue',
    text: 'Always keep your tokens safe on the stars ⭐',
    timestamp: 'Just now',
    isUser: false,
  },
  {
    id: 'msg-4',
    sender: 'Elena_Ru',
    avatar: '🦊',
    color: 'green',
    text: 'GG to everyone in room #842! That blue capture was insane 💥',
    timestamp: 'Just now',
    isUser: false,
  },
];

export const MOCK_FRIENDS: FriendUser[] = [
  {
    id: 'f-1',
    name: 'Alex Rivera',
    avatar: '😎',
    status: 'online',
    level: 28,
    winRate: '68%',
  },
  {
    id: 'f-2',
    name: 'Maya Patel',
    avatar: '🌟',
    status: 'in-game',
    level: 34,
    winRate: '74%',
  },
  {
    id: 'f-3',
    name: 'Kenji Sato',
    avatar: '🥷',
    status: 'online',
    level: 19,
    winRate: '61%',
  },
  {
    id: 'f-4',
    name: 'Sarah Connor',
    avatar: '🎯',
    status: 'offline',
    level: 15,
    winRate: '52%',
  },
];

export const QUICK_EMOJIS = ['🎲', '🔥', '👑', '😎', '💥', '⭐', '😭', '👏', '🚀', '🥳'];

export const QUICK_TAUNTS = [
  'Good Luck! 🍀',
  'Hurry up! ⏳',
  'Nice Roll! 🎲',
  'Oops, sorry! 🙈',
  'Watch your token! 🎯',
  'Well Played! 👏',
  'Almost got you! ⚡',
  'Rematch soon! ⚔️',
];

const BOT_CHAT_REPLIES = [
  'Great move! 👍',
  'I am coming for your red token! 😈',
  'Give me a 6 please dice! 🎲',
  'Nice strategy! ⭐',
  'Haha that was a close escape! 🏃‍♂️',
  'Good game everyone! 🎮',
  'GG! 🔥',
];

export function getRandomBotReply(): string {
  return BOT_CHAT_REPLIES[Math.floor(Math.random() * BOT_CHAT_REPLIES.length)];
}

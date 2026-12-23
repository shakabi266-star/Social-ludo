import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Send,
  MessageSquare,
  Users,
  Smile,
  ShieldCheck,
  UserPlus,
  Play,
  Volume2,
} from 'lucide-react';
import { ChatMessage, FriendUser } from '../types';
import {
  INITIAL_WORLD_MESSAGES,
  MOCK_FRIENDS,
  QUICK_EMOJIS,
  QUICK_TAUNTS,
  getRandomBotReply,
} from '../utils/mockChat';
import { sound } from '../utils/audio';

interface WorldChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInviteFriend?: (friend: FriendUser) => void;
}

export const WorldChatModal: React.FC<WorldChatModalProps> = ({
  isOpen,
  onClose,
  onInviteFriend,
}) => {
  const [activeTab, setActiveTab] = useState<'world' | 'friends'>('world');
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_WORLD_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [selectedFriend, setSelectedFriend] = useState<FriendUser | null>(null);
  const [friendChats, setFriendChats] = useState<Record<string, ChatMessage[]>>({
    'f-1': [
      {
        id: 'fc-1',
        sender: 'Alex Rivera',
        avatar: '😎',
        text: 'Hey! Ready for a 1v1 match?',
        timestamp: '5m ago',
        isUser: false,
      },
    ],
    'f-2': [
      {
        id: 'fc-2',
        sender: 'Maya Patel',
        avatar: '🌟',
        text: 'I just leveled up to 34! Challenge me anytime!',
        timestamp: '15m ago',
        isUser: false,
      },
    ],
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, selectedFriend, friendChats]);

  // Periodic random world chat chatter to feel alive
  useEffect(() => {
    if (!isOpen) return;

    const interval = setInterval(() => {
      const chatterers = [
        { name: 'Kavya_Delhi', avatar: '🌸', text: 'Rolling 6 on the first try is pure satisfaction! 🎲' },
        { name: 'Marcus_UK', avatar: '⚡', text: 'Who wants to join my custom room #409?' },
        { name: 'Zara_Pro', avatar: '👑', text: 'Red team always has good luck for me 🔥' },
      ];
      const randomChat = chatterers[Math.floor(Math.random() * chatterers.length)];

      const newMsg: ChatMessage = {
        id: `world-${Date.now()}`,
        sender: randomChat.name,
        avatar: randomChat.avatar,
        text: randomChat.text,
        timestamp: 'Just now',
        isUser: false,
      };

      setMessages((prev) => [...prev.slice(-25), newMsg]);
    }, 18000);

    return () => clearInterval(interval);
  }, [isOpen]);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;
    sound.playClick();

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'You',
      avatar: '👑',
      color: 'red',
      text: inputText.trim(),
      timestamp: 'Just now',
      isUser: true,
      badge: 'Player',
    };

    if (activeTab === 'world') {
      setMessages((prev) => [...prev, userMsg]);
      setInputText('');

      // Trigger automatic friendly community response after a brief delay
      setTimeout(() => {
        const reply: ChatMessage = {
          id: `bot-reply-${Date.now()}`,
          sender: 'LudoMaster_AI',
          avatar: '🤖',
          color: 'yellow',
          text: getRandomBotReply(),
          timestamp: 'Just now',
          isUser: false,
          badge: 'Online Friend',
        };
        setMessages((prev) => [...prev, reply]);
      }, 1500);
    } else if (selectedFriend) {
      const friendId = selectedFriend.id;
      setFriendChats((prev) => ({
        ...prev,
        [friendId]: [...(prev[friendId] || []), userMsg],
      }));
      setInputText('');

      // Friend reply
      setTimeout(() => {
        const reply: ChatMessage = {
          id: `f-reply-${Date.now()}`,
          sender: selectedFriend.name,
          avatar: selectedFriend.avatar,
          text: getRandomBotReply(),
          timestamp: 'Just now',
          isUser: false,
        };
        setFriendChats((prev) => ({
          ...prev,
          [friendId]: [...(prev[friendId] || []), reply],
        }));
      }, 1200);
    }
  };

  const handleSendEmoji = (emoji: string) => {
    sound.playClick();
    const userMsg: ChatMessage = {
      id: `emoji-${Date.now()}`,
      sender: 'You',
      avatar: '👑',
      color: 'red',
      text: emoji,
      timestamp: 'Just now',
      isUser: true,
      isEmojiOnly: true,
    };

    if (activeTab === 'world') {
      setMessages((prev) => [...prev, userMsg]);
    } else if (selectedFriend) {
      const friendId = selectedFriend.id;
      setFriendChats((prev) => ({
        ...prev,
        [friendId]: [...(prev[friendId] || []), userMsg],
      }));
    }
  };

  const handleSendTaunt = (taunt: string) => {
    sound.playClick();
    const userMsg: ChatMessage = {
      id: `taunt-${Date.now()}`,
      sender: 'You',
      avatar: '👑',
      color: 'red',
      text: taunt,
      timestamp: 'Just now',
      isUser: true,
    };

    if (activeTab === 'world') {
      setMessages((prev) => [...prev, userMsg]);
    } else if (selectedFriend) {
      const friendId = selectedFriend.id;
      setFriendChats((prev) => ({
        ...prev,
        [friendId]: [...(prev[friendId] || []), userMsg],
      }));
    }
  };

  if (!isOpen) return null;

  return (
    <div
      id="world-chat-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md select-none"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-xl h-[85vh] max-h-[640px] rounded-3xl bg-slate-900 border-2 border-slate-700 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-slate-850 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-600 flex items-center justify-center text-slate-950 shadow-md">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-100 font-['Fredoka',sans-serif]">
                {activeTab === 'world' ? 'World Chat & Community' : selectedFriend ? selectedFriend.name : 'Online Friends'}
              </h2>
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>1,420 Players Online Now</span>
              </div>
            </div>
          </div>

          <button
            id="close-world-chat-btn"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center bg-slate-950 p-1.5 border-b border-slate-800">
          <button
            id="world-chat-tab-btn"
            onClick={() => {
              sound.playClick();
              setActiveTab('world');
              setSelectedFriend(null);
            }}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer ${
              activeTab === 'world'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Global World Feed
          </button>

          <button
            id="friends-chat-tab-btn"
            onClick={() => {
              sound.playClick();
              setActiveTab('friends');
            }}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer ${
              activeTab === 'friends'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            Online Friends (4)
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-900/60">
          {activeTab === 'world' ? (
            /* World Chat Messages */
            <div className="space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${
                    msg.isUser ? 'flex-row-reverse' : ''
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sm shrink-0 shadow">
                    {msg.avatar}
                  </div>

                  <div
                    className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm ${
                      msg.isUser
                        ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-medium rounded-tr-none shadow-md'
                        : 'bg-slate-800/90 text-slate-200 rounded-tl-none border border-slate-750 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-black text-[11px] ${
                            msg.isUser ? 'text-slate-950' : 'text-amber-400'
                          }`}
                        >
                          {msg.sender}
                        </span>
                        {msg.badge && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-950/40 text-amber-200">
                            {msg.badge}
                          </span>
                        )}
                      </div>
                      <span className="text-[9px] opacity-70">
                        {msg.timestamp}
                      </span>
                    </div>

                    <p
                      className={`${
                        msg.isEmojiOnly ? 'text-2xl sm:text-3xl my-1' : ''
                      }`}
                    >
                      {msg.text}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          ) : selectedFriend ? (
            /* Direct Friend Chat Conversation */
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-xl">
                    {selectedFriend.avatar}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">
                      {selectedFriend.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <span>Level {selectedFriend.level}</span>
                      <span>&bull;</span>
                      <span className="text-emerald-400 font-semibold">
                        Win Rate: {selectedFriend.winRate}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      sound.playClick();
                      if (onInviteFriend) onInviteFriend(selectedFriend);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1 shadow cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-950" />
                    Invite
                  </button>
                  <button
                    onClick={() => setSelectedFriend(null)}
                    className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    Back
                  </button>
                </div>
              </div>

              {(friendChats[selectedFriend.id] || []).map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${
                    msg.isUser ? 'flex-row-reverse' : ''
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sm shrink-0">
                    {msg.avatar}
                  </div>
                  <div
                    className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm ${
                      msg.isUser
                        ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-medium rounded-tr-none'
                        : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'
                    }`}
                  >
                    <p>{msg.text}</p>
                    <span className="text-[9px] opacity-70 block text-right mt-0.5">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          ) : (
            /* Friends List */
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-400 px-1">
                Active Game Friends
              </div>
              {MOCK_FRIENDS.map((friend) => (
                <div
                  key={friend.id}
                  className="p-3 rounded-2xl bg-slate-850 hover:bg-slate-800 border border-slate-750 transition flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-11 h-11 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-2xl">
                        {friend.avatar}
                      </div>
                      <span
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-900 ${
                          friend.status === 'online'
                            ? 'bg-emerald-400'
                            : friend.status === 'in-game'
                            ? 'bg-amber-400'
                            : 'bg-slate-500'
                        }`}
                      />
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-sm text-slate-100">
                          {friend.name}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-700 text-slate-300 font-semibold">
                          Lv.{friend.level}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="capitalize">{friend.status}</span>
                        <span>&bull;</span>
                        <span className="text-amber-400 font-medium">
                          {friend.winRate} Win
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        sound.playClick();
                        setSelectedFriend(friend);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      Chat
                    </button>
                    <button
                      onClick={() => {
                        sound.playClick();
                        if (onInviteFriend) onInviteFriend(friend);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer shadow"
                    >
                      <Play className="w-3 h-3 fill-slate-950" />
                      Play
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Taunts / Stickers */}
        <div className="px-4 py-2 bg-slate-950/80 border-t border-slate-800 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => handleSendEmoji(emoji)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-lg hover:scale-110 active:scale-95 transition cursor-pointer shrink-0"
            >
              {emoji}
            </button>
          ))}
          <div className="w-[1px] h-6 bg-slate-700 mx-1 shrink-0" />
          {QUICK_TAUNTS.slice(0, 3).map((taunt) => (
            <button
              key={taunt}
              onClick={() => handleSendTaunt(taunt)}
              className="px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-amber-300 text-xs font-semibold shrink-0 cursor-pointer border border-slate-700"
            >
              {taunt}
            </button>
          ))}
        </div>

        {/* Bottom Input Field */}
        <div className="p-3 sm:p-4 bg-slate-950 border-t border-slate-800">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              id="world-chat-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                activeTab === 'world'
                  ? 'Send a message to world chat...'
                  : selectedFriend
                  ? `Message ${selectedFriend.name}...`
                  : 'Select a friend or switch to world tab'
              }
              disabled={activeTab === 'friends' && !selectedFriend}
              className="flex-1 bg-slate-900 text-slate-100 text-sm px-4 py-3 rounded-2xl border border-slate-700 focus:outline-none focus:border-amber-400 transition placeholder:text-slate-500 disabled:opacity-50"
            />
            <button
              id="world-chat-send-btn"
              type="submit"
              disabled={!inputText.trim()}
              className="p-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-lg disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer active:scale-95 shrink-0"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

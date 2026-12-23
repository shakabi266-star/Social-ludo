import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Globe, Plus, LogIn, Copy, Check, Play, Users } from 'lucide-react';
import {
  GameRules,
  Language,
  OnlineRoom,
  Player,
  PlayerColor,
  PlayerProfile,
  Token,
} from '../types';
import { useT } from '../i18n/translations';
import {
  auth,
  db,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  limit,
  getDocs,
  onSnapshot,
  serverTimestamp,
  OperationType,
  handleFirestoreError,
} from '../firebase';
import { sound } from '../utils/audio';

interface OnlineMultiplayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  profile: PlayerProfile;
  rules: GameRules;
  isSignedIn: boolean;
  onSignIn: () => void;
  onEnterRoomGame: (room: OnlineRoom) => void;
}

const COLORS_ORDER: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

function makeTokens(color: PlayerColor): Token[] {
  return [0, 1, 2, 3].map((i) => ({
    id: `${color}-${i}`,
    color,
    index: i,
    step: -1,
    isFinished: false,
  }));
}

function randomRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export const OnlineMultiplayerModal: React.FC<OnlineMultiplayerModalProps> = ({
  isOpen,
  onClose,
  language,
  profile,
  rules,
  isSignedIn,
  onSignIn,
  onEnterRoomGame,
}) => {
  const t = useT(language);
  const [joinCode, setJoinCode] = useState('');
  const [maxPlayers, setMaxPlayers] = useState(2);
  const [isPublic, setIsPublic] = useState(true);
  const [publicRooms, setPublicRooms] = useState<OnlineRoom[]>([]);
  const [activeRoom, setActiveRoom] = useState<OnlineRoom | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Load open public rooms when modal opens
  useEffect(() => {
    if (!isOpen || !isSignedIn || activeRoom) return;
    const q = query(
      collection(db, 'rooms'),
      where('isPublic', '==', true),
      limit(15)
    );
    getDocs(q)
      .then((snap) => {
        const list = snap.docs
          .map((d) => d.data() as OnlineRoom)
          .filter((r) => r.status === 'waiting' && r.playerIds.length < r.maxPlayers);
        setPublicRooms(list);
      })
      .catch(() => {
        setPublicRooms([]);
      });
  }, [isOpen, isSignedIn, activeRoom]);

  // Real-time lobby listener for activeRoom
  useEffect(() => {
    if (!activeRoom?.roomCode) return;
    const roomRef = doc(db, 'rooms', activeRoom.roomCode);
    const unsub = onSnapshot(
      roomRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data() as OnlineRoom;
        setActiveRoom(data);
        if (data.status === 'playing') {
          onEnterRoomGame(data);
        }
      },
      (err) => {
        console.error('Room listener error:', err);
        setErrorMsg(
          language === 'hi'
            ? 'रूम सिंक में समस्या आई। कृपया दोबारा कोशिश करें।'
            : 'Lost connection to room. Please try again.'
        );
      }
    );
    return () => unsub();
  }, [activeRoom?.roomCode]);

  const handleCreateRoom = async () => {
    const user = auth.currentUser;
    if (!user) return;
    setBusy(true);
    setErrorMsg(null);
    sound.playClick();
    const code = randomRoomCode();
    const hostPlayer: Player = {
      id: `p-${COLORS_ORDER[0]}`,
      uid: user.uid,
      name: profile.username.slice(0, 24),
      color: COLORS_ORDER[0],
      isBot: false,
      avatar: profile.avatar,
      tokens: makeTokens(COLORS_ORDER[0]),
      hasFinished: false,
      consecutiveSixes: 0,
      isReady: true,
    };

    const payload = {
      roomCode: code,
      hostId: user.uid,
      status: 'waiting' as const,
      isPublic,
      maxPlayers,
      playerIds: [user.uid],
      players: [hostPlayer],
      activePlayerIndex: 0,
      currentDiceValue: null,
      diceRollSeq: 0,
      gameStatus: 'waiting_roll',
      winnerOrder: [],
      lastActionMessage: `${hostPlayer.name} created room ${code}`,
      rules,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'rooms', code), payload);
      setActiveRoom({ ...payload } as unknown as OnlineRoom);
    } catch (error) {
      setErrorMsg(language === 'hi' ? 'रूम बनाने में त्रुटि।' : 'Could not create room.');
      console.error(error);
    } finally {
      setBusy(false);
    }
  };

  const handleJoinRoom = async (codeRaw: string) => {
    const user = auth.currentUser;
    if (!user) return;
    const code = codeRaw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length < 4) {
      setErrorMsg(t.enterRoomCode);
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    sound.playClick();

    try {
      const ref = doc(db, 'rooms', code);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        setErrorMsg(language === 'hi' ? 'रूम नहीं मिला।' : 'Room not found.');
        return;
      }
      const room = snap.data() as OnlineRoom;
      if (room.playerIds.includes(user.uid)) {
        setActiveRoom(room);
        if (room.status === 'playing') onEnterRoomGame(room);
        return;
      }
      if (room.status !== 'waiting' || room.playerIds.length >= room.maxPlayers) {
        setErrorMsg(language === 'hi' ? 'रूम भर चुका है।' : 'Room is full or already started.');
        return;
      }
      const nextColor = COLORS_ORDER[room.playerIds.length % COLORS_ORDER.length];
      const newPlayer: Player = {
        id: `p-${nextColor}`,
        uid: user.uid,
        name: profile.username.slice(0, 24),
        color: nextColor,
        isBot: false,
        avatar: profile.avatar,
        tokens: makeTokens(nextColor),
        hasFinished: false,
        consecutiveSixes: 0,
        isReady: true,
      };
      const nextIds = [...room.playerIds, user.uid];
      const nextPlayers = [...room.players, newPlayer];
      await updateDoc(ref, {
        playerIds: nextIds,
        players: nextPlayers,
        lastActionMessage: `${newPlayer.name} joined`,
        updatedAt: serverTimestamp(),
      });
      setActiveRoom({
        ...room,
        playerIds: nextIds,
        players: nextPlayers,
      });
    } catch (error) {
      setErrorMsg(language === 'hi' ? 'रूम जॉइन नहीं हो सका।' : 'Could not join room.');
      console.error(error);
    } finally {
      setBusy(false);
    }
  };

  const handleStartRoomMatch = async () => {
    const user = auth.currentUser;
    if (!user || !activeRoom || activeRoom.hostId !== user.uid) return;
    if (activeRoom.players.length < 2) {
      setErrorMsg(
        language === 'hi'
          ? 'कम से कम 2 खिलाड़ी चाहिए।'
          : 'At least 2 players are required to start.'
      );
      return;
    }
    sound.playClick();
    try {
      await updateDoc(doc(db, 'rooms', activeRoom.roomCode), {
        status: 'playing',
        gameStatus: 'waiting_roll',
        lastActionMessage: `${activeRoom.players[0].name}'s turn!`,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleCopyInvite = () => {
    if (!activeRoom) return;
    sound.playClick();
    const link = `${window.location.origin}?room=${activeRoom.roomCode}`;
    navigator.clipboard?.writeText(link).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl royal-glass shadow-2xl overflow-hidden my-auto"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2.5">
                <Globe className="w-5 h-5 text-violet-300" />
                <h2 className="font-royal text-lg font-bold royal-gold-text">
                  {t.onlineMultiplayer}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                className="w-9 h-9 rounded-xl royal-card flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {!isSignedIn ? (
                <div className="text-center py-6 space-y-4">
                  <p className="text-sm text-[var(--text-secondary)]">
                    {t.signInRequiredOnline}
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="px-6 py-3 rounded-xl royal-gold-btn font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{t.signInGoogle}</span>
                  </button>
                </div>
              ) : activeRoom ? (
                <div className="space-y-4">
                  <div className="royal-card rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <div className="text-xs text-[var(--text-muted)]">{t.roomCode}</div>
                      <div className="font-num text-2xl font-extrabold tracking-widest text-amber-300">
                        {activeRoom.roomCode}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyInvite}
                      className="px-3.5 py-2 rounded-xl royal-card hover:border-amber-400/60 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? t.copied : t.copyLink}</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      <span>
                        {activeRoom.players.length}/{activeRoom.maxPlayers} · {t.waitingPlayers}
                      </span>
                    </div>
                    {activeRoom.players.map((p) => (
                      <div
                        key={p.id}
                        className="royal-card rounded-xl px-3.5 py-2.5 flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-lg">{p.avatar}</span>
                          <span className="font-semibold">{p.name}</span>
                        </div>
                        <span className="text-xs font-bold text-emerald-400">{t.ready}</span>
                      </div>
                    ))}
                  </div>

                  {errorMsg && <div className="text-xs text-rose-400">{errorMsg}</div>}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveRoom(null)}
                      className="px-4 py-3 rounded-xl royal-card text-xs font-semibold cursor-pointer"
                    >
                      {t.leaveRoom}
                    </button>
                    {auth.currentUser?.uid === activeRoom.hostId && (
                      <button
                        type="button"
                        onClick={handleStartRoomMatch}
                        className="flex-1 py-3 rounded-xl royal-gold-btn font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-[#1c1204]" />
                        <span>{t.startMatch}</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {errorMsg && (
                    <div className="px-3.5 py-2 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-300">
                      {errorMsg}
                    </div>
                  )}

                  {/* Create Room */}
                  <div className="royal-card rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between text-sm font-bold">
                      <span>{t.createRoom}</span>
                      <div className="flex gap-1">
                        {[2, 3, 4].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setMaxPlayers(n)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-num font-bold cursor-pointer ${
                              maxPlayers === n ? 'royal-gold-btn' : 'bg-black/25'
                            }`}
                          >
                            {n}P
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsPublic(true)}
                        className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer border ${
                          isPublic ? 'border-amber-400 text-amber-300 bg-amber-400/10' : 'border-white/10'
                        }`}
                      >
                        {t.publicRooms}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsPublic(false)}
                        className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer border ${
                          !isPublic ? 'border-amber-400 text-amber-300 bg-amber-400/10' : 'border-white/10'
                        }`}
                      >
                        {t.privateRoom}
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleCreateRoom}
                      className="w-full py-2.5 rounded-xl royal-gold-btn font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t.createRoom}</span>
                    </button>
                  </div>

                  {/* Join by Code */}
                  <div className="royal-card rounded-xl p-4 space-y-2.5">
                    <div className="text-sm font-bold">{t.joinRoom}</div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={joinCode}
                        maxLength={8}
                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                        placeholder={t.enterRoomCode}
                        className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-white/15 font-num text-sm tracking-wider uppercase focus:outline-none focus:border-amber-400"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleJoinRoom(joinCode)}
                        className="px-4 py-2 rounded-xl royal-gold-btn font-bold text-xs cursor-pointer whitespace-nowrap"
                      >
                        {t.joinRoom}
                      </button>
                    </div>
                  </div>

                  {/* Public Rooms List */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[var(--text-muted)]">
                      {t.publicRooms}
                    </div>
                    {publicRooms.length === 0 ? (
                      <div className="text-xs text-[var(--text-muted)] royal-card rounded-xl p-4 text-center">
                        {t.noPublicRooms}
                      </div>
                    ) : (
                      publicRooms.map((r) => (
                        <div
                          key={r.roomCode}
                          className="royal-card rounded-xl px-3.5 py-2.5 flex items-center justify-between"
                        >
                          <div>
                            <div className="font-num text-sm font-bold text-amber-300">
                              {r.roomCode}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              {r.players.length}/{r.maxPlayers}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleJoinRoom(r.roomCode)}
                            className="px-3 py-1.5 rounded-lg royal-gold-btn text-xs font-bold cursor-pointer"
                          >
                            {t.joinRoom}
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

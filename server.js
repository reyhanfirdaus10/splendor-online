const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { Server } = require('socket.io');

const APP_VERSION = 'v1.4.0';
const PORT = process.env.PORT || 3000;
const MAX_ACTIVE_ROOMS = 25;
const LOG_FILE = path.join(__dirname, 'game-activity.log');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(express.static(path.join(__dirname, 'public')));

// ================= SISTEM LOGGING & MONITORING =================
const recentLogs = [];

function writeLog(category, message) {
  const now = new Date().toLocaleString('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour12: false
  });
  const line = `[${now} WIB] [${category}] ${message}`;
  console.log(line);

  recentLogs.unshift(line);
  if (recentLogs.length > 80) recentLogs.pop();

  fs.appendFile(LOG_FILE, line + '\n', () => {});
}

function sanitizeText(str, maxLen = 16) {
  return String(str || '')
    .replace(/[<>&"'`]/g, '')
    .trim()
    .slice(0, maxLen) || 'Merchant';
}

// ================= DATA KARTU & BANGSAWAN (SPREYDOR) =================
const GEM_COLORS = ['white', 'blue', 'green', 'red', 'black'];

const DECK_DATA = {
  1: [
    { id: 'c1_1', tier: 1, bonus: 'black', points: 0, cost: { white: 1, blue: 1, green: 1, red: 1 } },
    { id: 'c1_2', tier: 1, bonus: 'black', points: 0, cost: { white: 1, blue: 2, green: 1, red: 1 } },
    { id: 'c1_3', tier: 1, bonus: 'black', points: 0, cost: { white: 2, blue: 2, red: 1 } },
    { id: 'c1_4', tier: 1, bonus: 'black', points: 0, cost: { green: 2, red: 1 } },
    { id: 'c1_5', tier: 1, bonus: 'black', points: 0, cost: { green: 3 } },
    { id: 'c1_6', tier: 1, bonus: 'black', points: 1, cost: { blue: 4 } },
    { id: 'c1_7', tier: 1, bonus: 'blue', points: 0, cost: { white: 1, green: 1, red: 1, black: 1 } },
    { id: 'c1_8', tier: 1, bonus: 'blue', points: 0, cost: { white: 1, green: 1, red: 2, black: 1 } },
    { id: 'c1_9', tier: 1, bonus: 'blue', points: 0, cost: { white: 1, green: 2, red: 2 } },
    { id: 'c1_10', tier: 1, bonus: 'blue', points: 0, cost: { green: 2, black: 2 } },
    { id: 'c1_11', tier: 1, bonus: 'blue', points: 0, cost: { black: 3 } },
    { id: 'c1_12', tier: 1, bonus: 'blue', points: 1, cost: { red: 4 } },
    { id: 'c1_13', tier: 1, bonus: 'white', points: 0, cost: { blue: 1, green: 1, red: 1, black: 1 } },
    { id: 'c1_14', tier: 1, bonus: 'white', points: 0, cost: { blue: 1, green: 2, red: 1, black: 1 } },
    { id: 'c1_15', tier: 1, bonus: 'white', points: 0, cost: { blue: 2, green: 2, black: 1 } },
    { id: 'c1_16', tier: 1, bonus: 'white', points: 0, cost: { red: 2, black: 1 } },
    { id: 'c1_17', tier: 1, bonus: 'white', points: 0, cost: { blue: 3 } },
    { id: 'c1_18', tier: 1, bonus: 'white', points: 1, cost: { green: 4 } },
    { id: 'c1_19', tier: 1, bonus: 'green', points: 0, cost: { white: 1, blue: 1, red: 1, black: 1 } },
    { id: 'c1_20', tier: 1, bonus: 'green', points: 0, cost: { white: 1, blue: 1, red: 1, black: 2 } },
    { id: 'c1_21', tier: 1, bonus: 'green', points: 0, cost: { blue: 1, red: 2, black: 2 } },
    { id: 'c1_22', tier: 1, bonus: 'green', points: 0, cost: { white: 2, blue: 1 } },
    { id: 'c1_23', tier: 1, bonus: 'green', points: 0, cost: { red: 3 } },
    { id: 'c1_24', tier: 1, bonus: 'green', points: 1, cost: { black: 4 } },
    { id: 'c1_25', tier: 1, bonus: 'red', points: 0, cost: { white: 1, blue: 1, green: 1, black: 1 } },
    { id: 'c1_26', tier: 1, bonus: 'red', points: 0, cost: { white: 2, blue: 1, green: 1, black: 1 } },
    { id: 'c1_27', tier: 1, bonus: 'red', points: 0, cost: { white: 2, green: 1, black: 2 } },
    { id: 'c1_28', tier: 1, bonus: 'red', points: 0, cost: { blue: 2, green: 1 } },
    { id: 'c1_29', tier: 1, bonus: 'red', points: 0, cost: { white: 3 } },
    { id: 'c1_30', tier: 1, bonus: 'red', points: 1, cost: { white: 4 } }
  ],
  2: [
    { id: 'c2_1', tier: 2, bonus: 'black', points: 1, cost: { white: 3, blue: 2, green: 2 } },
    { id: 'c2_2', tier: 2, bonus: 'black', points: 2, cost: { blue: 1, green: 4, red: 2 } },
    { id: 'c2_3', tier: 2, bonus: 'black', points: 2, cost: { green: 5, red: 3 } },
    { id: 'c2_4', tier: 2, bonus: 'black', points: 2, cost: { white: 5 } },
    { id: 'c2_5', tier: 2, bonus: 'black', points: 3, cost: { black: 6 } },
    { id: 'c2_6', tier: 2, bonus: 'blue', points: 1, cost: { blue: 2, green: 2, red: 3 } },
    { id: 'c2_7', tier: 2, bonus: 'blue', points: 2, cost: { white: 2, red: 1, black: 4 } },
    { id: 'c2_8', tier: 2, bonus: 'blue', points: 2, cost: { white: 5, blue: 3 } },
    { id: 'c2_9', tier: 2, bonus: 'blue', points: 2, cost: { blue: 5 } },
    { id: 'c2_10', tier: 2, bonus: 'blue', points: 3, cost: { blue: 6 } },
    { id: 'c2_11', tier: 2, bonus: 'white', points: 1, cost: { green: 3, red: 2, black: 2 } },
    { id: 'c2_12', tier: 2, bonus: 'white', points: 2, cost: { green: 1, red: 4, black: 2 } },
    { id: 'c2_13', tier: 2, bonus: 'white', points: 2, cost: { red: 5, black: 3 } },
    { id: 'c2_14', tier: 2, bonus: 'white', points: 2, cost: { red: 5 } },
    { id: 'c2_15', tier: 2, bonus: 'white', points: 3, cost: { white: 6 } },
    { id: 'c2_16', tier: 2, bonus: 'green', points: 1, cost: { white: 2, blue: 3, black: 2 } },
    { id: 'c2_17', tier: 2, bonus: 'green', points: 2, cost: { white: 4, blue: 2, black: 1 } },
    { id: 'c2_18', tier: 2, bonus: 'green', points: 2, cost: { blue: 5, green: 3 } },
    { id: 'c2_19', tier: 2, bonus: 'green', points: 2, cost: { green: 5 } },
    { id: 'c2_20', tier: 2, bonus: 'green', points: 3, cost: { green: 6 } },
    { id: 'c2_21', tier: 2, bonus: 'red', points: 1, cost: { white: 2, red: 2, black: 3 } },
    { id: 'c2_22', tier: 2, bonus: 'red', points: 2, cost: { white: 1, blue: 4, green: 2 } },
    { id: 'c2_23', tier: 2, bonus: 'red', points: 2, cost: { white: 3, black: 5 } },
    { id: 'c2_24', tier: 2, bonus: 'red', points: 2, cost: { black: 5 } },
    { id: 'c2_25', tier: 2, bonus: 'red', points: 3, cost: { red: 6 } }
  ],
  3: [
    { id: 'c3_1', tier: 3, bonus: 'black', points: 3, cost: { white: 3, blue: 3, green: 5, red: 3 } },
    { id: 'c3_2', tier: 3, bonus: 'black', points: 4, cost: { red: 7 } },
    { id: 'c3_3', tier: 3, bonus: 'black', points: 4, cost: { green: 3, red: 6, black: 3 } },
    { id: 'c3_4', tier: 3, bonus: 'black', points: 5, cost: { red: 7, black: 3 } },
    { id: 'c3_5', tier: 3, bonus: 'blue', points: 3, cost: { white: 3, green: 3, red: 3, black: 5 } },
    { id: 'c3_6', tier: 3, bonus: 'blue', points: 4, cost: { white: 7 } },
    { id: 'c3_7', tier: 3, bonus: 'blue', points: 4, cost: { white: 6, blue: 3, black: 3 } },
    { id: 'c3_8', tier: 3, bonus: 'blue', points: 5, cost: { white: 7, blue: 3 } },
    { id: 'c3_9', tier: 3, bonus: 'white', points: 3, cost: { blue: 3, green: 3, red: 5, black: 3 } },
    { id: 'c3_10', tier: 3, bonus: 'white', points: 4, cost: { black: 7 } },
    { id: 'c3_11', tier: 3, bonus: 'white', points: 4, cost: { white: 3, red: 3, black: 6 } },
    { id: 'c3_12', tier: 3, bonus: 'white', points: 5, cost: { white: 3, black: 7 } },
    { id: 'c3_13', tier: 3, bonus: 'green', points: 3, cost: { white: 5, blue: 3, red: 3, black: 3 } },
    { id: 'c3_14', tier: 3, bonus: 'green', points: 4, cost: { blue: 7 } },
    { id: 'c3_15', tier: 3, bonus: 'green', points: 4, cost: { white: 3, blue: 6, green: 3 } },
    { id: 'c3_16', tier: 3, bonus: 'green', points: 5, cost: { blue: 7, green: 3 } },
    { id: 'c3_17', tier: 3, bonus: 'red', points: 3, cost: { white: 3, blue: 5, green: 3, black: 3 } },
    { id: 'c3_18', tier: 3, bonus: 'red', points: 4, cost: { green: 7 } },
    { id: 'c3_19', tier: 3, bonus: 'red', points: 4, cost: { blue: 3, green: 6, red: 3 } },
    { id: 'c3_20', tier: 3, bonus: 'red', points: 5, cost: { green: 7, red: 3 } }
  ]
};

const NOBLES_DATA = [
  { id: 'n1', name: 'Duchess Isabella', points: 3, req: { red: 4, green: 4 } },
  { id: 'n2', name: 'Archduke Carlos', points: 3, req: { white: 3, blue: 3, black: 3 } },
  { id: 'n3', name: 'Grand Vizier Soliman', points: 3, req: { blue: 4, green: 4 } },
  { id: 'n4', name: 'Lady Caterina', points: 3, req: { blue: 3, red: 3, black: 3 } },
  { id: 'n5', name: 'Lord Henry of Tudor', points: 3, req: { red: 4, black: 4 } },
  { id: 'n6', name: 'Countess Maria', points: 3, req: { white: 3, blue: 3, green: 3 } },
  { id: 'n7', name: 'Chancellor Niccolo', points: 3, req: { white: 4, blue: 4 } },
  { id: 'n8', name: 'Duke Francois', points: 3, req: { white: 3, red: 3, black: 3 } },
  { id: 'n9', name: 'Marchioness Anne', points: 3, req: { white: 3, green: 3, red: 3 } },
  { id: 'n10', name: 'Baroness Elisabeth', points: 3, req: { white: 4, black: 4 } }
];

const BOT_PROFILES = [
  { name: 'Bot Medici', avatar: '🤖' },
  { name: 'Bot Venetia', avatar: '🦾' },
  { name: 'Bot Florence', avatar: '🎭' }
];

function shuffle(arr) {
  const copy = JSON.parse(JSON.stringify(arr));
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const rooms = {};
const turnTimers = {};
const botTimers = {};

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = 'SPR-' + Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  } while (rooms[code]);
  return code;
}

function getPublicRoomList() {
  return Object.values(rooms)
    .filter(r => !r.isPrivate && r.status === 'lobby' && r.players.length < r.maxPlayers)
    .map(r => {
      const host = r.players.find(p => p.isHost) || r.players[0];
      return {
        code: r.code,
        hostName: host ? host.name : 'Host',
        hostAvatar: host ? host.avatar : '👑',
        playerCount: r.players.length,
        maxPlayers: r.maxPlayers,
        turnDurationSec: r.turnDurationSec
      };
    });
}

function broadcastRoomList() {
  io.emit('rooms:list', getPublicRoomList());
}

function sanitizeRoomForPlayer(room, viewerSessionId) {
  return {
    code: room.code,
    status: room.status,
    maxPlayers: room.maxPlayers,
    isPrivate: room.isPrivate,
    turnDurationSec: room.turnDurationSec,
    hostSessionId: room.hostSessionId,
    players: room.players.map(p => ({
      sessionId: p.sessionId,
      name: p.name,
      avatar: p.avatar,
      isHost: p.isHost,
      isBot: Boolean(p.isBot),
      ready: p.ready,
      connected: p.connected,
      surrendered: p.surrendered,
      points: p.points,
      tokens: p.tokens,
      cards: p.cards,
      nobles: p.nobles,
      reservedCount: p.reserved.length,
      reserved: p.sessionId === viewerSessionId ? p.reserved : [],
      stats: p.stats
    })),
    game: room.game
      ? {
          turnIndex: room.game.turnIndex,
          phase: room.game.phase,
          turnDeadline: room.game.turnDeadline,
          bank: room.game.bank,
          board: room.game.board,
          deckCounts: {
            1: room.game.decks[1].length,
            2: room.game.decks[2].length,
            3: room.game.decks[3].length
          },
          nobles: room.game.nobles,
          pendingNobles: room.game.pendingNobles || [],
          finalRoundTriggered: room.game.finalRoundTriggered,
          endReason: room.game.endReason || '',
          log: room.game.log.slice(0, 15)
        }
      : null
  };
}

function emitRoomUpdate(room) {
  room.lastActivityAt = Date.now();
  room.players.forEach(p => {
    if (p.socketId) {
      io.to(p.socketId).emit('room:update', sanitizeRoomForPlayer(room, p.sessionId));
    }
  });
  broadcastRoomList();
}

function clearRoomTimer(code) {
  if (turnTimers[code]) {
    clearTimeout(turnTimers[code]);
    delete turnTimers[code];
  }
  if (botTimers[code]) {
    clearTimeout(botTimers[code]);
    delete botTimers[code];
  }
}

// ================= BOT AI ENGINE =================
function canAffordCard(player, card) {
  const bonuses = getPlayerBonuses(player);
  let goldNeeded = 0;
  for (const c of GEM_COLORS) {
    const netCost = Math.max(0, (card.cost[c] || 0) - (bonuses[c] || 0));
    if ((player.tokens[c] || 0) < netCost) {
      goldNeeded += netCost - (player.tokens[c] || 0);
    }
  }
  return (player.tokens.gold || 0) >= goldNeeded;
}

function executeBotTurn(room) {
  if (!room || !room.game || room.game.phase === 'GAME_OVER') return;
  const bot = room.players[room.game.turnIndex];
  if (!bot || !bot.isBot || bot.surrendered) return;

  // 1. Cek kartu yang bisa dibeli (prioritaskan poin tertinggi, lalu tier tertinggi)
  const candidates = [
    ...bot.reserved.map(c => ({ source: 'reserved', card: c })),
    ...room.game.board[3].map(c => ({ source: 'board', card: c })),
    ...room.game.board[2].map(c => ({ source: 'board', card: c })),
    ...room.game.board[1].map(c => ({ source: 'board', card: c }))
  ].filter(item => canAffordCard(bot, item.card));

  if (candidates.length > 0) {
    candidates.sort((a, b) => b.card.points - a.card.points || b.card.tier - a.card.tier);
    const chosen = candidates[0];
    const bonuses = getPlayerBonuses(bot);
    let goldNeeded = 0;

    for (const c of GEM_COLORS) {
      const netCost = Math.max(0, (chosen.card.cost[c] || 0) - (bonuses[c] || 0));
      const useColor = Math.min(bot.tokens[c] || 0, netCost);
      bot.tokens[c] -= useColor;
      room.game.bank[c] += useColor;
      goldNeeded += (netCost - useColor);
    }
    bot.tokens.gold -= goldNeeded;
    room.game.bank.gold += goldNeeded;

    if (chosen.source === 'board') {
      const tier = chosen.card.tier;
      const idx = room.game.board[tier].findIndex(c => c.id === chosen.card.id);
      const nextCard = room.game.decks[tier].shift();
      if (nextCard) room.game.board[tier].splice(idx, 1, nextCard);
      else room.game.board[tier].splice(idx, 1);
    } else {
      bot.reserved = bot.reserved.filter(c => c.id !== chosen.card.id);
    }

    bot.cards.push(chosen.card);
    bot.points += chosen.card.points;
    room.game.log.unshift(`🤖 ${bot.name} membeli kartu Tier ${chosen.card.tier} (+${chosen.card.points} poin).`);
    finalizeTurnAfterDiscard(room, bot, true);
    emitRoomUpdate(room);
    return;
  }

  // 2. Ambil 3 koin warna berbeda yang paling dibutuhkan untuk kartu terjangkau
  const availableColors = GEM_COLORS.filter(c => (room.game.bank[c] || 0) > 0);
  const totalTokens = Object.values(bot.tokens).reduce((a, b) => a + b, 0);

  if (availableColors.length > 0 && totalTokens < 10) {
    const bonuses = getPlayerBonuses(bot);
    const needScore = { white: 0, blue: 0, green: 0, red: 0, black: 0 };
    [...room.game.board[1], ...room.game.board[2]].forEach(card => {
      for (const c of GEM_COLORS) {
        const diff = (card.cost[c] || 0) - (bonuses[c] || 0) - (bot.tokens[c] || 0);
        if (diff > 0) needScore[c] += diff;
      }
    });

    availableColors.sort((a, b) => needScore[b] - needScore[a]);
    const maxPick = Math.min(3, availableColors.length, 10 - totalTokens);
    const picked = availableColors.slice(0, maxPick);

    if (picked.length > 0) {
      picked.forEach(c => {
        room.game.bank[c] -= 1;
        bot.tokens[c] += 1;
      });
      bot.stats.tokensTakenTotal += picked.length;
      room.game.log.unshift(`🤖 ${bot.name} mengambil ${picked.map(c => `1 ${c}`).join(', ')}.`);
      finalizeTurnAfterDiscard(room, bot, true);
      emitRoomUpdate(room);
      return;
    }
  }

  // 3. Jika koin penuh/habis, booking kartu Tier 2/3 atau lewati giliran
  if (bot.reserved.length < 3 && totalTokens < 10) {
    const targetTier = room.game.board[2].length > 0 ? 2 : (room.game.board[1].length > 0 ? 1 : null);
    if (targetTier) {
      const card = room.game.board[targetTier][0];
      const nextCard = room.game.decks[targetTier].shift();
      if (nextCard) room.game.board[targetTier].splice(0, 1, nextCard);
      else room.game.board[targetTier].splice(0, 1);

      bot.reserved.push(card);
      bot.stats.reservedTimes += 1;
      if (room.game.bank.gold > 0) {
        room.game.bank.gold -= 1;
        bot.tokens.gold += 1;
      }
      room.game.log.unshift(`🤖 ${bot.name} mem-booking kartu Tier ${targetTier}.`);
      finalizeTurnAfterDiscard(room, bot, true);
      emitRoomUpdate(room);
      return;
    }
  }

  room.game.log.unshift(`🤖 ${bot.name} mengamati pasar.`);
  advanceTurn(room);
  emitRoomUpdate(room);
}

function scheduleTurnTimer(room) {
  clearRoomTimer(room.code);
  if (!room.game || room.game.phase === 'GAME_OVER') {
    if (room.game) room.game.turnDeadline = null;
    return;
  }

  const active = room.players[room.game.turnIndex];
  if (active && active.isBot && !active.surrendered) {
    room.game.turnDeadline = null;
    botTimers[room.code] = setTimeout(() => executeBotTurn(room), 1150);
    return;
  }

  if (!room.turnDurationSec || room.turnDurationSec <= 0) {
    room.game.turnDeadline = null;
    return;
  }

  const ms = room.turnDurationSec * 1000;
  room.game.turnDeadline = Date.now() + ms;

  turnTimers[room.code] = setTimeout(() => {
    const r = rooms[room.code];
    if (!r || !r.game || r.game.phase === 'GAME_OVER') return;
    const current = r.players[r.game.turnIndex];

    if (r.game.phase === 'DISCARD') {
      const total = Object.values(current.tokens).reduce((a, b) => a + b, 0);
      let excess = Math.max(0, total - 10);
      for (const c of ['gold', ...GEM_COLORS]) {
        while (excess > 0 && current.tokens[c] > 0) {
          current.tokens[c]--;
          r.game.bank[c]++;
          excess--;
        }
      }
      r.game.log.unshift(`⏱️ Waktu habis! ${current.name} otomatis mengembalikan koin berlebih.`);
      finalizeTurnAfterDiscard(r, current);
    } else if (r.game.phase === 'NOBLE_CHOICE') {
      const chosen = r.game.pendingNobles[0];
      if (chosen) {
        r.game.nobles = r.game.nobles.filter(n => n.id !== chosen.id);
        current.nobles.push(chosen);
        current.points += chosen.points;
      }
      r.game.pendingNobles = [];
      advanceTurn(r);
    } else {
      r.game.log.unshift(`⏱️ Waktu habis! Giliran ${current.name} dilewati.`);
      advanceTurn(r);
    }
    emitRoomUpdate(r);
  }, ms + 250);
}

function initGameForRoom(room) {
  const n = room.players.length;
  const gemCount = n === 2 ? 4 : n === 3 ? 5 : 7;

  const decks = {
    1: shuffle(DECK_DATA[1]),
    2: shuffle(DECK_DATA[2]),
    3: shuffle(DECK_DATA[3])
  };

  const board = {
    1: decks[1].splice(0, 4),
    2: decks[2].splice(0, 4),
    3: decks[3].splice(0, 4)
  };

  const nobles = shuffle(NOBLES_DATA).slice(0, n + 1);

  room.players.forEach(p => {
    p.points = 0;
    p.surrendered = false;
    p.tokens = { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 };
    p.cards = [];
    p.nobles = [];
    p.reserved = [];
    p.stats = { reservedTimes: 0, tokensTakenTotal: 0 };
  });

  room.status = 'playing';
  room.game = {
    turnIndex: 0,
    phase: 'ACTION',
    turnDeadline: null,
    bank: { white: gemCount, blue: gemCount, green: gemCount, red: gemCount, black: gemCount, gold: 5 },
    decks,
    board,
    nobles,
    pendingNobles: [],
    finalRoundTriggered: false,
    endReason: '',
    log: [`🎲 Pertandingan Spreydor dimulai! Giliran ${room.players[0].name}.`]
  };

  scheduleTurnTimer(room);
}

function getPlayerBonuses(player) {
  const b = { white: 0, blue: 0, green: 0, red: 0, black: 0 };
  player.cards.forEach(c => { b[c.bonus] = (b[c.bonus] || 0) + 1; });
  return b;
}

function checkEligibleNobles(room, player) {
  const bonuses = getPlayerBonuses(player);
  return room.game.nobles.filter(n =>
    Object.entries(n.req).every(([color, amt]) => (bonuses[color] || 0) >= amt)
  );
}

function finalizeTurnAfterDiscard(room, player, autoPickNoble = false) {
  const eligible = checkEligibleNobles(room, player);
  if (eligible.length === 1 || (eligible.length > 1 && autoPickNoble)) {
    const noble = eligible[0];
    room.game.nobles = room.game.nobles.filter(n => n.id !== noble.id);
    player.nobles.push(noble);
    player.points += noble.points;
    room.game.log.unshift(`👑 ${player.name} dikunjungi ${noble.name} (+3 Poin)!`);
    advanceTurn(room);
  } else if (eligible.length > 1) {
    room.game.phase = 'NOBLE_CHOICE';
    room.game.pendingNobles = eligible;
    scheduleTurnTimer(room);
  } else {
    advanceTurn(room);
  }
}

function advanceTurn(room) {
  const g = room.game;
  const currentPlayer = room.players[g.turnIndex];

  if (currentPlayer.points >= 15 && !g.finalRoundTriggered) {
    g.finalRoundTriggered = true;
    g.log.unshift(`🚨 ${currentPlayer.name} mencapai ${currentPlayer.points} poin! Ronde terakhir dimulai!`);
  }

  const activeSurvivors = room.players.filter(p => !p.surrendered);
  if (activeSurvivors.length <= 1) {
    g.phase = 'GAME_OVER';
    g.endReason = 'Pemain lain telah menyerah dari pertandingan.';
    clearRoomTimer(room.code);
    const winner = activeSurvivors[0] || currentPlayer;
    writeLog('GAME_OVER', `Room [${room.code}] selesai (Surrender). Pemenang: ${winner.name} (${winner.points} poin)`);
    return;
  }

  let nextIdx = (g.turnIndex + 1) % room.players.length;
  let loops = 0;
  while (room.players[nextIdx].surrendered && loops < room.players.length) {
    nextIdx = (nextIdx + 1) % room.players.length;
    loops++;
  }

  if (nextIdx === 0 && g.finalRoundTriggered) {
    g.phase = 'GAME_OVER';
    g.endReason = 'Target 15 Poin tercapai dan ronde terakhir selesai.';
    clearRoomTimer(room.code);
    const sorted = [...room.players].sort((a, b) => b.points - a.points || a.cards.length - b.cards.length);
    writeLog('GAME_OVER', `Room [${room.code}] selesai! Juara: ${sorted[0].name} (${sorted[0].points} poin)`);
    return;
  }

  g.turnIndex = nextIdx;
  g.phase = 'ACTION';
  g.pendingNobles = [];
  scheduleTurnTimer(room);
}

// ================= AUTO CLEANUP ROOM KOSONG (TIAP 5 MENIT) =================
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of Object.entries(rooms)) {
    const anyHumanConnected = room.players.some(p => !p.isBot && p.connected);
    const idleMs = now - (room.lastActivityAt || now);
    if ((!anyHumanConnected && idleMs > 10 * 60 * 1000) || idleMs > 60 * 60 * 1000) {
      clearRoomTimer(code);
      delete rooms[code];
      writeLog('CLEANUP', `Room [${code}] dihapus otomatis karena tidak aktif.`);
      broadcastRoomList();
    }
  }
}, 5 * 60 * 1000);

// ================= WEB MONITORING DASHBOARD (/monitor & /status) =================
app.get('/status', (req, res) => {
  const list = Object.values(rooms).map(r => ({
    code: r.code,
    isPrivate: r.isPrivate,
    status: r.status,
    players: r.players.map(p => `${p.name} (${p.points} pts${p.isBot ? ' - BOT' : p.connected ? '' : ' - offline'})`),
    phase: r.game?.phase || 'LOBBY',
    lastAction: r.game?.log?.[0] || '-'
  }));
  res.json({
    game: 'SPREYDOR',
    version: APP_VERSION,
    onlineSockets: io.engine.clientsCount,
    activeRooms: list.length,
    uptimeMinutes: Math.floor(process.uptime() / 60),
    rooms: list
  });
});

app.get('/monitor', (req, res) => {
  const roomCards = Object.values(rooms).map(r => `
    <div style="background:#1c130e; border:1px solid #8c6a32; border-radius:10px; padding:12px; margin-bottom:10px;">
      <div style="display:flex; justify-content:space-between;">
        <strong style="color:#ffe09e;">${r.code} ${r.isPrivate ? '🔒 Private' : '🌐 Publik'}</strong>
        <span>Status: <b>${r.status.toUpperCase()}</b> (${r.players.length}/${r.maxPlayers} pemain)</span>
      </div>
      <div style="font-size:0.85rem; margin-top:6px; color:#d6c7b2;">
        Pemain: ${r.players.map(p => `${p.avatar} ${p.name} [<b>${p.points} pts</b>] ${p.isBot ? '🤖' : p.connected ? '🟢' : '🔴'}`).join(' • ')}
      </div>
      <div style="font-size:0.78rem; color:#9ca3af; margin-top:4px;">
        Aksi terakhir: ${r.game?.log?.[0] || 'Menunggu di lobi'}
      </div>
    </div>
  `).join('') || '<p style="color:#9ca3af;">Belum ada room aktif saat ini.</p>';

  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta http-equiv="refresh" content="5" />
      <title>SPREYDOR Server Monitor (${APP_VERSION})</title>
    </head>
    <body style="font-family:system-ui,sans-serif; background:#120b08; color:#f5efe6; padding:24px; max-width:860px; margin:auto;">
      <h2 style="color:#ffe09e;">📊 SPREYDOR Server Monitor • ${APP_VERSION}</h2>
      <p style="color:#b8a996; font-size:0.85rem;">Auto-refresh setiap 5 detik • Waktu Server: ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB</p>
      <div style="display:flex; gap:16px; margin:16px 0;">
        <div style="background:#1f1611; border:1px solid #e5b869; padding:12px 18px; border-radius:10px;">
          <div style="font-size:0.75rem; color:#b8a996;">PEMAIN ONLINE</div>
          <div style="font-size:1.6rem; font-weight:900; color:#4ade80;">${io.engine.clientsCount}</div>
        </div>
        <div style="background:#1f1611; border:1px solid #e5b869; padding:12px 18px; border-radius:10px;">
          <div style="font-size:0.75rem; color:#b8a996;">ROOM AKTIF</div>
          <div style="font-size:1.6rem; font-weight:900; color:#ffe09e;">${Object.keys(rooms).length} / ${MAX_ACTIVE_ROOMS}</div>
        </div>
        <div style="background:#1f1611; border:1px solid #e5b869; padding:12px 18px; border-radius:10px;">
          <div style="font-size:0.75rem; color:#b8a996;">UPTIME SERVER</div>
          <div style="font-size:1.6rem; font-weight:900;">${Math.floor(process.uptime() / 60)} mnt</div>
        </div>
      </div>
      <h3 style="color:#e5b869; margin-top:20px;">Daftar Room Aktif</h3>
      ${roomCards}
      <h3 style="color:#e5b869; margin-top:24px;">Live Log Aktivitas (Terbaru di Atas)</h3>
      <pre style="background:#0a0705; border:1px solid #3f2e21; padding:14px; border-radius:10px; font-size:0.78rem; max-height:360px; overflow:auto; color:#d1d5db;">${recentLogs.join('\n') || 'Belum ada log.'}</pre>
    </body>
    </html>
  `);
});

// ================= SOCKET.IO HANDLERS =================
io.on('connection', (socket) => {
  let currentRoomCode = null;
  let currentSessionId = null;
  let lastActionTs = 0;

  writeLog('CONNECT', `Socket terhubung (${socket.id}) | Total online: ${io.engine.clientsCount}`);
  socket.emit('rooms:list', getPublicRoomList());

  function passRateLimit() {
    const now = Date.now();
    if (now - lastActionTs < 250) return false;
    lastActionTs = now;
    return true;
  }

  socket.on('rooms:getList', () => {
    socket.emit('rooms:list', getPublicRoomList());
  });

  socket.on('room:create', ({ sessionId, playerName, avatar, maxPlayers, turnDurationSec, isPrivate }, cb) => {
    if (!passRateLimit()) return;
    if (Object.keys(rooms).length >= MAX_ACTIVE_ROOMS) {
      return cb?.({ ok: false, error: 'Server penuh (maksimal 25 room aktif). Coba beberapa saat lagi.' });
    }

    const cleanName = sanitizeText(playerName, 16);
    const cleanAvatar = sanitizeText(avatar, 4) || '👑';
    const cap = Math.min(4, Math.max(2, parseInt(maxPlayers, 10) || 4));
    const timerSec = [0, 45, 60].includes(Number(turnDurationSec)) ? Number(turnDurationSec) : 0;
    const locked = Boolean(isPrivate);

    const code = generateRoomCode();
    currentRoomCode = code;
    currentSessionId = sessionId;

    rooms[code] = {
      code,
      status: 'lobby',
      maxPlayers: cap,
      isPrivate: locked,
      turnDurationSec: timerSec,
      hostSessionId: sessionId,
      lastActivityAt: Date.now(),
      players: [{
        sessionId,
        socketId: socket.id,
        name: cleanName,
        avatar: cleanAvatar,
        isHost: true,
        isBot: false,
        ready: true,
        connected: true,
        surrendered: false,
        points: 0,
        tokens: { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 },
        cards: [],
        nobles: [],
        reserved: [],
        stats: { reservedTimes: 0, tokensTakenTotal: 0 }
      }],
      game: null
    };

    socket.join(code);
    writeLog('ROOM_CREATE', `[${code}] dibuat oleh ${cleanName} (${locked ? 'Terkunci' : 'Publik'}, max ${cap}p, timer ${timerSec}s)`);
    cb?.({ ok: true, code });
    emitRoomUpdate(rooms[code]);
  });

  socket.on('room:addBot', (cb) => {
    const room = rooms[currentRoomCode];
    if (!room || room.status !== 'lobby' || room.hostSessionId !== currentSessionId) return;
    if (room.players.length >= room.maxPlayers) {
      return cb?.({ ok: false, error: 'Kapasitas room sudah penuh.' });
    }

    const botIdx = room.players.filter(p => p.isBot).length;
    const profile = BOT_PROFILES[botIdx % BOT_PROFILES.length];
    const botSession = 'bot_' + Math.random().toString(36).slice(2, 9);

    room.players.push({
      sessionId: botSession,
      socketId: null,
      name: profile.name,
      avatar: profile.avatar,
      isHost: false,
      isBot: true,
      ready: true,
      connected: true,
      surrendered: false,
      points: 0,
      tokens: { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 },
      cards: [],
      nobles: [],
      reserved: [],
      stats: { reservedTimes: 0, tokensTakenTotal: 0 }
    });

    writeLog('ADD_BOT', `${profile.name} ditambahkan ke room [${room.code}]`);
    cb?.({ ok: true });
    emitRoomUpdate(room);
  });

  socket.on('room:removeBot', ({ botSessionId }, cb) => {
    const room = rooms[currentRoomCode];
    if (!room || room.status !== 'lobby' || room.hostSessionId !== currentSessionId) return;
    room.players = room.players.filter(p => !(p.isBot && p.sessionId === botSessionId));
    cb?.({ ok: true });
    emitRoomUpdate(room);
  });

  socket.on('room:join', ({ code, sessionId, playerName, avatar }, cb) => {
    if (!passRateLimit()) return;
    const upperCode = String(code || '').trim().toUpperCase();
    const room = rooms[upperCode];
    if (!room) return cb?.({ ok: false, error: 'Room tidak ditemukan atau sudah ditutup.' });

    const cleanName = sanitizeText(playerName, 16);
    const cleanAvatar = sanitizeText(avatar, 4) || '👑';

    let existing = room.players.find(p => p.sessionId === sessionId);
    if (existing) {
      existing.socketId = socket.id;
      existing.connected = true;
      existing.name = cleanName;
      existing.avatar = cleanAvatar;
      currentRoomCode = upperCode;
      currentSessionId = sessionId;
      socket.join(upperCode);
      writeLog('REJOIN', `${cleanName} kembali masuk ke room [${upperCode}]`);
      cb?.({ ok: true, code: upperCode });
      emitRoomUpdate(room);
      return;
    }

    if (room.status !== 'lobby') {
      return cb?.({ ok: false, error: 'Pertandingan di room ini sudah dimulai.' });
    }
    if (room.players.length >= room.maxPlayers) {
      return cb?.({ ok: false, error: 'Room sudah penuh.' });
    }

    currentRoomCode = upperCode;
    currentSessionId = sessionId;
    room.players.push({
      sessionId,
      socketId: socket.id,
      name: cleanName,
      avatar: cleanAvatar,
      isHost: false,
      isBot: false,
      ready: false,
      connected: true,
      surrendered: false,
      points: 0,
      tokens: { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 },
      cards: [],
      nobles: [],
      reserved: [],
      stats: { reservedTimes: 0, tokensTakenTotal: 0 }
    });

    socket.join(upperCode);
    writeLog('ROOM_JOIN', `${cleanName} bergabung ke [${upperCode}] (${room.players.length}/${room.maxPlayers})`);
    cb?.({ ok: true, code: upperCode });
    emitRoomUpdate(room);
  });

  socket.on('room:ready', () => {
    const room = rooms[currentRoomCode];
    if (!room || room.status !== 'lobby') return;
    const p = room.players.find(x => x.sessionId === currentSessionId);
    if (p && !p.isHost) {
      p.ready = !p.ready;
      emitRoomUpdate(room);
    }
  });

  socket.on('room:start', (cb) => {
    const room = rooms[currentRoomCode];
    if (!room || room.hostSessionId !== currentSessionId) return;
    if (room.players.length < 2) return cb?.({ ok: false, error: 'Minimal 2 pemain (atau tambah Bot AI) untuk memulai.' });
    if (room.players.some(p => !p.isHost && !p.ready)) {
      return cb?.({ ok: false, error: 'Semua pemain harus menekan tombol Ready terlebih dahulu.' });
    }
    initGameForRoom(room);
    writeLog('GAME_START', `Pertandingan dimulai di [${room.code}] (${room.players.map(p => p.name).join(', ')})`);
    cb?.({ ok: true });
    emitRoomUpdate(room);
  });

  socket.on('room:restart', (cb) => {
    const room = rooms[currentRoomCode];
    if (!room || room.hostSessionId !== currentSessionId) return;
    initGameForRoom(room);
    writeLog('GAME_RESTART', `Ronde baru dimulai di [${room.code}]`);
    cb?.({ ok: true });
    emitRoomUpdate(room);
  });

  socket.on('room:emote', ({ emote }) => {
    const room = rooms[currentRoomCode];
    if (!room || !passRateLimit()) return;
    const allowed = ['🥂', '👏', '😱', '💎'];
    if (!allowed.includes(emote)) return;
    io.to(room.code).emit('room:emoteBroadcast', { sessionId: currentSessionId, emote });
  });

  socket.on('room:leave', (cb) => {
    const room = rooms[currentRoomCode];
    if (room) {
      const leaving = room.players.find(p => p.sessionId === currentSessionId);
      room.players = room.players.filter(p => p.sessionId !== currentSessionId);
      socket.leave(room.code);
      if (leaving) writeLog('ROOM_LEAVE', `${leaving.name} keluar dari [${room.code}]`);

      const humanLeft = room.players.filter(p => !p.isBot);
      if (humanLeft.length === 0) {
        clearRoomTimer(room.code);
        delete rooms[room.code];
        writeLog('ROOM_CLOSED', `Room [${room.code}] ditutup (tidak ada pemain manusia tersisa)`);
        broadcastRoomList();
      } else {
        if (!humanLeft.some(p => p.isHost)) {
          humanLeft[0].isHost = true;
          humanLeft[0].ready = true;
          room.hostSessionId = humanLeft[0].sessionId;
        }
        emitRoomUpdate(room);
      }
    }
    currentRoomCode = null;
    cb?.({ ok: true });
  });

  // ================= AKSI PERMAINAN =================
  socket.on('game:takeGems', ({ selection }, cb) => {
    const room = rooms[currentRoomCode];
    if (!room || !room.game || room.game.phase !== 'ACTION' || !passRateLimit()) return;
    const active = room.players[room.game.turnIndex];
    if (active.sessionId !== currentSessionId || active.surrendered) return;

    const entries = Object.entries(selection || {}).filter(([c, v]) => GEM_COLORS.includes(c) && Number(v) > 0);
    if (entries.length === 0) return cb?.({ ok: false, error: 'Pilih token terlebih dahulu.' });

    const totalPicked = entries.reduce((sum, [, v]) => sum + Number(v), 0);
    if (entries.length === 1 && Number(entries[0][1]) === 2) {
      const color = entries[0][0];
      if ((room.game.bank[color] || 0) < 4) {
        return cb?.({ ok: false, error: 'Stok bank minimal 4 untuk mengambil 2 koin warna sama.' });
      }
    } else if (entries.length <= 3 && entries.every(([, v]) => Number(v) === 1)) {
      for (const [c] of entries) {
        if ((room.game.bank[c] || 0) < 1) return cb?.({ ok: false, error: `Stok ${c} habis.` });
      }
    } else {
      return cb?.({ ok: false, error: 'Kombinasi pengambilan token tidak sah.' });
    }

    for (const [c, v] of entries) {
      const qty = Number(v);
      room.game.bank[c] -= qty;
      active.tokens[c] += qty;
    }
    active.stats.tokensTakenTotal += totalPicked;
    room.game.log.unshift(`🪙 ${active.name} mengambil ${entries.map(([c, v]) => `${v} ${c}`).join(', ')}.`);

    const totalTokens = Object.values(active.tokens).reduce((a, b) => a + b, 0);
    if (totalTokens > 10) {
      room.game.phase = 'DISCARD';
      scheduleTurnTimer(room);
    } else {
      finalizeTurnAfterDiscard(room, active);
    }
    cb?.({ ok: true });
    emitRoomUpdate(room);
  });

  socket.on('game:discardGems', ({ discard }, cb) => {
    const room = rooms[currentRoomCode];
    if (!room || !room.game || room.game.phase !== 'DISCARD' || !passRateLimit()) return;
    const active = room.players[room.game.turnIndex];
    if (active.sessionId !== currentSessionId) return;

    const currentTotal = Object.values(active.tokens).reduce((a, b) => a + b, 0);
    const requiredExcess = Math.max(0, currentTotal - 10);

    let discardSum = 0;
    for (const [c, rawQty] of Object.entries(discard || {})) {
      const qty = Math.floor(Number(rawQty) || 0);
      if (qty < 0 || !active.tokens.hasOwnProperty(c) || qty > active.tokens[c]) {
        return cb?.({ ok: false, error: 'Jumlah koin pengembalian tidak valid.' });
      }
      discardSum += qty;
    }

    if (discardSum !== requiredExcess) {
      return cb?.({ ok: false, error: `Harus mengembalikan tepat ${requiredExcess} koin.` });
    }

    for (const [c, rawQty] of Object.entries(discard || {})) {
      const qty = Math.floor(Number(rawQty) || 0);
      if (qty > 0) {
        active.tokens[c] -= qty;
        room.game.bank[c] += qty;
      }
    }

    room.game.log.unshift(`↩️ ${active.name} mengembalikan ${requiredExcess} koin ke bank.`);
    finalizeTurnAfterDiscard(room, active);
    cb?.({ ok: true });
    emitRoomUpdate(room);
  });

  socket.on('game:buyCard', ({ source, tier, cardId }, cb) => {
    const room = rooms[currentRoomCode];
    if (!room || !room.game || room.game.phase !== 'ACTION' || !passRateLimit()) return;
    const active = room.players[room.game.turnIndex];
    if (active.sessionId !== currentSessionId || active.surrendered) return;

    let card = null;
    if (source === 'board') {
      card = (room.game.board[tier] || []).find(c => c.id === cardId);
    } else if (source === 'reserved') {
      card = active.reserved.find(c => c.id === cardId);
    }
    if (!card) return cb?.({ ok: false, error: 'Kartu tidak ditemukan.' });

    const bonuses = getPlayerBonuses(active);
    const payment = { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 };
    let goldNeeded = 0;

    for (const c of GEM_COLORS) {
      const netCost = Math.max(0, (card.cost[c] || 0) - (bonuses[c] || 0));
      const useColor = Math.min(active.tokens[c] || 0, netCost);
      payment[c] = useColor;
      goldNeeded += (netCost - useColor);
    }

    if ((active.tokens.gold || 0) < goldNeeded) {
      return cb?.({ ok: false, error: 'Koin tidak mencukupi untuk membeli kartu ini.' });
    }
    payment.gold = goldNeeded;

    for (const [c, amt] of Object.entries(payment)) {
      active.tokens[c] -= amt;
      room.game.bank[c] += amt;
    }

    if (source === 'board') {
      const idx = room.game.board[tier].findIndex(c => c.id === cardId);
      const nextCard = room.game.decks[tier].shift();
      if (nextCard) room.game.board[tier].splice(idx, 1, nextCard);
      else room.game.board[tier].splice(idx, 1);
    } else {
      active.reserved = active.reserved.filter(c => c.id !== cardId);
    }

    active.cards.push(card);
    active.points += card.points;
    room.game.log.unshift(`🃏 ${active.name} membeli kartu Tier ${card.tier} (+${card.points} poin).`);

    finalizeTurnAfterDiscard(room, active);
    cb?.({ ok: true });
    emitRoomUpdate(room);
  });

  socket.on('game:reserveCard', ({ source, tier, cardId }, cb) => {
    const room = rooms[currentRoomCode];
    if (!room || !room.game || room.game.phase !== 'ACTION' || !passRateLimit()) return;
    const active = room.players[room.game.turnIndex];
    if (active.sessionId !== currentSessionId || active.surrendered) return;

    if (active.reserved.length >= 3) {
      return cb?.({ ok: false, error: 'Maksimal 3 kartu booking.' });
    }

    let card = null;
    if (source === 'board') {
      const idx = (room.game.board[tier] || []).findIndex(c => c.id === cardId);
      if (idx === -1) return cb?.({ ok: false, error: 'Kartu tidak ditemukan.' });
      card = room.game.board[tier][idx];
      const nextCard = room.game.decks[tier].shift();
      if (nextCard) room.game.board[tier].splice(idx, 1, nextCard);
      else room.game.board[tier].splice(idx, 1);
    } else if (source === 'deck') {
      card = room.game.decks[tier]?.shift();
      if (!card) return cb?.({ ok: false, error: 'Tumpukan dek kosong.' });
    }

    active.reserved.push(card);
    active.stats.reservedTimes += 1;

    if (room.game.bank.gold > 0) {
      room.game.bank.gold -= 1;
      active.tokens.gold += 1;
    }

    room.game.log.unshift(`📜 ${active.name} mem-booking kartu Tier ${tier}.`);

    const totalTokens = Object.values(active.tokens).reduce((a, b) => a + b, 0);
    if (totalTokens > 10) {
      room.game.phase = 'DISCARD';
      scheduleTurnTimer(room);
    } else {
      finalizeTurnAfterDiscard(room, active);
    }
    cb?.({ ok: true });
    emitRoomUpdate(room);
  });

  socket.on('game:chooseNoble', ({ nobleId }) => {
    const room = rooms[currentRoomCode];
    if (!room || !room.game || room.game.phase !== 'NOBLE_CHOICE') return;
    const active = room.players[room.game.turnIndex];
    if (active.sessionId !== currentSessionId) return;

    const chosen = room.game.pendingNobles.find(n => n.id === nobleId);
    if (!chosen) return;

    room.game.nobles = room.game.nobles.filter(n => n.id !== chosen.id);
    active.nobles.push(chosen);
    active.points += chosen.points;
    room.game.pendingNobles = [];
    room.game.log.unshift(`👑 ${active.name} memilih ${chosen.name} (+3 Poin)!`);

    advanceTurn(room);
    emitRoomUpdate(room);
  });

  socket.on('game:surrender', (cb) => {
    const room = rooms[currentRoomCode];
    if (!room || !room.game || room.game.phase === 'GAME_OVER') return;
    const p = room.players.find(x => x.sessionId === currentSessionId);
    if (!p || p.surrendered) return;

    p.surrendered = true;
    for (const c of Object.keys(p.tokens)) {
      room.game.bank[c] += p.tokens[c];
      p.tokens[c] = 0;
    }
    room.game.log.unshift(`🏳️ ${p.name} menyerah dan mengembalikan semua koin ke bank.`);
    writeLog('SURRENDER', `${p.name} menyerah di room [${room.code}]`);

    if (room.players[room.game.turnIndex].sessionId === currentSessionId) {
      advanceTurn(room);
    }
    cb?.({ ok: true });
    emitRoomUpdate(room);
  });

  socket.on('game:forceEnd', (cb) => {
    const room = rooms[currentRoomCode];
    if (!room || !room.game || room.hostSessionId !== currentSessionId) return;
    room.game.phase = 'GAME_OVER';
    room.game.endReason = 'Pertandingan diakhiri oleh Host.';
    clearRoomTimer(room.code);
    writeLog('FORCE_END', `Room [${room.code}] diakhiri paksa oleh Host`);
    cb?.({ ok: true });
    emitRoomUpdate(room);
  });

  socket.on('disconnect', () => {
    writeLog('DISCONNECT', `Socket terputus (${socket.id}) | Sisa online: ${io.engine.clientsCount}`);
    const room = rooms[currentRoomCode];
    if (!room) return;
    const p = room.players.find(x => x.sessionId === currentSessionId);
    if (p) {
      p.connected = false;
      p.socketId = null;
      emitRoomUpdate(room);
    }
  });
});

server.listen(PORT, () => {
  writeLog('BOOT', `Server SPREYDOR (${APP_VERSION}) aktif di port ${PORT}`);
  writeLog('INFO', `Buka http://localhost:${PORT}/monitor untuk memantau pemain & room aktif.`);
});
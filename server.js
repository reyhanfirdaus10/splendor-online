const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);

// Konfigurasi CORS penuh agar GitHub Pages dapat terhubung ke Cloudflare Tunnel
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['*']
  },
  allowEIO3: true
});

app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// DATA KARTU SPLENDOR (90 KARTU + 10 NOBLES)
// ==========================================
const GEM_COLORS = ['white', 'blue', 'green', 'red', 'black'];

const NOBLES_POOL = [
  { id: 'n1', name: 'Isabella of Castile', points: 3, req: { white: 4, blue: 4 } },
  { id: 'n2', name: 'Lorenzo de Medici', points: 3, req: { white: 3, blue: 3, black: 3 } },
  { id: 'n3', name: 'Catherine de Medici', points: 3, req: { blue: 3, green: 3, red: 3 } },
  { id: 'n4', name: 'Suleiman the Magnificent', points: 3, req: { blue: 4, green: 4 } },
  { id: 'n5', name: 'Mary Stuart', points: 3, req: { green: 4, red: 4 } },
  { id: 'n6', name: 'Charles V', points: 3, req: { white: 3, red: 3, black: 3 } },
  { id: 'n7', name: 'Henry VIII', points: 3, req: { red: 4, black: 4 } },
  { id: 'n8', name: 'Francis I of France', points: 3, req: { green: 3, red: 3, black: 3 } },
  { id: 'n9', name: 'Elizabeth of Austria', points: 3, req: { white: 4, black: 4 } },
  { id: 'n10', name: 'Niccolo Machiavelli', points: 3, req: { white: 3, blue: 3, green: 3 } }
];

function buildStandardDecks() {
  const tier1 = [
    { tier: 1, bonus: 'black', points: 0, cost: { white: 1, blue: 1, green: 1, red: 1 } },
    { tier: 1, bonus: 'black', points: 0, cost: { white: 1, blue: 2, green: 1, red: 1 } },
    { tier: 1, bonus: 'black', points: 0, cost: { white: 2, blue: 2, red: 1 } },
    { tier: 1, bonus: 'black', points: 0, cost: { green: 1, red: 3, black: 1 } },
    { tier: 1, bonus: 'black', points: 0, cost: { green: 2, red: 1 } },
    { tier: 1, bonus: 'black', points: 0, cost: { white: 2, green: 2 } },
    { tier: 1, bonus: 'black', points: 0, cost: { green: 3 } },
    { tier: 1, bonus: 'black', points: 1, cost: { blue: 4 } },

    { tier: 1, bonus: 'blue', points: 0, cost: { white: 1, green: 1, red: 1, black: 1 } },
    { tier: 1, bonus: 'blue', points: 0, cost: { white: 1, green: 1, red: 2, black: 1 } },
    { tier: 1, bonus: 'blue', points: 0, cost: { white: 1, green: 2, red: 2 } },
    { tier: 1, bonus: 'blue', points: 0, cost: { blue: 1, green: 3, red: 1 } },
    { tier: 1, bonus: 'blue', points: 0, cost: { white: 1, black: 2 } },
    { tier: 1, bonus: 'blue', points: 0, cost: { green: 2, black: 2 } },
    { tier: 1, bonus: 'blue', points: 0, cost: { black: 3 } },
    { tier: 1, bonus: 'blue', points: 1, cost: { red: 4 } },

    { tier: 1, bonus: 'white', points: 0, cost: { blue: 1, green: 1, red: 1, black: 1 } },
    { tier: 1, bonus: 'white', points: 0, cost: { blue: 1, green: 2, red: 1, black: 1 } },
    { tier: 1, bonus: 'white', points: 0, cost: { blue: 2, green: 2, black: 1 } },
    { tier: 1, bonus: 'white', points: 0, cost: { white: 3, blue: 1, black: 1 } },
    { tier: 1, bonus: 'white', points: 0, cost: { red: 2, black: 1 } },
    { tier: 1, bonus: 'white', points: 0, cost: { blue: 2, black: 2 } },
    { tier: 1, bonus: 'white', points: 0, cost: { blue: 3 } },
    { tier: 1, bonus: 'white', points: 1, cost: { green: 4 } },

    { tier: 1, bonus: 'green', points: 0, cost: { white: 1, blue: 1, red: 1, black: 1 } },
    { tier: 1, bonus: 'green', points: 0, cost: { white: 1, blue: 1, red: 1, black: 2 } },
    { tier: 1, bonus: 'green', points: 0, cost: { blue: 1, red: 2, black: 2 } },
    { tier: 1, bonus: 'green', points: 0, cost: { white: 1, blue: 3, green: 1 } },
    { tier: 1, bonus: 'green', points: 0, cost: { white: 2, blue: 1 } },
    { tier: 1, bonus: 'green', points: 0, cost: { blue: 2, red: 2 } },
    { tier: 1, bonus: 'green', points: 0, cost: { red: 3 } },
    { tier: 1, bonus: 'green', points: 1, cost: { black: 4 } },

    { tier: 1, bonus: 'red', points: 0, cost: { white: 1, blue: 1, green: 1, black: 1 } },
    { tier: 1, bonus: 'red', points: 0, cost: { white: 2, blue: 1, green: 1, black: 1 } },
    { tier: 1, bonus: 'red', points: 0, cost: { white: 2, green: 1, black: 2 } },
    { tier: 1, bonus: 'red', points: 0, cost: { white: 1, red: 1, black: 3 } },
    { tier: 1, bonus: 'red', points: 0, cost: { blue: 2, green: 1 } },
    { tier: 1, bonus: 'red', points: 0, cost: { white: 2, red: 2 } },
    { tier: 1, bonus: 'red', points: 0, cost: { white: 3 } },
    { tier: 1, bonus: 'red', points: 1, cost: { white: 4 } }
  ];

  const tier2 = [
    { tier: 2, bonus: 'black', points: 1, cost: { white: 3, blue: 2, green: 2 } },
    { tier: 2, bonus: 'black', points: 1, cost: { white: 3, green: 3, black: 2 } },
    { tier: 2, bonus: 'black', points: 2, cost: { blue: 1, green: 4, red: 2 } },
    { tier: 2, bonus: 'black', points: 2, cost: { green: 5, red: 3 } },
    { tier: 2, bonus: 'black', points: 2, cost: { white: 5 } },
    { tier: 2, bonus: 'black', points: 3, cost: { black: 6 } },

    { tier: 2, bonus: 'blue', points: 1, cost: { blue: 2, green: 2, red: 3 } },
    { tier: 2, bonus: 'blue', points: 1, cost: { blue: 2, green: 3, black: 3 } },
    { tier: 2, bonus: 'blue', points: 2, cost: { white: 5, blue: 3 } },
    { tier: 2, bonus: 'blue', points: 2, cost: { white: 2, red: 1, black: 4 } },
    { tier: 2, bonus: 'blue', points: 2, cost: { blue: 5 } },
    { tier: 2, bonus: 'blue', points: 3, cost: { blue: 6 } },

    { tier: 2, bonus: 'white', points: 1, cost: { green: 3, red: 2, black: 2 } },
    { tier: 2, bonus: 'white', points: 1, cost: { white: 2, blue: 3, red: 3 } },
    { tier: 2, bonus: 'white', points: 2, cost: { green: 1, red: 4, black: 2 } },
    { tier: 2, bonus: 'white', points: 2, cost: { red: 5, black: 3 } },
    { tier: 2, bonus: 'white', points: 2, cost: { red: 5 } },
    { tier: 2, bonus: 'white', points: 3, cost: { white: 6 } },

    { tier: 2, bonus: 'green', points: 1, cost: { white: 3, green: 2, red: 3 } },
    { tier: 2, bonus: 'green', points: 1, cost: { white: 2, blue: 3, black: 2 } },
    { tier: 2, bonus: 'green', points: 2, cost: { white: 4, blue: 2, black: 1 } },
    { tier: 2, bonus: 'green', points: 2, cost: { blue: 5, green: 3 } },
    { tier: 2, bonus: 'green', points: 2, cost: { green: 5 } },
    { tier: 2, bonus: 'green', points: 3, cost: { green: 6 } },

    { tier: 2, bonus: 'red', points: 1, cost: { white: 2, red: 2, black: 3 } },
    { tier: 2, bonus: 'red', points: 1, cost: { blue: 3, red: 2, black: 3 } },
    { tier: 2, bonus: 'red', points: 2, cost: { white: 1, blue: 4, green: 2 } },
    { tier: 2, bonus: 'red', points: 2, cost: { white: 3, black: 5 } },
    { tier: 2, bonus: 'red', points: 2, cost: { black: 5 } },
    { tier: 2, bonus: 'red', points: 3, cost: { red: 6 } }
  ];

  const tier3 = [
    { tier: 3, bonus: 'black', points: 3, cost: { white: 3, blue: 3, green: 5, red: 3 } },
    { tier: 3, bonus: 'black', points: 4, cost: { red: 7 } },
    { tier: 3, bonus: 'black', points: 4, cost: { green: 3, red: 6, black: 3 } },
    { tier: 3, bonus: 'black', points: 5, cost: { red: 7, black: 3 } },

    { tier: 3, bonus: 'blue', points: 3, cost: { white: 3, green: 3, red: 3, black: 5 } },
    { tier: 3, bonus: 'blue', points: 4, cost: { white: 7 } },
    { tier: 3, bonus: 'blue', points: 4, cost: { white: 6, blue: 3, black: 3 } },
    { tier: 3, bonus: 'blue', points: 5, cost: { white: 7, blue: 3 } },

    { tier: 3, bonus: 'white', points: 3, cost: { blue: 3, green: 3, red: 5, black: 3 } },
    { tier: 3, bonus: 'white', points: 4, cost: { black: 7 } },
    { tier: 3, bonus: 'white', points: 4, cost: { white: 3, red: 3, black: 6 } },
    { tier: 3, bonus: 'white', points: 5, cost: { white: 3, black: 7 } },

    { tier: 3, bonus: 'green', points: 3, cost: { white: 5, blue: 3, red: 3, black: 3 } },
    { tier: 3, bonus: 'green', points: 4, cost: { blue: 7 } },
    { tier: 3, bonus: 'green', points: 4, cost: { white: 3, blue: 6, green: 3 } },
    { tier: 3, bonus: 'green', points: 5, cost: { blue: 7, green: 3 } },

    { tier: 3, bonus: 'red', points: 3, cost: { white: 3, blue: 5, green: 3, black: 3 } },
    { tier: 3, bonus: 'red', points: 4, cost: { green: 7 } },
    { tier: 3, bonus: 'red', points: 4, cost: { blue: 3, green: 6, red: 3 } },
    { tier: 3, bonus: 'red', points: 5, cost: { green: 7, red: 3 } }
  ];

  let idx = 1;
  const tag = (list) => shuffle(list.map(c => ({ ...c, id: `c_${idx++}` })));
  return { 1: tag(tier1), 2: tag(tier2), 3: tag(tier3) };
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'GEM-';
  for (let i = 0; i < 3; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

// ==========================================
// ROOM & GAME STATE ENGINE
// ==========================================
const rooms = new Map();

function createPlayerObj(sessionId, socketId, name, avatar, isHost = false) {
  return {
    sessionId,
    socketId,
    name: name || 'Merchant',
    avatar: avatar || '👑',
    isHost,
    ready: isHost,
    connected: true,
    tokens: { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 },
    cards: [],
    reserved: [],
    nobles: [],
    points: 0
  };
}

function getPlayerBonuses(player) {
  const bonuses = { white: 0, blue: 0, green: 0, red: 0, black: 0 };
  for (const c of player.cards) {
    bonuses[c.bonus] = (bonuses[c.bonus] || 0) + 1;
  }
  return bonuses;
}

function getTotalTokens(player) {
  return Object.values(player.tokens).reduce((a, b) => a + b, 0);
}

function initGame(room) {
  const count = room.players.length;
  const gemCount = count === 2 ? 4 : count === 3 ? 5 : 7;
  const decks = buildStandardDecks();

  const board = {
    1: decks[1].splice(0, 4),
    2: decks[2].splice(0, 4),
    3: decks[3].splice(0, 4)
  };

  const nobles = shuffle(NOBLES_POOL).slice(0, count + 1);

  room.players.forEach(p => {
    p.tokens = { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 };
    p.cards = [];
    p.reserved = [];
    p.nobles = [];
    p.points = 0;
  });

  room.status = 'playing';
  room.lastActivity = Date.now();
  room.game = {
    bank: { white: gemCount, blue: gemCount, green: gemCount, red: gemCount, black: gemCount, gold: 5 },
    decks,
    board,
    nobles,
    turnIndex: 0,
    phase: 'ACTION',
    pendingNobles: [],
    finalRoundTriggered: false,
    winnerIds: [],
    logs: [`Permainan dimulai dengan ${count} pedagang!`]
  };
}

function serializeRoomForPlayer(room, viewerSessionId) {
  const base = {
    code: room.code,
    status: room.status,
    maxPlayers: room.maxPlayers,
    players: room.players.map(p => ({
      sessionId: p.sessionId,
      name: p.name,
      avatar: p.avatar,
      isHost: p.isHost,
      ready: p.ready,
      connected: p.connected,
      tokens: p.tokens,
      cards: p.cards,
      nobles: p.nobles,
      points: p.points,
      reserved: p.reserved.map(rc => {
        if (p.sessionId === viewerSessionId || !rc.fromDeck) return rc;
        return { id: rc.id, tier: rc.tier, fromDeck: true, hidden: true };
      })
    }))
  };

  if (room.game) {
    base.game = {
      bank: room.game.bank,
      deckCounts: {
        1: room.game.decks[1].length,
        2: room.game.decks[2].length,
        3: room.game.decks[3].length
      },
      board: room.game.board,
      nobles: room.game.nobles,
      turnIndex: room.game.turnIndex,
      phase: room.game.phase,
      pendingNobles: room.game.pendingNobles,
      finalRoundTriggered: room.game.finalRoundTriggered,
      winnerIds: room.game.winnerIds,
      logs: room.game.logs.slice(-15)
    };
  }
  return base;
}

function broadcastRoom(room) {
  room.lastActivity = Date.now();
  for (const p of room.players) {
    if (p.connected && p.socketId) {
      io.to(p.socketId).emit('room:update', serializeRoomForPlayer(room, p.sessionId));
    }
  }
}

function endTurnSequence(room) {
  const g = room.game;
  const player = room.players[g.turnIndex];

  if (getTotalTokens(player) > 10) {
    g.phase = 'DISCARD';
    return;
  }

  const bonuses = getPlayerBonuses(player);
  const eligibleNobles = g.nobles.filter(n =>
    Object.entries(n.req).every(([color, amt]) => (bonuses[color] || 0) >= amt)
  );

  if (eligibleNobles.length === 1) {
    const noble = eligibleNobles[0];
    g.nobles = g.nobles.filter(n => n.id !== noble.id);
    player.nobles.push(noble);
    player.points += noble.points;
    g.logs.push(`👑 ${player.name} dikunjungi ${noble.name} (+3 Poin)!`);
  } else if (eligibleNobles.length > 1) {
    g.pendingNobles = eligibleNobles;
    g.phase = 'NOBLE_CHOICE';
    return;
  }

  advanceTurnOrFinish(room);
}

function advanceTurnOrFinish(room) {
  const g = room.game;
  const currentPlayer = room.players[g.turnIndex];

  if (currentPlayer.points >= 15 && !g.finalRoundTriggered) {
    g.finalRoundTriggered = true;
    g.logs.push(`🔔 ${currentPlayer.name} mencapai ${currentPlayer.points} poin! Ronde terakhir dimulai.`);
  }

  const nextIndex = (g.turnIndex + 1) % room.players.length;

  if (nextIndex === 0 && g.finalRoundTriggered) {
    g.phase = 'GAME_OVER';
    room.status = 'finished';

    let bestScore = -1;
    let fewestCards = Infinity;
    room.players.forEach(p => {
      if (p.points > bestScore || (p.points === bestScore && p.cards.length < fewestCards)) {
        bestScore = p.points;
        fewestCards = p.cards.length;
      }
    });
    g.winnerIds = room.players
      .filter(p => p.points === bestScore && p.cards.length === fewestCards)
      .map(p => p.sessionId);

    const winnerNames = room.players
      .filter(p => g.winnerIds.includes(p.sessionId))
      .map(p => p.name)
      .join(' & ');
    g.logs.push(`🏆 Permainan selesai! Pemenang: ${winnerNames} (${bestScore} Poin).`);
    return;
  }

  g.turnIndex = nextIndex;
  g.phase = 'ACTION';
}

// ==========================================
// SOCKET.IO EVENT HANDLERS
// ==========================================
io.on('connection', (socket) => {
  socket.on('room:create', ({ sessionId, playerName, avatar, maxPlayers }, cb) => {
    let code = generateRoomCode();
    while (rooms.has(code)) code = generateRoomCode();

    const host = createPlayerObj(sessionId, socket.id, playerName, avatar, true);
    const room = {
      code,
      status: 'lobby',
      maxPlayers: Math.min(4, Math.max(2, Number(maxPlayers) || 4)),
      players: [host],
      game: null,
      lastActivity: Date.now()
    };
    rooms.set(code, room);
    socket.join(code);
    socket.data = { roomCode: code, sessionId };
    if (cb) cb({ ok: true, code });
    broadcastRoom(room);
  });

  socket.on('room:join', ({ code, sessionId, playerName, avatar }, cb) => {
    const cleanCode = (code || '').trim().toUpperCase();
    const room = rooms.get(cleanCode);
    if (!room) return cb && cb({ ok: false, error: 'Kode room tidak ditemukan.' });

    const existing = room.players.find(p => p.sessionId === sessionId);
    if (existing) {
      existing.socketId = socket.id;
      existing.connected = true;
      if (playerName) existing.name = playerName;
      if (avatar) existing.avatar = avatar;
      socket.join(cleanCode);
      socket.data = { roomCode: cleanCode, sessionId };
      if (cb) cb({ ok: true, code: cleanCode });
      return broadcastRoom(room);
    }

    if (room.status !== 'lobby') {
      return cb && cb({ ok: false, error: 'Permainan sudah berlangsung.' });
    }
    if (room.players.length >= room.maxPlayers) {
      return cb && cb({ ok: false, error: 'Room sudah penuh.' });
    }

    const newPlayer = createPlayerObj(sessionId, socket.id, playerName, avatar, false);
    room.players.push(newPlayer);
    socket.join(cleanCode);
    socket.data = { roomCode: cleanCode, sessionId };
    if (cb) cb({ ok: true, code: cleanCode });
    broadcastRoom(room);
  });

  socket.on('room:ready', () => {
    const { roomCode, sessionId } = socket.data || {};
    const room = rooms.get(roomCode);
    if (!room || room.status !== 'lobby') return;
    const p = room.players.find(pl => pl.sessionId === sessionId);
    if (p && !p.isHost) {
      p.ready = !p.ready;
      broadcastRoom(room);
    }
  });

  socket.on('room:start', (cb) => {
    const { roomCode, sessionId } = socket.data || {};
    const room = rooms.get(roomCode);
    if (!room || room.status !== 'lobby') return;
    const host = room.players.find(pl => pl.sessionId === sessionId);
    if (!host || !host.isHost) return;
    if (room.players.length < 2) {
      return cb && cb({ ok: false, error: 'Minimal 2 pemain untuk memulai.' });
    }
    if (!room.players.every(p => p.ready)) {
      return cb && cb({ ok: false, error: 'Semua pemain harus Ready terlebih dahulu.' });
    }
    initGame(room);
    if (cb) cb({ ok: true });
    broadcastRoom(room);
  });

  socket.on('game:takeGems', ({ selection }, cb) => {
    const { roomCode, sessionId } = socket.data || {};
    const room = rooms.get(roomCode);
    if (!room || room.status !== 'playing' || room.game.phase !== 'ACTION') return;

    const g = room.game;
    const player = room.players[g.turnIndex];
    if (player.sessionId !== sessionId) return;

    const entries = Object.entries(selection || {}).filter(([, v]) => v > 0);
    if (entries.some(([c]) => !GEM_COLORS.includes(c))) {
      return cb && cb({ ok: false, error: 'Warna token tidak valid.' });
    }

    const isTwoSame = entries.length === 1 && entries[0][1] === 2;
    const isUpToThreeDiff = entries.length >= 1 && entries.length <= 3 && entries.every(([, v]) => v === 1);

    if (isTwoSame) {
      const [color] = entries[0];
      if (g.bank[color] < 4) {
        return cb && cb({ ok: false, error: 'Stok bank harus minimal 4 untuk mengambil 2 warna sama.' });
      }
    } else if (isUpToThreeDiff) {
      for (const [color] of entries) {
        if (g.bank[color] < 1) {
          return cb && cb({ ok: false, error: `Stok permata ${color} habis.` });
        }
      }
    } else {
      return cb && cb({ ok: false, error: 'Kombinasi pengambilan token tidak sesuai aturan.' });
    }

    for (const [color, count] of entries) {
      g.bank[color] -= count;
      player.tokens[color] += count;
    }

    const summary = entries.map(([c, v]) => `${v} ${c}`).join(', ');
    g.logs.push(`💎 ${player.name} mengambil ${summary}.`);
    endTurnSequence(room);
    if (cb) cb({ ok: true });
    broadcastRoom(room);
  });

  socket.on('game:buyCard', ({ source, tier, cardId }, cb) => {
    const { roomCode, sessionId } = socket.data || {};
    const room = rooms.get(roomCode);
    if (!room || room.status !== 'playing' || room.game.phase !== 'ACTION') return;

    const g = room.game;
    const player = room.players[g.turnIndex];
    if (player.sessionId !== sessionId) return;

    let card = null;
    if (source === 'board') {
      card = (g.board[tier] || []).find(c => c.id === cardId);
    } else if (source === 'reserved') {
      card = player.reserved.find(c => c.id === cardId);
    }
    if (!card) return cb && cb({ ok: false, error: 'Kartu tidak ditemukan.' });

    const bonuses = getPlayerBonuses(player);
    let goldNeeded = 0;
    const payment = { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 };

    for (const color of GEM_COLORS) {
      const rawCost = card.cost[color] || 0;
      const netCost = Math.max(0, rawCost - (bonuses[color] || 0));
      const paidWithColor = Math.min(player.tokens[color], netCost);
      payment[color] = paidWithColor;
      goldNeeded += (netCost - paidWithColor);
    }

    if (goldNeeded > player.tokens.gold) {
      return cb && cb({ ok: false, error: 'Token permata & emas tidak mencukupi.' });
    }
    payment.gold = goldNeeded;

    for (const color of [...GEM_COLORS, 'gold']) {
      player.tokens[color] -= payment[color];
      g.bank[color] += payment[color];
    }

    if (source === 'board') {
      const idx = g.board[tier].findIndex(c => c.id === cardId);
      if (g.decks[tier].length > 0) {
        g.board[tier][idx] = g.decks[tier].pop();
      } else {
        g.board[tier].splice(idx, 1);
      }
    } else {
      player.reserved = player.reserved.filter(c => c.id !== cardId);
    }

    delete card.fromDeck;
    player.cards.push(card);
    player.points += card.points;

    g.logs.push(`🏛️ ${player.name} membeli kartu Tier ${card.tier} (+${card.bonus}${card.points ? `, +${card.points} poin` : ''}).`);
    endTurnSequence(room);
    if (cb) cb({ ok: true });
    broadcastRoom(room);
  });

  socket.on('game:reserveCard', ({ source, tier, cardId }, cb) => {
    const { roomCode, sessionId } = socket.data || {};
    const room = rooms.get(roomCode);
    if (!room || room.status !== 'playing' || room.game.phase !== 'ACTION') return;

    const g = room.game;
    const player = room.players[g.turnIndex];
    if (player.sessionId !== sessionId) return;

    if (player.reserved.length >= 3) {
      return cb && cb({ ok: false, error: 'Maksimal 3 kartu di tangan (reserved).' });
    }

    let card = null;
    if (source === 'board') {
      const idx = (g.board[tier] || []).findIndex(c => c.id === cardId);
      if (idx === -1) return cb && cb({ ok: false, error: 'Kartu tidak tersedia.' });
      card = g.board[tier][idx];
      if (g.decks[tier].length > 0) {
        g.board[tier][idx] = g.decks[tier].pop();
      } else {
        g.board[tier].splice(idx, 1);
      }
    } else if (source === 'deck') {
      if (!g.decks[tier] || g.decks[tier].length === 0) {
        return cb && cb({ ok: false, error: 'Dek sudah habis.' });
      }
      card = g.decks[tier].pop();
      card.fromDeck = true;
    }

    player.reserved.push(card);
    let gotGold = false;
    if (g.bank.gold > 0) {
      g.bank.gold -= 1;
      player.tokens.gold += 1;
      gotGold = true;
    }

    g.logs.push(`📜 ${player.name} mem-booking kartu Tier ${card.tier}${gotGold ? ' (+1 Emas)' : ''}.`);
    endTurnSequence(room);
    if (cb) cb({ ok: true });
    broadcastRoom(room);
  });

  socket.on('game:discardGems', ({ discard }, cb) => {
    const { roomCode, sessionId } = socket.data || {};
    const room = rooms.get(roomCode);
    if (!room || room.status !== 'playing' || room.game.phase !== 'DISCARD') return;

    const g = room.game;
    const player = room.players[g.turnIndex];
    if (player.sessionId !== sessionId) return;

    const totalCurrent = getTotalTokens(player);
    const totalDiscard = Object.values(discard || {}).reduce((a, b) => a + b, 0);
    if (totalCurrent - totalDiscard !== 10) {
      return cb && cb({ ok: false, error: 'Sisa token harus tepat 10.' });
    }

    for (const [color, count] of Object.entries(discard)) {
      if (count > 0) {
        if ((player.tokens[color] || 0) < count) return;
        player.tokens[color] -= count;
        g.bank[color] += count;
      }
    }

    g.logs.push(`⚖️ ${player.name} mengembalikan ${totalDiscard} token berlebih.`);
    endTurnSequence(room);
    if (cb) cb({ ok: true });
    broadcastRoom(room);
  });

  socket.on('game:chooseNoble', ({ nobleId }) => {
    const { roomCode, sessionId } = socket.data || {};
    const room = rooms.get(roomCode);
    if (!room || room.status !== 'playing' || room.game.phase !== 'NOBLE_CHOICE') return;

    const g = room.game;
    const player = room.players[g.turnIndex];
    if (player.sessionId !== sessionId) return;

    const noble = g.pendingNobles.find(n => n.id === nobleId);
    if (!noble) return;

    g.nobles = g.nobles.filter(n => n.id !== noble.id);
    player.nobles.push(noble);
    player.points += noble.points;
    g.pendingNobles = [];
    g.logs.push(`👑 ${player.name} memilih kunjungan ${noble.name} (+3 Poin)!`);

    advanceTurnOrFinish(room);
    broadcastRoom(room);
  });

  socket.on('room:emote', ({ emote }) => {
    const { roomCode, sessionId } = socket.data || {};
    if (!roomCode) return;
    io.to(roomCode).emit('room:emoteBroadcast', { sessionId, emote });
  });

  socket.on('disconnect', () => {
    const { roomCode, sessionId } = socket.data || {};
    const room = rooms.get(roomCode);
    if (!room) return;
    const player = room.players.find(p => p.sessionId === sessionId);
    if (player) {
      player.connected = false;
      broadcastRoom(room);
    }
  });
});

// Pembersih otomatis room tidak aktif (> 2 jam) agar memori PC tetap ringan
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now - room.lastActivity > 2 * 60 * 60 * 1000) {
      rooms.delete(code);
    }
  }
}, 30 * 60 * 1000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Splendor Online Server aktif di http://localhost:${PORT}`);
});
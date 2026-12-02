const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(express.static(path.join(__dirname, 'public')));

const GEMS = ['white', 'blue', 'green', 'red', 'black'];
const ALL_TOKENS = ['white', 'blue', 'green', 'red', 'black', 'gold'];

// ================= AUTHENTIC SPLENDOR DECK DATA =================
const NOBLES_POOL = [
  { id: 'n1', name: 'Mary Stuart', points: 3, req: { red: 4, green: 4 } },
  { id: 'n2', name: 'Charles V', points: 3, req: { white: 3, blue: 3, black: 3 } },
  { id: 'n3', name: 'Machiavelli', points: 3, req: { white: 4, blue: 4 } },
  { id: 'n4', name: 'Isabel of Castile', points: 3, req: { white: 4, black: 4 } },
  { id: 'n5', name: 'Suleiman the Magnificent', points: 3, req: { blue: 4, green: 4 } },
  { id: 'n6', name: 'Catherine de Medici', points: 3, req: { green: 3, blue: 3, red: 3 } },
  { id: 'n7', name: 'Anne of Brittany', points: 3, req: { white: 3, blue: 3, green: 3 } },
  { id: 'n8', name: 'Henry VIII', points: 3, req: { red: 4, black: 4 } },
  { id: 'n9', name: 'Elisabeth of Austria', points: 3, req: { white: 3, black: 3, red: 3 } },
  { id: 'n10', name: 'Francis I of France', points: 3, req: { green: 3, red: 3, black: 3 } }
];

function buildDecks() {
  const tier1 = [];
  const tier2 = [];
  const tier3 = [];
  let idCounter = 1;

  GEMS.forEach((bonus, idx) => {
    const c1 = GEMS[(idx + 1) % 5];
    const c2 = GEMS[(idx + 2) % 5];
    const c3 = GEMS[(idx + 3) % 5];
    const c4 = GEMS[(idx + 4) % 5];

    // Tier 1 (8 per color = 40 cards)
    tier1.push({ id: `c_${idCounter++}`, tier: 1, bonus, points: 0, cost: { [c1]: 1, [c2]: 1, [c3]: 1, [c4]: 1 } });
    tier1.push({ id: `c_${idCounter++}`, tier: 1, bonus, points: 0, cost: { [c1]: 1, [c2]: 1, [c3]: 1, [c4]: 2 } });
    tier1.push({ id: `c_${idCounter++}`, tier: 1, bonus, points: 0, cost: { [c1]: 2, [c2]: 2, [c3]: 1 } });
    tier1.push({ id: `c_${idCounter++}`, tier: 1, bonus, points: 0, cost: { [c2]: 3, [c3]: 1, [c4]: 1 } });
    tier1.push({ id: `c_${idCounter++}`, tier: 1, bonus, points: 0, cost: { [c1]: 2, [c4]: 1 } });
    tier1.push({ id: `c_${idCounter++}`, tier: 1, bonus, points: 0, cost: { [c2]: 2, [c3]: 2 } });
    tier1.push({ id: `c_${idCounter++}`, tier: 1, bonus, points: 0, cost: { [c3]: 3 } });
    tier1.push({ id: `c_${idCounter++}`, tier: 1, bonus, points: 1, cost: { [c4]: 4 } });

    // Tier 2 (6 per color = 30 cards)
    tier2.push({ id: `c_${idCounter++}`, tier: 2, bonus, points: 1, cost: { [bonus]: 2, [c1]: 2, [c2]: 3 } });
    tier2.push({ id: `c_${idCounter++}`, tier: 2, bonus, points: 1, cost: { [c2]: 2, [c3]: 3, [c4]: 3 } });
    tier2.push({ id: `c_${idCounter++}`, tier: 2, bonus, points: 2, cost: { [c1]: 1, [c2]: 4, [c3]: 2 } });
    tier2.push({ id: `c_${idCounter++}`, tier: 2, bonus, points: 2, cost: { [c3]: 5, [c4]: 3 } });
    tier2.push({ id: `c_${idCounter++}`, tier: 2, bonus, points: 2, cost: { [c3]: 5 } });
    tier2.push({ id: `c_${idCounter++}`, tier: 2, bonus, points: 3, cost: { [bonus]: 6 } });

    // Tier 3 (4 per color = 20 cards)
    tier3.push({ id: `c_${idCounter++}`, tier: 3, bonus, points: 3, cost: { [c1]: 3, [c2]: 3, [c3]: 5, [c4]: 3 } });
    tier3.push({ id: `c_${idCounter++}`, tier: 3, bonus, points: 4, cost: { [c4]: 7 } });
    tier3.push({ id: `c_${idCounter++}`, tier: 3, bonus, points: 4, cost: { [bonus]: 3, [c4]: 6, [c3]: 3 } });
    tier3.push({ id: `c_${idCounter++}`, tier: 3, bonus, points: 5, cost: { [bonus]: 3, [c4]: 7 } });
  });

  return {
    1: shuffle(tier1),
    2: shuffle(tier2),
    3: shuffle(tier3)
  };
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
  let suffix = '';
  for (let i = 0; i < 3; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
  return `GEM-${suffix}`;
}

const rooms = new Map();

function getPlayerBonuses(player) {
  const bonuses = { white: 0, blue: 0, green: 0, red: 0, black: 0 };
  for (const card of player.cards) {
    bonuses[card.bonus] = (bonuses[card.bonus] || 0) + 1;
  }
  return bonuses;
}

function getTotalTokens(player) {
  return ALL_TOKENS.reduce((sum, t) => sum + (player.tokens[t] || 0), 0);
}

function initializeMatchState(room) {
  const playerCount = room.players.length;
  const gemSupply = playerCount === 2 ? 4 : playerCount === 3 ? 5 : 7;
  const decks = buildDecks();

  room.players.forEach(p => {
    p.tokens = { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 };
    p.cards = [];
    p.reserved = [];
    p.nobles = [];
    p.points = 0;
    p.surrendered = false;
  });

  room.status = 'playing';
  room.game = {
    bank: {
      white: gemSupply,
      blue: gemSupply,
      green: gemSupply,
      red: gemSupply,
      black: gemSupply,
      gold: 5
    },
    decks,
    board: {
      1: decks[1].splice(0, 4),
      2: decks[2].splice(0, 4),
      3: decks[3].splice(0, 4)
    },
    nobles: shuffle(NOBLES_POOL).slice(0, playerCount + 1),
    turnIndex: 0,
    phase: 'ACTION', // ACTION | DISCARD | NOBLE_CHOICE | GAME_OVER
    pendingNobles: [],
    finalRoundTriggered: false,
    endReason: null,
    log: ['Permainan dimulai! Capai 15 poin prestise untuk memicu ronde terakhir.']
  };
}

function sanitizeRoomForPlayer(room, viewerSessionId) {
  return {
    code: room.code,
    hostSessionId: room.hostSessionId,
    maxPlayers: room.maxPlayers,
    status: room.status,
    players: room.players.map(p => ({
      sessionId: p.sessionId,
      name: p.name,
      avatar: p.avatar,
      ready: p.ready,
      connected: p.connected,
      isHost: p.sessionId === room.hostSessionId,
      tokens: p.tokens,
      cards: p.cards,
      nobles: p.nobles,
      points: p.points,
      surrendered: !!p.surrendered,
      reservedCount: p.reserved.length,
      reserved: p.sessionId === viewerSessionId ? p.reserved : []
    })),
    game: room.game
      ? {
          bank: room.game.bank,
          board: room.game.board,
          deckCounts: {
            1: room.game.decks[1].length,
            2: room.game.decks[2].length,
            3: room.game.decks[3].length
          },
          nobles: room.game.nobles,
          turnIndex: room.game.turnIndex,
          phase: room.game.phase,
          pendingNobles: room.game.pendingNobles,
          finalRoundTriggered: room.game.finalRoundTriggered,
          endReason: room.game.endReason,
          log: room.game.log.slice(-8)
        }
      : null
  };
}

function broadcastRoom(room) {
  for (const p of room.players) {
    if (p.socketId) {
      io.to(p.socketId).emit('room:update', sanitizeRoomForPlayer(room, p.sessionId));
    }
  }
}

function findNextActivePlayerIndex(room, startIdx) {
  const total = room.players.length;
  for (let step = 1; step <= total; step++) {
    const candidate = (startIdx + step) % total;
    if (!room.players[candidate].surrendered) {
      return candidate;
    }
  }
  return -1;
}

function advanceTurnOrCheckEnd(room) {
  const g = room.game;
  const currentPlayer = room.players[g.turnIndex];

  const activePlayers = room.players.filter(p => !p.surrendered);
  if (activePlayers.length <= 1) {
    g.phase = 'GAME_OVER';
    if (activePlayers.length === 1) {
      g.endReason = `${activePlayers[0].name} menang karena pemain lain menyerah!`;
      g.log.push(`🏆 ${g.endReason}`);
    } else {
      g.endReason = 'Permainan berakhir.';
    }
    return;
  }

  // Cek apakah pemain saat ini memicu ronde akhir (>= 15 poin)
  if (!currentPlayer.surrendered && currentPlayer.points >= 15 && !g.finalRoundTriggered) {
    g.finalRoundTriggered = true;
    g.log.push(`🔔 ${currentPlayer.name} mencapai ${currentPlayer.points} poin! Ronde terakhir dimulai.`);
  }

  // Cari indeks pemain aktif pertama & pemain aktif berikutnya
  const firstActiveIndex = room.players.findIndex(p => !p.surrendered);
  const nextIndex = findNextActivePlayerIndex(room, g.turnIndex);

  // Jika ronde akhir sudah terpicu dan giliran kembali ke pemain aktif pertama (atau berputar melewati awal)
  if (g.finalRoundTriggered && (nextIndex === firstActiveIndex || nextIndex <= g.turnIndex)) {
    g.phase = 'GAME_OVER';
    const sorted = [...activePlayers].sort((a, b) => b.points - a.points || a.cards.length - b.cards.length);
    g.endReason = `${sorted[0].name} memenangkan permainan dengan ${sorted[0].points} poin!`;
    g.log.push(`🏆 Permainan selesai! Pemenang: ${sorted[0].name} (${sorted[0].points} poin).`);
  } else {
    g.turnIndex = nextIndex;
    g.phase = 'ACTION';
  }
}

function checkNoblesAfterPurchase(room, player) {
  const bonuses = getPlayerBonuses(player);
  const eligible = room.game.nobles.filter(noble =>
    Object.entries(noble.req).every(([color, amt]) => (bonuses[color] || 0) >= amt)
  );

  if (eligible.length === 1) {
    const noble = eligible[0];
    room.game.nobles = room.game.nobles.filter(n => n.id !== noble.id);
    player.nobles.push(noble);
    player.points += noble.points;
    room.game.log.push(`👑 Bangsawan ${noble.name} mengunjungi ${player.name} (+3 poin)!`);
    advanceTurnOrCheckEnd(room);
  } else if (eligible.length > 1) {
    room.game.phase = 'NOBLE_CHOICE';
    room.game.pendingNobles = eligible;
  } else {
    advanceTurnOrCheckEnd(room);
  }
}

function removePlayerFromRoom(room, sessionId) {
  const idx = room.players.findIndex(p => p.sessionId === sessionId);
  if (idx === -1) return;
  const leaving = room.players[idx];
  room.players.splice(idx, 1);

  if (room.players.length === 0) {
    rooms.delete(room.code);
    return;
  }

  // Pindahkan status Host jika Host keluar
  if (room.hostSessionId === sessionId) {
    room.hostSessionId = room.players[0].sessionId;
    room.players[0].ready = true;
  }

  if (room.status === 'playing' && room.game) {
    room.game.log.push(`🚪 ${leaving.name} keluar dari room.`);
    if (room.players.length < 2) {
      room.game.phase = 'GAME_OVER';
      room.game.endReason = `${room.players[0].name} menang karena lawan meninggalkan room.`;
      room.game.log.push(`🏆 ${room.game.endReason}`);
    } else {
      if (room.game.turnIndex >= room.players.length) {
        room.game.turnIndex = 0;
      }
      if (room.players[room.game.turnIndex]?.surrendered) {
        advanceTurnOrCheckEnd(room);
      }
    }
  }

  broadcastRoom(room);
}

// ================= SOCKET.IO MULTIPLAYER HANDLERS =================
io.on('connection', (socket) => {
  socket.on('room:create', ({ sessionId, playerName, avatar, maxPlayers }, cb) => {
    let code = generateRoomCode();
    while (rooms.has(code)) code = generateRoomCode();

    const player = {
      sessionId,
      socketId: socket.id,
      name: (playerName || 'Merchant').trim().slice(0, 16),
      avatar: avatar || '👑',
      ready: true,
      connected: true,
      tokens: { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 },
      cards: [],
      reserved: [],
      nobles: [],
      points: 0,
      surrendered: false
    };

    const room = {
      code,
      hostSessionId: sessionId,
      maxPlayers: Math.min(4, Math.max(2, Number(maxPlayers) || 4)),
      status: 'lobby',
      players: [player],
      game: null
    };

    rooms.set(code, room);
    socket.join(code);
    socket.data.roomCode = code;
    socket.data.sessionId = sessionId;

    cb?.({ ok: true, code });
    broadcastRoom(room);
  });

  socket.on('room:join', ({ code, sessionId, playerName, avatar }, cb) => {
    const cleanCode = (code || '').trim().toUpperCase();
    const room = rooms.get(cleanCode);
    if (!room) return cb?.({ ok: false, error: 'Kode room tidak ditemukan.' });

    const existing = room.players.find(p => p.sessionId === sessionId);
    if (existing) {
      existing.socketId = socket.id;
      existing.connected = true;
      if (playerName) existing.name = playerName.trim().slice(0, 16);
      if (avatar) existing.avatar = avatar;
      socket.join(cleanCode);
      socket.data.roomCode = cleanCode;
      socket.data.sessionId = sessionId;
      cb?.({ ok: true, code: cleanCode });
      broadcastRoom(room);
      return;
    }

    if (room.status !== 'lobby') {
      return cb?.({ ok: false, error: 'Permainan sudah berlangsung.' });
    }
    if (room.players.length >= room.maxPlayers) {
      return cb?.({ ok: false, error: 'Room sudah penuh.' });
    }

    room.players.push({
      sessionId,
      socketId: socket.id,
      name: (playerName || 'Merchant').trim().slice(0, 16),
      avatar: avatar || '🦁',
      ready: false,
      connected: true,
      tokens: { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 },
      cards: [],
      reserved: [],
      nobles: [],
      points: 0,
      surrendered: false
    });

    socket.join(cleanCode);
    socket.data.roomCode = cleanCode;
    socket.data.sessionId = sessionId;

    cb?.({ ok: true, code: cleanCode });
    broadcastRoom(room);
  });

  socket.on('room:ready', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.status !== 'lobby') return;
    const p = room.players.find(x => x.sessionId === socket.data.sessionId);
    if (p && p.sessionId !== room.hostSessionId) {
      p.ready = !p.ready;
      broadcastRoom(room);
    }
  });

  socket.on('room:start', (cb) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSessionId !== socket.data.sessionId) return;
    if (room.players.length < 2) {
      return cb?.({ ok: false, error: 'Minimal 2 pemain untuk memulai.' });
    }
    const allReady = room.players.every(p => p.sessionId === room.hostSessionId || p.ready);
    if (!allReady) {
      return cb?.({ ok: false, error: 'Semua anggota party harus menekan Ready terlebih dahulu.' });
    }

    initializeMatchState(room);
    cb?.({ ok: true });
    broadcastRoom(room);
  });

  // Rematch / Ulang Game Baru di Room yang Sama (Khusus Host)
  socket.on('room:restart', (cb) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSessionId !== socket.data.sessionId) {
      return cb?.({ ok: false, error: 'Hanya Host yang dapat memulai ulang pertandingan.' });
    }
    if (room.players.length < 2) {
      return cb?.({ ok: false, error: 'Minimal 2 pemain untuk bermain lagi.' });
    }
    initializeMatchState(room);
    cb?.({ ok: true });
    broadcastRoom(room);
  });

  // Akhiri Pertandingan Paksa (Khusus Host)
  socket.on('game:forceEnd', (cb) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || !room.game || room.hostSessionId !== socket.data.sessionId) {
      return cb?.({ ok: false, error: 'Hanya Host yang dapat mengakhiri pertandingan.' });
    }
    room.game.phase = 'GAME_OVER';
    room.game.endReason = 'Pertandingan diakhiri oleh Host (Room Master).';
    room.game.log.push('🛑 Host mengakhiri pertandingan.');
    cb?.({ ok: true });
    broadcastRoom(room);
  });

  // Surrender / Menyerah
  socket.on('game:surrender', (cb) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || !room.game || room.game.phase === 'GAME_OVER') return;
    const player = room.players.find(p => p.sessionId === socket.data.sessionId);
    if (!player || player.surrendered) return;

    player.surrendered = true;
    // Kembalikan semua koin pemain yang menyerah ke bank agar tidak mati di tangan
    for (const c of ALL_TOKENS) {
      room.game.bank[c] += player.tokens[c];
      player.tokens[c] = 0;
    }
    room.game.log.push(`🏳️ ${player.name} menyerah (Surrender)!`);

    const activePlayers = room.players.filter(p => !p.surrendered);
    if (activePlayers.length <= 1) {
      room.game.phase = 'GAME_OVER';
      room.game.endReason = activePlayers.length === 1
        ? `${activePlayers[0].name} menang karena lawan menyerah!`
        : 'Semua pemain menyerah.';
      room.game.log.push(`🏆 ${room.game.endReason}`);
    } else if (room.players[room.game.turnIndex]?.sessionId === player.sessionId) {
      advanceTurnOrCheckEnd(room);
    }

    cb?.({ ok: true });
    broadcastRoom(room);
  });

  // Keluar dari Room
  socket.on('room:leave', (cb) => {
    const code = socket.data.roomCode;
    const sid = socket.data.sessionId;
    const room = rooms.get(code);
    if (room) {
      socket.leave(code);
      socket.data.roomCode = null;
      removePlayerFromRoom(room, sid);
    }
    cb?.({ ok: true });
  });

  socket.on('room:emote', ({ emote }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room) return;
    io.to(room.code).emit('room:emoteBroadcast', {
      sessionId: socket.data.sessionId,
      emote
    });
  });

  // ================= GAMEPLAY ACTIONS =================
  socket.on('game:takeGems', ({ selection }, cb) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.status !== 'playing') return;
    const g = room.game;
    const activePlayer = room.players[g.turnIndex];
    if (activePlayer.sessionId !== socket.data.sessionId || g.phase !== 'ACTION') {
      return cb?.({ ok: false, error: 'Bukan giliran Anda.' });
    }

    const picked = Object.entries(selection || {}).filter(([, count]) => count > 0);
    if (picked.length === 0) return cb?.({ ok: false, error: 'Pilih token terlebih dahulu.' });

    for (const [color] of picked) {
      if (!GEMS.includes(color)) return cb?.({ ok: false, error: 'Token emas tidak bisa diambil langsung.' });
    }

    if (picked.length === 1 && picked[0][1] === 2) {
      const [color] = picked[0];
      if (g.bank[color] < 4) {
        return cb?.({ ok: false, error: 'Stok bank minimal harus 4 untuk mengambil 2 token kembar.' });
      }
      g.bank[color] -= 2;
      activePlayer.tokens[color] += 2;
      g.log.push(`${activePlayer.name} mengambil 2 token ${color}.`);
    } else if (picked.length >= 1 && picked.length <= 3 && picked.every(([, cnt]) => cnt === 1)) {
      const availableColors = GEMS.filter(c => g.bank[c] > 0).length;
      if (picked.length < Math.min(3, availableColors)) {
        return cb?.({ ok: false, error: `Anda harus mengambil ${Math.min(3, availableColors)} warna berbeda.` });
      }
      for (const [color] of picked) {
        if (g.bank[color] < 1) return cb?.({ ok: false, error: `Stok ${color} habis.` });
      }
      for (const [color] of picked) {
        g.bank[color] -= 1;
        activePlayer.tokens[color] += 1;
      }
      g.log.push(`${activePlayer.name} mengambil ${picked.map(([c]) => c).join(', ')}.`);
    } else {
      return cb?.({ ok: false, error: 'Kombinasi token tidak sah.' });
    }

    if (getTotalTokens(activePlayer) > 10) {
      g.phase = 'DISCARD';
    } else {
      advanceTurnOrCheckEnd(room);
    }

    cb?.({ ok: true });
    broadcastRoom(room);
  });

  socket.on('game:discardGems', ({ discard }, cb) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.game?.phase !== 'DISCARD') return;
    const activePlayer = room.players[room.game.turnIndex];
    if (activePlayer.sessionId !== socket.data.sessionId) return;

    const totalBefore = getTotalTokens(activePlayer);
    const excess = totalBefore - 10;
    let returned = 0;

    for (const [color, count] of Object.entries(discard || {})) {
      if (count > 0) {
        if ((activePlayer.tokens[color] || 0) < count) {
          return cb?.({ ok: false, error: 'Jumlah token tidak mencukupi.' });
        }
        returned += count;
      }
    }

    if (returned !== excess) {
      return cb?.({ ok: false, error: `Kembalikan tepat ${excess} token.` });
    }

    for (const [color, count] of Object.entries(discard)) {
      if (count > 0) {
        activePlayer.tokens[color] -= count;
        room.game.bank[color] += count;
      }
    }

    room.game.log.push(`${activePlayer.name} mengembalikan ${excess} token berlebih.`);
    advanceTurnOrCheckEnd(room);
    cb?.({ ok: true });
    broadcastRoom(room);
  });

  socket.on('game:reserveCard', ({ source, tier, cardId }, cb) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.game?.phase !== 'ACTION') return;
    const g = room.game;
    const activePlayer = room.players[g.turnIndex];
    if (activePlayer.sessionId !== socket.data.sessionId) return;

    if (activePlayer.reserved.length >= 3) {
      return cb?.({ ok: false, error: 'Maksimal 3 kartu booking.' });
    }

    let reservedCard = null;
    if (source === 'board') {
      const idx = g.board[tier]?.findIndex(c => c.id === cardId);
      if (idx === -1 || idx === undefined) return cb?.({ ok: false, error: 'Kartu tidak ditemukan.' });
      reservedCard = g.board[tier][idx];
      const replacement = g.decks[tier].shift();
      if (replacement) g.board[tier][idx] = replacement;
      else g.board[tier].splice(idx, 1);
    } else if (source === 'deck') {
      if (!g.decks[tier] || g.decks[tier].length === 0) {
        return cb?.({ ok: false, error: 'Dek kartu kosong.' });
      }
      reservedCard = g.decks[tier].shift();
    }

    activePlayer.reserved.push(reservedCard);
    if (g.bank.gold > 0) {
      g.bank.gold -= 1;
      activePlayer.tokens.gold += 1;
    }

    g.log.push(`${activePlayer.name} mem-booking kartu Tier ${tier}.`);

    if (getTotalTokens(activePlayer) > 10) {
      g.phase = 'DISCARD';
    } else {
      advanceTurnOrCheckEnd(room);
    }

    cb?.({ ok: true });
    broadcastRoom(room);
  });

  socket.on('game:buyCard', ({ source, tier, cardId }, cb) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.game?.phase !== 'ACTION') return;
    const g = room.game;
    const activePlayer = room.players[g.turnIndex];
    if (activePlayer.sessionId !== socket.data.sessionId) return;

    let card = null;
    let boardIdx = -1;
    let resIdx = -1;

    if (source === 'board') {
      boardIdx = g.board[tier]?.findIndex(c => c.id === cardId);
      if (boardIdx === -1 || boardIdx === undefined) return cb?.({ ok: false, error: 'Kartu tidak tersedia.' });
      card = g.board[tier][boardIdx];
    } else if (source === 'reserved') {
      resIdx = activePlayer.reserved.findIndex(c => c.id === cardId);
      if (resIdx === -1) return cb?.({ ok: false, error: 'Kartu booking tidak ditemukan.' });
      card = activePlayer.reserved[resIdx];
    }

    const bonuses = getPlayerBonuses(activePlayer);
    const payment = { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 };
    let goldNeeded = 0;

    for (const color of GEMS) {
      const rawCost = card.cost[color] || 0;
      const effectiveCost = Math.max(0, rawCost - (bonuses[color] || 0));
      if (activePlayer.tokens[color] >= effectiveCost) {
        payment[color] = effectiveCost;
      } else {
        payment[color] = activePlayer.tokens[color];
        goldNeeded += effectiveCost - activePlayer.tokens[color];
      }
    }

    if (goldNeeded > activePlayer.tokens.gold) {
      return cb?.({ ok: false, error: 'Token permata Anda belum mencukupi untuk membeli kartu ini.' });
    }
    payment.gold = goldNeeded;

    for (const color of ALL_TOKENS) {
      activePlayer.tokens[color] -= payment[color];
      g.bank[color] += payment[color];
    }

    if (source === 'board') {
      const replacement = g.decks[tier].shift();
      if (replacement) g.board[tier][boardIdx] = replacement;
      else g.board[tier].splice(boardIdx, 1);
    } else {
      activePlayer.reserved.splice(resIdx, 1);
    }

    activePlayer.cards.push(card);
    activePlayer.points += card.points;
    g.log.push(`${activePlayer.name} membeli kartu ${card.bonus.toUpperCase()} (${card.points} poin).`);

    checkNoblesAfterPurchase(room, activePlayer);
    cb?.({ ok: true });
    broadcastRoom(room);
  });

  socket.on('game:chooseNoble', ({ nobleId }, cb) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.game?.phase !== 'NOBLE_CHOICE') return;
    const activePlayer = room.players[room.game.turnIndex];
    if (activePlayer.sessionId !== socket.data.sessionId) return;

    const noble = room.game.pendingNobles.find(n => n.id === nobleId);
    if (!noble) return;

    room.game.nobles = room.game.nobles.filter(n => n.id !== noble.id);
    activePlayer.nobles.push(noble);
    activePlayer.points += noble.points;
    room.game.pendingNobles = [];
    room.game.log.push(`👑 Bangsawan ${noble.name} mengunjungi ${activePlayer.name} (+3 poin)!`);

    advanceTurnOrCheckEnd(room);
    cb?.({ ok: true });
    broadcastRoom(room);
  });

  socket.on('disconnect', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room) return;
    const p = room.players.find(x => x.sessionId === socket.data.sessionId);
    if (p) {
      p.connected = false;
      broadcastRoom(room);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Splendor Online Server aktif di http://localhost:${PORT}`);
});
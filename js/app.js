import { DICE_CATALOG, DICE_THEMES } from './dice-geometry.js';
import { simulateDiceRoll } from './physics.js';
import { DiceScene } from './scene.js';
import { RoomNetwork, generateRoomCode, sanitizeRoomCode } from './network.js';
import { SoundEngine } from './audio.js';

// Crisp geometric SVG silhouettes for each polyhedral die button
const DIE_ICONS = {
  d4: `<svg viewBox="0 0 36 36" fill="none"><polygon points="18,4 32,29 4,29" stroke="currentColor" stroke-width="2" fill="rgba(240,196,92,0.1)"/><line x1="18" y1="4" x2="18" y2="29" stroke="currentColor" stroke-width="1.2" opacity="0.45"/></svg>`,
  d6: `<svg viewBox="0 0 36 36" fill="none"><rect x="6" y="6" width="24" height="24" rx="4" stroke="currentColor" stroke-width="2" fill="rgba(240,196,92,0.1)"/><circle cx="13" cy="13" r="1.8" fill="currentColor"/><circle cx="23" cy="23" r="1.8" fill="currentColor"/><circle cx="18" cy="18" r="1.8" fill="currentColor"/></svg>`,
  d8: `<svg viewBox="0 0 36 36" fill="none"><polygon points="18,3 32,18 18,33 4,18" stroke="currentColor" stroke-width="2" fill="rgba(240,196,92,0.1)"/><line x1="4" y1="18" x2="32" y2="18" stroke="currentColor" stroke-width="1.3" opacity="0.5"/><line x1="18" y1="3" x2="18" y2="33" stroke="currentColor" stroke-width="1.3" opacity="0.4"/></svg>`,
  d10: `<svg viewBox="0 0 36 36" fill="none"><polygon points="18,3 31,15 26,28 18,33 10,28 5,15" stroke="currentColor" stroke-width="2" fill="rgba(240,196,92,0.1)"/><polyline points="5,15 18,22 31,15" stroke="currentColor" stroke-width="1.3" opacity="0.55"/><line x1="18" y1="3" x2="18" y2="33" stroke="currentColor" stroke-width="1.2" opacity="0.4"/></svg>`,
  d12: `<svg viewBox="0 0 36 36" fill="none"><polygon points="18,3 31,12 27,29 9,29 5,12" stroke="currentColor" stroke-width="2" fill="rgba(240,196,92,0.1)"/><polygon points="18,10 25,15 22,23 14,23 11,15" stroke="currentColor" stroke-width="1.3" opacity="0.55"/></svg>`,
  d20: `<svg viewBox="0 0 36 36" fill="none"><polygon points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5" stroke="currentColor" stroke-width="2" fill="rgba(240,196,92,0.12)"/><polygon points="18,8 27,24 9,24" stroke="currentColor" stroke-width="1.4" opacity="0.7"/></svg>`,
  d100: `<svg viewBox="0 0 36 36" fill="none"><polygon points="18,4 31,16 18,32 5,16" stroke="currentColor" stroke-width="2" fill="rgba(240,196,92,0.1)"/><text x="18" y="21" text-anchor="middle" fill="currentColor" font-size="10.5" font-weight="800" font-family="system-ui, sans-serif">%</text></svg>`,
};

// State
const savedName = localStorage.getItem('dice3d_name') || `Player ${Math.floor(10 + Math.random() * 89)}`;
const savedTheme = localStorage.getItem('dice3d_theme') || 'obsidian';

const state = {
  playerName: savedName,
  theme: DICE_THEMES[savedTheme] ? savedTheme : 'obsidian',
  pool: { d20: 1 }, // Active selection
  lastPool: { d20: 1 },
  modifier: 0,
  instantMode: false,
  secretRoll: false,
  history: [], // newest first, capped at 40
  unreadHistory: 0,
  isRolling: false,
  activeRollId: null,
};

// DOM References
const canvasContainer = document.getElementById('canvas-container');
const flickCanvas = document.getElementById('flick-overlay');
const flickCtx = flickCanvas.getContext('2d');
const fxVignette = document.getElementById('fx-vignette');

const diceButtonsEl = document.getElementById('dice-buttons');
const rollBtn = document.getElementById('roll-btn');
const rollBtnLabel = document.getElementById('roll-btn-label');
const rollBtnSub = document.getElementById('roll-btn-sub');
const clearPoolBtn = document.getElementById('clear-pool-btn');
const instantModeChk = document.getElementById('instant-mode-chk');
const secretRollChk = document.getElementById('secret-roll-chk');
const modMinusBtn = document.getElementById('mod-minus');
const modPlusBtn = document.getElementById('mod-plus');
const modValueEl = document.getElementById('mod-value');
const arenaHint = document.getElementById('arena-hint');

const resultBanner = document.getElementById('result-banner');
const resultPlayerDot = document.getElementById('result-player-dot');
const resultWho = document.getElementById('result-who');
const resultFormula = document.getElementById('result-formula');
const resultSecretBadge = document.getElementById('result-secret-badge');
const resultTotal = document.getElementById('result-total');
const resultCritTag = document.getElementById('result-crit-tag');
const resultChips = document.getElementById('result-chips');

const roomPillBtn = document.getElementById('room-pill-btn');
const statusDot = document.getElementById('status-dot');
const roomPillText = document.getElementById('room-pill-text');
const roomPillBadge = document.getElementById('room-pill-badge');

const themeBtn = document.getElementById('theme-btn');
const themeBtnDot = document.getElementById('theme-btn-dot');
const themePopover = document.getElementById('theme-popover');
const themeGrid = document.getElementById('theme-grid');

const soundBtn = document.getElementById('sound-btn');
const soundOnIcon = document.getElementById('sound-on-icon');
const soundOffIcon = document.getElementById('sound-off-icon');

const historyPanel = document.getElementById('history-panel');
const historyToggleBtn = document.getElementById('history-toggle-btn');
const historyCountBadge = document.getElementById('history-count-badge');
const closeHistoryBtn = document.getElementById('close-history-btn');
const panelRoomSubtitle = document.getElementById('panel-room-subtitle');
const panelConnectBtn = document.getElementById('panel-connect-btn');
const playersListEl = document.getElementById('players-list');
const historyListEl = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history-btn');

const roomModalBackdrop = document.getElementById('room-modal-backdrop');
const closeModalBtn = document.getElementById('close-modal-btn');
const playerNameInput = document.getElementById('player-name-input');
const modalDisconnectedView = document.getElementById('modal-disconnected-view');
const modalConnectedView = document.getElementById('modal-connected-view');
const createRoomBtn = document.getElementById('create-room-btn');
const joinCodeInput = document.getElementById('join-code-input');
const joinRoomBtn = document.getElementById('join-room-btn');
const activeRoomCodeEl = document.getElementById('active-room-code');
const modalConnStatus = document.getElementById('modal-conn-status');
const qrContainer = document.getElementById('qr-container');
const copyCodeBtn = document.getElementById('copy-code-btn');
const copyLinkBtn = document.getElementById('copy-link-btn');
const localhostTip = document.getElementById('localhost-tip');
const modalPeersList = document.getElementById('modal-peers-list');
const leaveRoomBtn = document.getElementById('leave-room-btn');
const toastContainer = document.getElementById('toast-container');

// Start collapsed on tablet/mobile screens so the 3D tray gets full viewport
if (window.innerWidth <= 960) {
  historyPanel.classList.add('collapsed');
}

// Initialize 3D Scene & Audio
const diceScene = new DiceScene(canvasContainer);
const soundEngine = new SoundEngine();

// Initialize Room Networking
const network = new RoomNetwork({
  onStatusChange: (status, code) => updateConnectionUI(status, code),
  onPeersChange: (peers) => renderPeers(peers),
  onRollReceived: (roll) => handleIncomingRoll(roll),
  onHistorySync: (syncedHistory) => handleHistorySync(syncedHistory),
  getHistoryForSync: () =>
    state.history
      .filter((r) => !r.isSecret)
      .slice(0, 15)
      .map((r, idx) => ({
        ...r,
        // Only include final resting frame for the most recent public roll to keep sync compact
        frames: idx === 0 && r.frames?.length ? [r.frames[r.frames.length - 1]] : [],
        impacts: [],
      })),
});
network.setProfile(state.playerName, state.theme);

// ==================== HELPERS ====================

function showToast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  toastContainer.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s';
    setTimeout(() => el.remove(), 260);
  }, 2400);
}

function getPoolEntries(poolObj = state.pool) {
  const entries = [];
  for (const item of DICE_CATALOG) {
    const count = poolObj[item.type] || 0;
    if (count > 0) entries.push({ type: item.type, count });
  }
  return entries;
}

function getTotalPhysicalDice(poolObj = state.pool) {
  let n = 0;
  for (const [t, c] of Object.entries(poolObj)) {
    n += t === 'd100' ? c * 2 : c;
  }
  return n;
}

function formatFormula(poolEntries, modifier = 0) {
  const parts = poolEntries.map((e) => `${e.count}${e.type}`);
  let str = parts.join(' + ') || '1d20';
  if (modifier > 0) str += ` + ${modifier}`;
  else if (modifier < 0) str += ` − ${Math.abs(modifier)}`;
  return str;
}

function formatShortRollLabel(poolEntries, modifier = 0) {
  if (poolEntries.length <= 3) {
    return formatFormula(poolEntries, modifier);
  }
  const totalCount = poolEntries.reduce((sum, e) => sum + e.count, 0);
  let str = `${totalCount} dice`;
  if (modifier > 0) str += ` + ${modifier}`;
  else if (modifier < 0) str += ` − ${Math.abs(modifier)}`;
  return str;
}

function formatRelativeTime(ts) {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 10) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const m = Math.floor(diffSec / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}

function getShareUrl(code) {
  const url = new URL(window.location.href);
  url.searchParams.set('room', code);
  return url.toString();
}

function updateUrlRoom(code) {
  try {
    const url = new URL(window.location.href);
    if (code) url.searchParams.set('room', code);
    else url.searchParams.delete('room');
    window.history.replaceState({}, '', url.toString());
  } catch {
    // ignore on restricted origins
  }
}

function renderQrCode(text) {
  qrContainer.innerHTML = '';
  if (typeof window.qrcode !== 'function') {
    qrContainer.textContent = 'QR';
    return;
  }
  try {
    const qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    qrContainer.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  } catch {
    qrContainer.textContent = 'QR';
  }
}

// ==================== DICE POOL & ROLLING ====================

function renderDiceButtons() {
  diceButtonsEl.innerHTML = '';

  for (const die of DICE_CATALOG) {
    const count = state.pool[die.type] || 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `die-btn${count > 0 ? ' selected' : ''}`;
    btn.dataset.type = die.type;
    btn.title = state.instantMode
      ? `Click to throw 1${die.label}`
      : `Click to add ${die.label} (right-click to remove)`;

    btn.innerHTML = `
      ${DIE_ICONS[die.type] || DIE_ICONS.d6}
      <span class="die-btn-label">${die.label}</span>
      ${count > 0 ? `<span class="die-count-badge">${count}</span>` : ''}
    `;

    if (count > 0) {
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.className = 'die-minus-btn';
      minus.textContent = '−';
      minus.title = `Remove one ${die.label}`;
      minus.addEventListener('click', (e) => {
        e.stopPropagation();
        adjustPool(die.type, -1);
      });
      btn.appendChild(minus);
    }

    btn.addEventListener('click', () => {
      soundEngine.unlock();
      if (state.instantMode) {
        triggerLocalRoll([{ type: die.type, count: 1 }]);
      } else {
        adjustPool(die.type, 1);
      }
    });

    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      adjustPool(die.type, -1);
    });

    diceButtonsEl.appendChild(btn);
  }

  const entries = getPoolEntries();
  const hasPool = entries.length > 0;
  clearPoolBtn.classList.toggle('hidden', !hasPool);

  const displayEntries = hasPool ? entries : getPoolEntries(state.lastPool);
  rollBtnSub.textContent = formatShortRollLabel(displayEntries, state.modifier);

  modValueEl.textContent =
    state.modifier >= 0 ? `+${state.modifier}` : `−${Math.abs(state.modifier)}`;
}

function adjustPool(type, delta) {
  const cur = state.pool[type] || 0;
  if (delta > 0) {
    const addPhysical = type === 'd100' ? 2 : 1;
    if (getTotalPhysicalDice() + addPhysical > 20) {
      showToast('Maximum 20 dice per throw');
      return;
    }
  }
  const next = Math.max(0, cur + delta);
  if (next === 0) delete state.pool[type];
  else state.pool[type] = next;
  soundEngine.playTick(delta > 0 ? 1.05 : 0.84);
  renderDiceButtons();
}

function triggerLocalRoll(customEntries = null, throwVector = null) {
  soundEngine.unlock();

  let entries = customEntries || getPoolEntries(state.pool);
  if (entries.length === 0) {
    entries = getPoolEntries(state.lastPool);
    if (entries.length === 0) entries = [{ type: 'd20', count: 1 }];
  } else if (!customEntries) {
    state.lastPool = { ...state.pool };
  }

  const sim = simulateDiceRoll(entries, {
    modifier: state.modifier,
    throwVector,
  });
  if (!sim) return;

  const rollPayload = {
    rollId: 'r_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7),
    senderId: network.clientId,
    senderName: state.playerName,
    theme: state.theme,
    formula: formatFormula(entries, state.modifier),
    isSecret: state.secretRoll,
    timestamp: Date.now(),
    ...sim,
  };

  // Broadcast live to connected devices UNLESS Secret Roll (DM mode) is enabled
  if (!state.secretRoll) {
    network.broadcastRoll(rollPayload);
  }

  // Play locally
  executeRollPlayback(rollPayload, { isLocal: true, addToHistory: true });
}

function handleIncomingRoll(rollPayload) {
  executeRollPlayback(rollPayload, { isLocal: false, addToHistory: true });
}

function executeRollPlayback(rollPayload, { isLocal = false, addToHistory = true, instant = false } = {}) {
  arenaHint.style.opacity = '0';
  state.isRolling = true;
  state.activeRollId = rollPayload.rollId;
  resultBanner.classList.add('hidden');

  if (!instant) {
    soundEngine.playThrowWhoosh();
  }

  diceScene.playRoll(rollPayload, {
    instant,
    onImpact: (imp) => {
      soundEngine.playImpact(imp.k, imp.v);
    },
    onComplete: () => {
      if (state.activeRollId !== rollPayload.rollId) return;
      state.isRolling = false;
      showResultBanner(rollPayload, isLocal);

      if (addToHistory) {
        prependHistory(rollPayload);
      }

      if (!instant) {
        const d20CritIndices = [];
        const d20FumbleIndices = [];
        (rollPayload.dice || []).forEach((d, idx) => {
          if (d.displayType === 'd20' && d.value === 20) d20CritIndices.push(idx);
          else if (d.displayType === 'd20' && d.value === 1) d20FumbleIndices.push(idx);
        });

        if (d20CritIndices.length > 0) {
          diceScene.triggerSpecialEffect('crit', d20CritIndices);
          triggerScreenVignette('crit');
          soundEngine.playCritChime();
        }
        if (d20FumbleIndices.length > 0) {
          diceScene.triggerSpecialEffect('fumble', d20FumbleIndices);
          if (d20CritIndices.length === 0) {
            triggerScreenVignette('fumble');
            soundEngine.playFumbleSound();
          }
        }
      }
    },
  });
}

function triggerScreenVignette(kind) {
  if (!fxVignette) return;
  fxVignette.classList.remove('crit-flash', 'fumble-flash');
  // Force reflow so rapid consecutive Nat 20 / Nat 1 rolls replay the flash cleanly
  void fxVignette.offsetWidth;
  fxVignette.classList.add(kind === 'crit' ? 'crit-flash' : 'fumble-flash');
}

function showResultBanner(roll, isLocal) {
  const theme = DICE_THEMES[roll.theme] || DICE_THEMES.obsidian;
  resultPlayerDot.style.background = theme.swatch;
  resultPlayerDot.style.borderColor = theme.accent;
  resultWho.textContent =
    isLocal || roll.senderId === network.clientId
      ? 'You rolled'
      : `${roll.senderName || 'Player'} rolled`;
  resultFormula.textContent = roll.formula || '';
  resultTotal.textContent = String(roll.total);

  const hasD20Crit = roll.results?.some((r) => r.type === 'd20' && r.value === 20);
  const hasD20Fumble = roll.results?.some((r) => r.type === 'd20' && r.value === 1);
  const hasOtherCrit = !hasD20Crit && roll.results?.some((r) => r.isCrit);

  resultBanner.classList.remove('hidden', 'crit', 'fumble', 'secret-only');
  resultCritTag.classList.add('hidden');
  resultCritTag.classList.remove('fumble');
  resultSecretBadge.classList.toggle('hidden', !roll.isSecret);
  if (roll.isSecret) {
    resultBanner.classList.add('secret-only');
  }

  if (hasD20Crit) {
    resultBanner.classList.add('crit');
    resultCritTag.textContent = '✦ NAT 20 CRITICAL!';
    resultCritTag.classList.remove('hidden');
  } else if (hasD20Fumble) {
    resultBanner.classList.add('fumble');
    resultCritTag.textContent = '💀 CRITICAL FAIL • NAT 1';
    resultCritTag.classList.add('fumble');
    resultCritTag.classList.remove('hidden');
  } else if (hasOtherCrit) {
    resultBanner.classList.add('crit');
    resultCritTag.textContent = '✦ PERFECT 100!';
    resultCritTag.classList.remove('hidden');
  }

  resultChips.innerHTML = '';
  for (const r of roll.results || []) {
    const chip = document.createElement('span');
    chip.className = `die-chip${r.isCrit ? ' crit' : ''}${r.isFumble ? ' fumble' : ''}`;
    chip.innerHTML = `<span class="chip-type">${r.type}</span><span>${r.value}</span>`;
    resultChips.appendChild(chip);
  }
  if (roll.modifier) {
    const modChip = document.createElement('span');
    modChip.className = 'die-chip mod';
    modChip.textContent = roll.modifier > 0 ? `+${roll.modifier}` : `−${Math.abs(roll.modifier)}`;
    resultChips.appendChild(modChip);
  }
}

// ==================== HISTORY & PEERS ====================

function prependHistory(roll) {
  if (state.history.some((h) => h.rollId === roll.rollId)) return;
  state.history.unshift(roll);
  if (state.history.length > 40) state.history.pop();

  if (historyPanel.classList.contains('collapsed')) {
    state.unreadHistory++;
    historyCountBadge.textContent = String(state.unreadHistory);
    historyCountBadge.classList.remove('hidden');
  }

  renderHistory();
}

function handleHistorySync(synced) {
  if (!Array.isArray(synced) || synced.length === 0) return;
  let added = 0;
  for (let i = synced.length - 1; i >= 0; i--) {
    const r = synced[i];
    if (!state.history.some((h) => h.rollId === r.rollId)) {
      state.history.unshift(r);
      added++;
    }
  }
  state.history.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  if (state.history.length > 40) state.history.length = 40;

  if (added > 0) {
    renderHistory();
    // Show the latest room roll resting on the tray if we haven't rolled yet
    const latest = state.history[0];
    if (latest && latest.frames?.length && !state.activeRollId) {
      executeRollPlayback(latest, { isLocal: false, addToHistory: false, instant: true });
    }
    showToast(`Synced ${added} recent roll${added === 1 ? '' : 's'} from room`);
  }
}

function renderHistory() {
  if (state.history.length === 0) {
    historyListEl.innerHTML = `
      <div class="empty-history">
        <div class="empty-icon">🎲</div>
        <p>No rolls yet.<br/>Throw any dice to start!</p>
      </div>
    `;
    return;
  }

  historyListEl.innerHTML = '';
  for (const r of state.history) {
    const theme = DICE_THEMES[r.theme] || DICE_THEMES.obsidian;
    const hasCrit = r.results?.some((x) => x.isCrit);
    const isMe = r.senderId === network.clientId;

    const card = document.createElement('div');
    card.className = `history-item${hasCrit ? ' crit' : ''}${r.isSecret ? ' secret' : ''}`;

    const chipsHtml = (r.results || [])
      .map(
        (res) =>
          `<span class="die-chip${res.isCrit ? ' crit' : ''}${res.isFumble ? ' fumble' : ''}">
            <span class="chip-type">${res.type}</span>${res.value}
          </span>`
      )
      .join('');
    const modHtml = r.modifier
      ? `<span class="die-chip mod">${r.modifier > 0 ? `+${r.modifier}` : `−${Math.abs(r.modifier)}`}</span>`
      : '';

    card.innerHTML = `
      <div class="history-item-top">
        <div class="history-who">
          <span class="player-mini-dot" style="background:${theme.swatch};border-color:${theme.accent}"></span>
          <span class="history-who-name">${escapeHtml(r.senderName || 'Player')}${isMe ? ' (You)' : ''}</span>
          ${r.isSecret ? '<span class="secret-pill">Secret</span>' : ''}
        </div>
        <span class="history-time">${formatRelativeTime(r.timestamp || Date.now())}</span>
      </div>
      <div class="history-item-mid">
        <div class="history-chips">${chipsHtml}${modHtml}</div>
        <div class="history-total">${r.total}</div>
      </div>
      <div class="history-replay-row">
        <span>${escapeHtml(r.formula || '')}</span>
        ${r.frames && r.frames.length > 1 ? '<button type="button" class="replay-btn">Replay 3D</button>' : ''}
      </div>
    `;

    const replayBtn = card.querySelector('.replay-btn');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        soundEngine.unlock();
        executeRollPlayback(r, { isLocal: isMe, addToHistory: false, instant: false });
      });
    }

    historyListEl.appendChild(card);
  }
}

function renderPeers(peers) {
  const buildChips = (container) => {
    container.innerHTML = '';
    for (const p of peers) {
      const theme = DICE_THEMES[p.theme] || DICE_THEMES.obsidian;
      const el = document.createElement('span');
      el.className = `player-chip${p.isSelf ? ' self' : ''}`;
      el.innerHTML = `<span class="player-mini-dot" style="background:${theme.swatch};border-color:${theme.accent}"></span><span>${escapeHtml(p.name)}${p.isSelf ? ' (You)' : ''}</span>`;
      container.appendChild(el);
    }
  };

  buildChips(playersListEl);
  buildChips(modalPeersList);

  if (network.roomCode) {
    roomPillBadge.textContent = String(peers.length);
    roomPillBadge.classList.remove('hidden');
  } else {
    roomPillBadge.classList.add('hidden');
  }
}

function updateConnectionUI(status, code) {
  statusDot.className = `status-dot ${status}`;

  if (status === 'solo' || !code) {
    roomPillText.textContent = 'Connect Devices';
    roomPillBadge.classList.add('hidden');
    panelRoomSubtitle.textContent = 'Solo session';
    modalDisconnectedView.classList.remove('hidden');
    modalConnectedView.classList.add('hidden');
    updateUrlRoom(null);
    return;
  }

  modalDisconnectedView.classList.add('hidden');
  modalConnectedView.classList.remove('hidden');
  activeRoomCodeEl.textContent = code;
  updateUrlRoom(code);

  const shareUrl = getShareUrl(code);
  renderQrCode(shareUrl);

  const isLocalHost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.protocol === 'file:';
  localhostTip.classList.toggle('hidden', !isLocalHost);

  if (status === 'online') {
    roomPillText.textContent = `Room ${code}`;
    panelRoomSubtitle.textContent = `Room ${code} • Live over internet`;
    modalConnStatus.innerHTML = `<span class="status-dot online"></span><span>Live over internet</span>`;
  } else if (status === 'connecting') {
    roomPillText.textContent = `Room ${code}…`;
    panelRoomSubtitle.textContent = `Room ${code} • Connecting…`;
    modalConnStatus.innerHTML = `<span class="status-dot connecting"></span><span>Connecting to live relay…</span>`;
  } else {
    roomPillText.textContent = `Room ${code} (Local)`;
    panelRoomSubtitle.textContent = `Room ${code} • Local tab sync`;
    modalConnStatus.innerHTML = `<span class="status-dot local-only"></span><span>Local browser-tab sync (offline relay)</span>`;
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return map[ch];
  });
}

// ==================== THEME PICKER ====================

function renderThemePicker() {
  const active = DICE_THEMES[state.theme] || DICE_THEMES.obsidian;
  themeBtnDot.style.background = active.swatch;
  themeBtnDot.style.borderColor = active.accent;

  themeGrid.innerHTML = '';
  for (const t of Object.values(DICE_THEMES)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `theme-option${t.id === state.theme ? ' active' : ''}`;
    btn.innerHTML = `
      <span class="theme-swatch" style="background:${t.swatch}; border-color:${t.accent}"></span>
      <span>${t.name}</span>
    `;
    btn.addEventListener('click', () => {
      state.theme = t.id;
      localStorage.setItem('dice3d_theme', t.id);
      network.setProfile(state.playerName, state.theme);
      renderThemePicker();
      themePopover.classList.add('hidden');
      showToast(`Dice style: ${t.name}`);
    });
    themeGrid.appendChild(btn);
  }
}

// ==================== DRAG & FLICK TO THROW ====================

let dragState = null;

function resizeFlickCanvas() {
  const rect = canvasContainer.getBoundingClientRect();
  flickCanvas.width = rect.width;
  flickCanvas.height = rect.height;
}
window.addEventListener('resize', resizeFlickCanvas);
resizeFlickCanvas();

function drawFlickArrow(x1, y1, x2, y2) {
  flickCtx.clearRect(0, 0, flickCanvas.width, flickCanvas.height);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 16) return;

  flickCtx.save();
  const grad = flickCtx.createLinearGradient(x1, y1, x2, y2);
  grad.addColorStop(0, 'rgba(240, 196, 92, 0.15)');
  grad.addColorStop(1, 'rgba(248, 212, 116, 0.92)');

  flickCtx.strokeStyle = grad;
  flickCtx.lineWidth = 4;
  flickCtx.lineCap = 'round';
  flickCtx.beginPath();
  flickCtx.moveTo(x1, y1);
  flickCtx.lineTo(x2, y2);
  flickCtx.stroke();

  // Arrowhead
  const angle = Math.atan2(dy, dx);
  const headLen = 14;
  flickCtx.fillStyle = 'rgba(248, 212, 116, 0.95)';
  flickCtx.beginPath();
  flickCtx.moveTo(x2, y2);
  flickCtx.lineTo(x2 - headLen * Math.cos(angle - 0.45), y2 - headLen * Math.sin(angle - 0.45));
  flickCtx.lineTo(x2 - headLen * Math.cos(angle + 0.45), y2 - headLen * Math.sin(angle + 0.45));
  flickCtx.closePath();
  flickCtx.fill();
  flickCtx.restore();
}

canvasContainer.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  soundEngine.unlock();
  const rect = canvasContainer.getBoundingClientRect();
  dragState = {
    x0: e.clientX - rect.left,
    y0: e.clientY - rect.top,
    x1: e.clientX - rect.left,
    y1: e.clientY - rect.top,
    t0: performance.now(),
  };
  canvasContainer.setPointerCapture(e.pointerId);
});

canvasContainer.addEventListener('pointermove', (e) => {
  if (!dragState) return;
  const rect = canvasContainer.getBoundingClientRect();
  dragState.x1 = e.clientX - rect.left;
  dragState.y1 = e.clientY - rect.top;
  drawFlickArrow(dragState.x0, dragState.y0, dragState.x1, dragState.y1);
});

canvasContainer.addEventListener('pointerup', (e) => {
  if (!dragState) return;
  flickCtx.clearRect(0, 0, flickCanvas.width, flickCanvas.height);
  const dx = dragState.x1 - dragState.x0;
  const dy = dragState.y1 - dragState.y0;
  const dist = Math.hypot(dx, dy);
  const dt = Math.max(0.05, (performance.now() - dragState.t0) / 1000);
  dragState = null;

  if (dist >= 28) {
    // Map screen drag vector into 3D tabletop throw velocity (respecting 90-deg portrait camera)
    const speedScale = Math.min(22, Math.max(11, (dist / dt) * 0.022));
    const ndx = dx / dist;
    const ndy = dy / dist;
    const throwVec = diceScene.isPortraitCamera
      ? { vx: ndy * speedScale, vz: -ndx * speedScale }
      : { vx: ndx * speedScale, vz: ndy * speedScale };
    triggerLocalRoll(null, throwVec);
  }
});

canvasContainer.addEventListener('pointercancel', () => {
  dragState = null;
  flickCtx.clearRect(0, 0, flickCanvas.width, flickCanvas.height);
});

// ==================== EVENT WIRING ====================

rollBtn.addEventListener('click', () => triggerLocalRoll());

clearPoolBtn.addEventListener('click', () => {
  state.pool = {};
  renderDiceButtons();
});

instantModeChk.addEventListener('change', () => {
  state.instantMode = instantModeChk.checked;
  renderDiceButtons();
  showToast(state.instantMode ? '1-Tap Roll enabled' : 'Dice Pool mode enabled');
});

secretRollChk.addEventListener('change', () => {
  state.secretRoll = secretRollChk.checked;
  rollBtn.classList.toggle('secret-active', state.secretRoll);
  rollBtnLabel.textContent = state.secretRoll ? 'SECRET ROLL' : 'ROLL';
  soundEngine.playTick(state.secretRoll ? 0.78 : 1.12);
  showToast(
    state.secretRoll
      ? 'Secret Roll ON — only you can see your rolls'
      : 'Public Roll ON — shared with everyone in room'
  );
});

modMinusBtn.addEventListener('click', () => {
  state.modifier = Math.max(-99, state.modifier - 1);
  renderDiceButtons();
});

modPlusBtn.addEventListener('click', () => {
  state.modifier = Math.min(99, state.modifier + 1);
  renderDiceButtons();
});

// Tap Result Banner to dismiss it if desired (handy on smaller mobile screens)
resultBanner.addEventListener('click', () => {
  resultBanner.classList.add('hidden');
});

// Keyboard shortcut: Space to roll
window.addEventListener('keydown', (e) => {
  if (e.code !== 'Space') return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (!roomModalBackdrop.classList.contains('hidden')) return;
  e.preventDefault();
  triggerLocalRoll();
});

// Theme popover
themeBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  themePopover.classList.toggle('hidden');
});

document.addEventListener('click', (e) => {
  if (!themePopover.contains(e.target) && e.target !== themeBtn) {
    themePopover.classList.add('hidden');
  }
});

// Sound mute toggle
let isMuted = false;
soundBtn.addEventListener('click', () => {
  isMuted = !isMuted;
  soundEngine.setMuted(isMuted);
  soundBtn.setAttribute('aria-pressed', String(isMuted));
  soundOnIcon.classList.toggle('hidden', isMuted);
  soundOffIcon.classList.toggle('hidden', !isMuted);
  showToast(isMuted ? 'Sound muted' : 'Sound on');
});

// History sidebar toggle
function setHistoryOpen(open) {
  historyPanel.classList.toggle('collapsed', !open);
  if (open) {
    state.unreadHistory = 0;
    historyCountBadge.classList.add('hidden');
  }
  setTimeout(() => {
    diceScene.resize();
    resizeFlickCanvas();
  }, 270);
}

historyToggleBtn.addEventListener('click', () => {
  setHistoryOpen(historyPanel.classList.contains('collapsed'));
});

closeHistoryBtn.addEventListener('click', () => setHistoryOpen(false));

clearHistoryBtn.addEventListener('click', () => {
  state.history = [];
  renderHistory();
});

// Room Modal
function openRoomModal() {
  playerNameInput.value = state.playerName;
  roomModalBackdrop.classList.remove('hidden');
}

function closeRoomModal() {
  roomModalBackdrop.classList.add('hidden');
}

roomPillBtn.addEventListener('click', openRoomModal);
panelConnectBtn.addEventListener('click', openRoomModal);
closeModalBtn.addEventListener('click', closeRoomModal);
roomModalBackdrop.addEventListener('click', (e) => {
  if (e.target === roomModalBackdrop) closeRoomModal();
});

playerNameInput.addEventListener('input', () => {
  const val = playerNameInput.value.trim().slice(0, 20) || 'Player';
  state.playerName = val;
  localStorage.setItem('dice3d_name', val);
  network.setProfile(state.playerName, state.theme);
});

createRoomBtn.addEventListener('click', () => {
  const code = generateRoomCode();
  network.joinRoom(code);
  showToast(`Created room ${code}`);
});

function submitJoinRoom() {
  const code = sanitizeRoomCode(joinCodeInput.value);
  if (code.length < 3) {
    showToast('Enter a room code (at least 3 letters/numbers)');
    return;
  }
  joinCodeInput.value = '';
  network.joinRoom(code);
  showToast(`Joined room ${code}`);
}

joinRoomBtn.addEventListener('click', submitJoinRoom);
joinCodeInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitJoinRoom();
});

copyCodeBtn.addEventListener('click', async () => {
  if (!network.roomCode) return;
  try {
    await navigator.clipboard.writeText(network.roomCode);
    showToast(`Copied room code: ${network.roomCode}`);
  } catch {
    showToast(`Room code: ${network.roomCode}`);
  }
});

copyLinkBtn.addEventListener('click', async () => {
  if (!network.roomCode) return;
  const link = getShareUrl(network.roomCode);
  try {
    await navigator.clipboard.writeText(link);
    showToast('Invite link copied!');
  } catch {
    showToast('Copy the URL from your address bar to invite others');
  }
});

leaveRoomBtn.addEventListener('click', () => {
  network.leaveRoom();
  showToast('Left room — back to Solo mode');
});

// ==================== INITIALIZATION ====================

renderDiceButtons();
renderThemePicker();
renderPeers(network.getPeerList());
renderHistory();

// Refresh relative timestamps in history every 30s
setInterval(() => {
  if (state.history.length > 0) renderHistory();
}, 30000);

// Auto-collapse history sidebar cleanly when resizing down into tablet/phone widths
window.addEventListener('resize', () => {
  if (window.innerWidth <= 900 && !historyPanel.classList.contains('collapsed')) {
    historyPanel.classList.add('collapsed');
  }
});

// Auto-join if opened with ?room=XXXXXX in URL
const urlParams = new URLSearchParams(window.location.search);
const initialRoom = sanitizeRoomCode(urlParams.get('room'));
if (initialRoom && initialRoom.length >= 3) {
  network.joinRoom(initialRoom);
  showToast(`Joined shared room ${initialRoom}`);
}

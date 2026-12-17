import { DICE_CATALOG, DICE_THEMES } from './dice-geometry.js';
import { simulateDiceRoll } from './physics.js';
import { DiceScene, TRAY_THEMES, MAT_ENGRAVINGS } from './scene.js';
import { RoomNetwork, generateRoomCode, sanitizeRoomCode } from './network.js';
import { SoundEngine } from './audio.js';
import { SUPPORTED_LANGUAGES, TRANSLATIONS, detectInitialLanguage, getLangMeta } from './i18n.js';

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

// Crisp gold SVG mini-icons for each mat engraving & D&D class crest
const CREST_ICONS = {
  compass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><polygon points="12,5 17,12 12,19 7,12"/></svg>`,
  none: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="5" width="16" height="14" rx="2.5" stroke-dasharray="3 2"/></svg>`,
  barbarian: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="12" y1="3" x2="12" y2="21"/><path d="M12 7c4-1 7-3 8-4 1 4 1 8-1 11-2-1-4-2-7-2"/><path d="M12 7c-4-1-7-3-8-4-1 4-1 8 1 11 2-1 4-2 7-2"/></svg>`,
  bard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 4l5 5-7 7a5 5 0 1 1-6-6l8-6z"/><circle cx="10" cy="15" r="1.6"/></svg>`,
  cleric: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8"/></svg>`,
  druid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 14a7 7 0 0 1-14 0c2.5 2 11.5 2 14 0z"/><path d="M12 14V4M12 9c2.5-1 4.5-3 5-5M12 9c-2.5-1-4.5-3-5-5"/></svg>`,
  fighter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 5l14 14M19 5L5 19"/><path d="M12 4l6 2.5V12c0 4-2.8 6.8-6 8-3.2-1.2-6-4-6-8V6.5L12 4z"/></svg>`,
  monk: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M12 4a4 4 0 0 1 0 8 4 4 0 0 0 0 8"/><circle cx="12" cy="8" r="1" fill="currentColor"/><circle cx="12" cy="16" r="1" fill="currentColor"/></svg>`,
  paladin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="12" y1="3" x2="12" y2="21"/><path d="M8 15h8"/><path d="M12 8c3-3 7-3 9-2-1 4-4 6-9 6-5 0-8-2-9-6 2-1 6-1 9 2z"/></svg>`,
  ranger: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 4c6 2 8 6 8 8s-2 6-8 8"/><line x1="4" y1="12" x2="20" y2="12"/><polyline points="16 8 20 12 16 16"/></svg>`,
  rogue: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 4l12 12M18 4L6 16"/><path d="M5 17l3 3M19 17l-3 3"/></svg>`,
  sorcerer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3c4 4 6 8 4 13a4.5 4.5 0 0 1-8 0c-2-5 0-9 4-13z"/><path d="M12 10c1.8 2 2.2 4.5 0 7-2.2-2.5-1.8-5 0-7z"/></svg>`,
  warlock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="9.5" x2="12" y2="14.5"/></svg>`,
  wizard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12,3 14.2,9.5 21,12 14.2,14.5 12,21 9.8,14.5 3,12 9.8,9.5"/><circle cx="12" cy="12" r="2.2"/></svg>`,
};

// State
const initialLang = detectInitialLanguage();
const defaultPlayerLabel = (TRANSLATIONS[initialLang] || TRANSLATIONS.en).defaultPlayer;
const savedName = localStorage.getItem('dice3d_name') || `${defaultPlayerLabel} ${Math.floor(10 + Math.random() * 89)}`;
const savedTheme = localStorage.getItem('dice3d_theme') || 'obsidian';
const savedTray = localStorage.getItem('dice3d_tray') || 'emerald';
const savedEngraving = localStorage.getItem('dice3d_engraving') || 'compass';

const state = {
  lang: initialLang,
  playerName: savedName,
  theme: DICE_THEMES[savedTheme] ? savedTheme : 'obsidian',
  trayTheme: TRAY_THEMES[savedTray] ? savedTray : 'emerald',
  matEngraving: MAT_ENGRAVINGS.some((e) => e.id === savedEngraving) ? savedEngraving : 'compass',
  styleTab: 'dice',
  pool: { d20: 1 }, // Active selection
  lastPool: { d20: 1 },
  modifier: 0,
  instantMode: false,
  secretRoll: false,
  history: [], // newest first, capped at 40
  unreadHistory: 0,
  isRolling: false,
  activeRollId: null,
  lastBannerRoll: null,
  lastBannerIsLocal: false,
};

function t() {
  return TRANSLATIONS[state.lang] || TRANSLATIONS.en;
}

function getDiceThemeLabel(themeObj) {
  const loc = t().diceThemes?.[themeObj.id];
  return {
    name: loc?.name || themeObj.name,
    category: loc?.category || themeObj.category || '',
  };
}

function getTrayThemeLabel(trayObj) {
  const loc = t().trayThemes?.[trayObj.id];
  return {
    name: loc?.name || trayObj.name,
    category: loc?.category || trayObj.category || '',
  };
}

function getEngravingLabel(engObj) {
  const loc = t().engravings?.[engObj.id];
  return {
    name: loc?.name || engObj.name,
    group: loc?.group || engObj.group || '',
  };
}

// DOM References
const arenaWrap = document.getElementById('arena-wrap');
const canvasContainer = document.getElementById('canvas-container');
const flickCanvas = document.getElementById('flick-overlay');
const flickCtx = flickCanvas.getContext('2d');
const fxVignette = document.getElementById('fx-vignette');
const controlDock = document.querySelector('.control-dock');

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

const langBtn = document.getElementById('lang-btn');
const langBtnCode = document.getElementById('lang-btn-code');
const langPopover = document.getElementById('lang-popover');
const langListEl = document.getElementById('lang-list');

const themeBtn = document.getElementById('theme-btn');
const themeBtnDot = document.getElementById('theme-btn-dot');
const themePopover = document.getElementById('theme-popover');
const themeGrid = document.getElementById('theme-grid');
const trayGrid = document.getElementById('tray-grid');
const engravingGrid = document.getElementById('engraving-grid');
const styleTabBtns = document.querySelectorAll('.popover-tab');
const stylePanes = {
  dice: document.getElementById('style-pane-dice'),
  mat: document.getElementById('style-pane-mat'),
  crest: document.getElementById('style-pane-crest'),
};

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
const diceScene = new DiceScene(canvasContainer, {
  trayTheme: state.trayTheme,
  matEngraving: state.matEngraving,
});
const soundEngine = new SoundEngine();

// Refresh carved die face textures once webfont Montserrat finishes loading
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    diceScene.refreshDiceMaterials();
  });
}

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
  let str = t().diceCountShort(totalCount);
  if (modifier > 0) str += ` + ${modifier}`;
  else if (modifier < 0) str += ` − ${Math.abs(modifier)}`;
  return str;
}

function formatRelativeTime(ts) {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  const loc = t();
  if (diffSec < 10) return loc.justNow;
  if (diffSec < 60) return loc.secAgo(diffSec);
  const m = Math.floor(diffSec / 60);
  if (m < 60) return loc.minAgo(m);
  const h = Math.floor(m / 60);
  return loc.hourAgo(h);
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
  const loc = t();
  diceButtonsEl.innerHTML = '';

  for (const die of DICE_CATALOG) {
    const count = state.pool[die.type] || 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `die-btn${count > 0 ? ' selected' : ''}`;
    btn.dataset.type = die.type;
    btn.title = state.instantMode
      ? loc.dieTitleInstant(die.label)
      : loc.dieTitlePool(die.label);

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
      minus.title = loc.dieRemoveOne(die.label);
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
      showToast(t().toastMaxDice);
      return;
    }
  }
  const next = Math.max(0, cur + delta);
  if (next === 0) delete state.pool[type];
  else state.pool[type] = next;
  soundEngine.playTick(delta > 0 ? 1.05 : 0.84, state.theme);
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

  const rollTheme = rollPayload.theme || state.theme || 'obsidian';

  if (!instant) {
    soundEngine.playThrowWhoosh(rollTheme);
  }

  diceScene.playRoll(rollPayload, {
    instant,
    onImpact: (imp) => {
      soundEngine.playImpact(imp.k, imp.v, rollTheme);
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
  const loc = t();
  state.lastBannerRoll = roll;
  state.lastBannerIsLocal = isLocal;

  const theme = DICE_THEMES[roll.theme] || DICE_THEMES.obsidian;
  resultPlayerDot.style.background = theme.swatch;
  resultPlayerDot.style.borderColor = theme.accent;
  resultWho.textContent =
    isLocal || roll.senderId === network.clientId
      ? loc.youRolled
      : loc.otherRolled(roll.senderName || loc.defaultPlayer);
  resultFormula.textContent = roll.formula || '';
  resultTotal.textContent = String(roll.total);

  const hasD20Crit = roll.results?.some((r) => r.type === 'd20' && r.value === 20);
  const hasD20Fumble = roll.results?.some((r) => r.type === 'd20' && r.value === 1);
  const hasOtherCrit = !hasD20Crit && roll.results?.some((r) => r.isCrit);

  resultBanner.classList.remove('hidden', 'crit', 'fumble', 'secret-only');
  resultCritTag.classList.add('hidden');
  resultCritTag.classList.remove('fumble');
  resultSecretBadge.textContent = loc.secretBadge;
  resultSecretBadge.classList.toggle('hidden', !roll.isSecret);
  if (roll.isSecret) {
    resultBanner.classList.add('secret-only');
  }

  if (hasD20Crit) {
    resultBanner.classList.add('crit');
    resultCritTag.textContent = loc.critD20;
    resultCritTag.classList.remove('hidden');
  } else if (hasD20Fumble) {
    resultBanner.classList.add('fumble');
    resultCritTag.textContent = loc.fumbleD20;
    resultCritTag.classList.add('fumble');
    resultCritTag.classList.remove('hidden');
  } else if (hasOtherCrit) {
    resultBanner.classList.add('crit');
    resultCritTag.textContent = loc.critD100;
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
    showToast(t().toastSynced(added));
  }
}

function renderHistory() {
  const loc = t();
  if (state.history.length === 0) {
    historyListEl.innerHTML = `
      <div class="empty-history">
        <div class="empty-icon">🎲</div>
        <p>${loc.emptyHistoryHtml}</p>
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
          <span class="history-who-name">${escapeHtml(r.senderName || loc.defaultPlayer)}${isMe ? loc.youSuffix : ''}</span>
          ${r.isSecret ? `<span class="secret-pill">${escapeHtml(loc.secretBadge)}</span>` : ''}
        </div>
        <span class="history-time">${formatRelativeTime(r.timestamp || Date.now())}</span>
      </div>
      <div class="history-item-mid">
        <div class="history-chips">${chipsHtml}${modHtml}</div>
        <div class="history-total">${r.total}</div>
      </div>
      <div class="history-replay-row">
        <span>${escapeHtml(r.formula || '')}</span>
        ${r.frames && r.frames.length > 1 ? `<button type="button" class="replay-btn">${escapeHtml(loc.replay3d)}</button>` : ''}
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
  const loc = t();
  const buildChips = (container) => {
    container.innerHTML = '';
    for (const p of peers) {
      const theme = DICE_THEMES[p.theme] || DICE_THEMES.obsidian;
      const el = document.createElement('span');
      el.className = `player-chip${p.isSelf ? ' self' : ''}`;
      el.innerHTML = `<span class="player-mini-dot" style="background:${theme.swatch};border-color:${theme.accent}"></span><span>${escapeHtml(p.name)}${p.isSelf ? loc.youSuffix : ''}</span>`;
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
  const loc = t();
  statusDot.className = `status-dot ${status}`;

  if (status === 'solo' || !code) {
    roomPillText.textContent = loc.connectDevices;
    roomPillBadge.classList.add('hidden');
    panelRoomSubtitle.textContent = loc.soloSession;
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
    roomPillText.textContent = loc.roomPillOnline(code);
    panelRoomSubtitle.textContent = loc.subtitleOnline(code);
    modalConnStatus.innerHTML = `<span class="status-dot online"></span><span>${escapeHtml(loc.statusOnline)}</span>`;
  } else if (status === 'connecting') {
    roomPillText.textContent = loc.roomPillConnecting(code);
    panelRoomSubtitle.textContent = loc.subtitleConnecting(code);
    modalConnStatus.innerHTML = `<span class="status-dot connecting"></span><span>${escapeHtml(loc.statusConnecting)}</span>`;
  } else {
    roomPillText.textContent = loc.roomPillLocal(code);
    panelRoomSubtitle.textContent = loc.subtitleLocal(code);
    modalConnStatus.innerHTML = `<span class="status-dot local-only"></span><span>${escapeHtml(loc.statusLocal)}</span>`;
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return map[ch];
  });
}

// ==================== THEME, MAT & ENGRAVING PICKER ====================

function setStyleTab(tabId) {
  state.styleTab = tabId;
  styleTabBtns.forEach((btn) => {
    const active = btn.dataset.styleTab === tabId;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  for (const [k, el] of Object.entries(stylePanes)) {
    if (el) el.classList.toggle('hidden', k !== tabId);
  }
}

styleTabBtns.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    soundEngine.playTick(1.0);
    setStyleTab(btn.dataset.styleTab);
  });
});

function renderThemePicker() {
  const active = DICE_THEMES[state.theme] || DICE_THEMES.obsidian;
  themeBtnDot.style.background = active.swatch;
  themeBtnDot.style.borderColor = active.accent;

  themeGrid.innerHTML = '';
  for (const themeObj of Object.values(DICE_THEMES)) {
    const label = getDiceThemeLabel(themeObj);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `theme-option${themeObj.id === state.theme ? ' active' : ''}`;
    btn.innerHTML = `
      <span class="theme-swatch" style="background:${themeObj.swatch}; border-color:${themeObj.accent}"></span>
      <span class="theme-option-text">
        <span class="theme-option-name">${escapeHtml(label.name)}</span>
        <span class="theme-option-cat">${escapeHtml(label.category)}</span>
      </span>
    `;
    btn.addEventListener('click', () => {
      state.theme = themeObj.id;
      localStorage.setItem('dice3d_theme', themeObj.id);
      network.setProfile(state.playerName, state.theme);
      diceScene.previewTheme(themeObj.id);
      renderThemePicker();
      soundEngine.playMaterialPreview(themeObj.id);
      showToast(t().toastDiceSet(getDiceThemeLabel(themeObj).name));
    });
    themeGrid.appendChild(btn);
  }

  if (trayGrid) {
    trayGrid.innerHTML = '';
    for (const tr of Object.values(TRAY_THEMES)) {
      const label = getTrayThemeLabel(tr);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `theme-option tray-option${tr.id === state.trayTheme ? ' active' : ''}`;
      btn.innerHTML = `
        <span class="theme-swatch tray-swatch" style="background:${tr.swatch}; border-color:${tr.accent}"></span>
        <span class="theme-option-text">
          <span class="theme-option-name">${escapeHtml(label.name)}</span>
          <span class="theme-option-cat">${escapeHtml(label.category)}</span>
        </span>
      `;
      btn.addEventListener('click', () => {
        state.trayTheme = tr.id;
        localStorage.setItem('dice3d_tray', tr.id);
        diceScene.setTrayTheme(tr.id);
        renderThemePicker();
        soundEngine.playTick(0.95);
        showToast(t().toastMat(getTrayThemeLabel(tr).name));
      });
      trayGrid.appendChild(btn);
    }
  }

  if (engravingGrid) {
    engravingGrid.innerHTML = '';
    for (const eng of MAT_ENGRAVINGS) {
      const label = getEngravingLabel(eng);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `theme-option engraving-option${eng.id === state.matEngraving ? ' active' : ''}`;
      btn.innerHTML = `
        <span class="crest-icon-box">${CREST_ICONS[eng.id] || CREST_ICONS.compass}</span>
        <span class="theme-option-text">
          <span class="theme-option-name">${escapeHtml(label.name)}</span>
          <span class="theme-option-cat">${escapeHtml(label.group)}</span>
        </span>
      `;
      btn.addEventListener('click', () => {
        state.matEngraving = eng.id;
        localStorage.setItem('dice3d_engraving', eng.id);
        diceScene.setMatEngraving(eng.id);
        renderThemePicker();
        soundEngine.playTick(1.02);
        showToast(t().toastEngraving(getEngravingLabel(eng).name));
      });
      engravingGrid.appendChild(btn);
    }
  }
}

// ==================== LANGUAGE PICKER & I18N ====================

function renderLanguagePicker() {
  const meta = getLangMeta(state.lang);
  if (langBtnCode) langBtnCode.textContent = meta.short;
  if (!langListEl) return;

  langListEl.innerHTML = '';
  for (const item of SUPPORTED_LANGUAGES) {
    const active = item.code === state.lang;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `lang-option${active ? ' active' : ''}`;
    btn.setAttribute('aria-pressed', String(active));
    btn.innerHTML = `
      <span class="lang-option-left">
        <span class="lang-badge">${item.short}</span>
        <span class="lang-option-meta">
          <span class="lang-option-name">${escapeHtml(item.nativeName)}</span>
          <span class="lang-option-region">${escapeHtml(item.region)}</span>
        </span>
      </span>
      ${active ? '<span class="lang-check" aria-hidden="true">✓</span>' : ''}
    `;
    btn.addEventListener('click', () => {
      setLanguage(item.code, { notify: true });
      if (langPopover) langPopover.classList.add('hidden');
      if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
    });
    langListEl.appendChild(btn);
  }
}

function applyTranslations() {
  const loc = t();
  const meta = getLangMeta(state.lang);
  document.documentElement.lang = meta.htmlLang;
  document.title = loc.pageTitle;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (typeof loc[key] === 'string') el.textContent = loc[key];
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (typeof loc[key] === 'string') el.innerHTML = loc[key];
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const key = el.dataset.i18nTitle;
    if (typeof loc[key] === 'string') el.title = loc[key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    if (typeof loc[key] === 'string') el.placeholder = loc[key];
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.dataset.i18nAria;
    if (typeof loc[key] === 'string') el.setAttribute('aria-label', loc[key]);
  });

  rollBtnLabel.textContent = state.secretRoll ? loc.secretRollBtn : loc.rollBtn;

  renderLanguagePicker();
  renderDiceButtons();
  renderThemePicker();
  renderPeers(network.getPeerList());
  renderHistory();
  updateConnectionUI(network.status, network.roomCode);

  if (!resultBanner.classList.contains('hidden') && state.lastBannerRoll) {
    showResultBanner(state.lastBannerRoll, state.lastBannerIsLocal);
  }
}

function setLanguage(langCode, { notify = false } = {}) {
  if (!TRANSLATIONS[langCode]) return;
  const changed = state.lang !== langCode;
  state.lang = langCode;
  localStorage.setItem('dice3d_lang', langCode);
  applyTranslations();
  if (notify && changed) {
    soundEngine.playTick(1.04, state.theme);
    const meta = getLangMeta(langCode);
    showToast(t().toastLanguageChanged(meta.nativeName));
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
  showToast(state.instantMode ? t().toastInstantOn : t().toastInstantOff);
});

secretRollChk.addEventListener('change', () => {
  state.secretRoll = secretRollChk.checked;
  rollBtn.classList.toggle('secret-active', state.secretRoll);
  if (controlDock) controlDock.classList.toggle('secret-active', state.secretRoll);
  if (arenaWrap) arenaWrap.classList.toggle('secret-active', state.secretRoll);
  diceScene.setSecretMode(state.secretRoll);
  rollBtnLabel.textContent = state.secretRoll ? t().secretRollBtn : t().rollBtn;
  soundEngine.playTick(state.secretRoll ? 0.78 : 1.12);
  showToast(state.secretRoll ? t().toastSecretOn : t().toastSecretOff);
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

// Keyboard shortcuts: Space to roll, Escape to close popovers/modal
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    themePopover.classList.add('hidden');
    if (langPopover) langPopover.classList.add('hidden');
    if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
    closeRoomModal();
    return;
  }
  if (e.code !== 'Space') return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (!roomModalBackdrop.classList.contains('hidden')) return;
  e.preventDefault();
  triggerLocalRoll();
});

// Language popover
if (langBtn && langPopover) {
  langBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    themePopover.classList.add('hidden');
    const willOpen = langPopover.classList.contains('hidden');
    langPopover.classList.toggle('hidden', !willOpen);
    langBtn.setAttribute('aria-expanded', String(willOpen));
  });
}

// Theme popover
themeBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (langPopover) langPopover.classList.add('hidden');
  if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
  themePopover.classList.toggle('hidden');
});

document.addEventListener('click', (e) => {
  if (!themePopover.contains(e.target) && !themeBtn.contains(e.target)) {
    themePopover.classList.add('hidden');
  }
  if (langPopover && !langPopover.contains(e.target) && !langBtn.contains(e.target)) {
    langPopover.classList.add('hidden');
    if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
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
  showToast(isMuted ? t().toastMuted : t().toastUnmuted);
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
  const val = playerNameInput.value.trim().slice(0, 20) || t().defaultPlayer;
  state.playerName = val;
  localStorage.setItem('dice3d_name', val);
  network.setProfile(state.playerName, state.theme);
});

createRoomBtn.addEventListener('click', () => {
  const code = generateRoomCode();
  network.joinRoom(code);
  showToast(t().toastCreatedRoom(code));
});

function submitJoinRoom() {
  const code = sanitizeRoomCode(joinCodeInput.value);
  if (code.length < 3) {
    showToast(t().toastInvalidCode);
    return;
  }
  joinCodeInput.value = '';
  network.joinRoom(code);
  showToast(t().toastJoinedRoom(code));
}

joinRoomBtn.addEventListener('click', submitJoinRoom);
joinCodeInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitJoinRoom();
});

copyCodeBtn.addEventListener('click', async () => {
  if (!network.roomCode) return;
  try {
    await navigator.clipboard.writeText(network.roomCode);
    showToast(t().toastCopiedCode(network.roomCode));
  } catch {
    showToast(t().toastRoomCodeFallback(network.roomCode));
  }
});

copyLinkBtn.addEventListener('click', async () => {
  if (!network.roomCode) return;
  const link = getShareUrl(network.roomCode);
  try {
    await navigator.clipboard.writeText(link);
    showToast(t().toastCopiedLink);
  } catch {
    showToast(t().toastCopyLinkFallback);
  }
});

leaveRoomBtn.addEventListener('click', () => {
  network.leaveRoom();
  showToast(t().toastLeftRoom);
});

// ==================== INITIALIZATION ====================

applyTranslations();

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
  showToast(t().toastJoinedShared(initialRoom));
}

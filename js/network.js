const BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
];

const TOPIC_PREFIX = 'antigravity-dice3d-v1';

export function generateRoomCode() {
  // Unambiguous uppercase characters (no O/0, I/1, L)
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

export function sanitizeRoomCode(raw) {
  return String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 12);
}

function makeClientId() {
  return 'd3d_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
}

export class RoomNetwork {
  constructor({ onStatusChange, onPeersChange, onRollReceived, onHistorySync, getHistoryForSync }) {
    this.clientId = makeClientId();
    this.roomCode = null;
    this.playerName = 'Player';
    this.playerTheme = 'obsidian';

    this.onStatusChange = onStatusChange || (() => {});
    this.onPeersChange = onPeersChange || (() => {});
    this.onRollReceived = onRollReceived || (() => {});
    this.onHistorySync = onHistorySync || (() => {});
    this.getHistoryForSync = getHistoryForSync || (() => []);

    this.mqttClient = null;
    this.brokerIdx = 0;
    this.connectTimer = null;
    this.heartbeatTimer = null;
    this.pruneTimer = null;
    this.bc = null;

    this.status = 'solo'; // 'solo' | 'connecting' | 'online' | 'local-only'
    this.peers = new Map(); // clientId -> { clientId, name, theme, lastSeen }
    this.seenRollIds = new Set();
    this.hasReceivedHistorySync = false;

    window.addEventListener('beforeunload', () => this._announceLeave());
  }

  setProfile(name, theme) {
    this.playerName = (name || 'Player').trim().slice(0, 20) || 'Player';
    this.playerTheme = theme || 'obsidian';
    if (this.roomCode) {
      this._announcePresence();
      this._emitPeers();
    }
  }

  getPeerList() {
    const list = [
      {
        clientId: this.clientId,
        name: this.playerName,
        theme: this.playerTheme,
        isSelf: true,
      },
    ];
    for (const p of this.peers.values()) {
      list.push({ ...p, isSelf: false });
    }
    return list;
  }

  joinRoom(rawCode) {
    const code = sanitizeRoomCode(rawCode);
    if (!code || code.length < 3) return false;

    this.leaveRoom(true);
    this.roomCode = code;
    this.brokerIdx = 0;
    this.hasReceivedHistorySync = false;
    this.peers.clear();
    this._setStatus('connecting');

    // 1. Same-browser instant sync channel (works offline & across local tabs)
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.bc = new BroadcastChannel(`dice3d-room-${code}`);
        this.bc.onmessage = (ev) => {
          if (!ev?.data) return;
          this._handleEnvelope(ev.data);
        };
      } catch {
        this.bc = null;
      }
    }

    // 2. Internet sync via MQTT over WSS
    this._connectMqtt();

    // Periodic presence heartbeat & stale-peer cleanup
    this.heartbeatTimer = setInterval(() => this._announcePresence(), 7000);
    this.pruneTimer = setInterval(() => this._prunePeers(), 5000);

    // Announce immediately on BroadcastChannel & ask for history
    this._announcePresence();
    this._sendControl({ type: 'sync-req', from: this.clientId });
    this._emitPeers();
    return true;
  }

  leaveRoom(silent = false) {
    if (this.roomCode) {
      this._announceLeave();
    }
    if (this.connectTimer) {
      clearTimeout(this.connectTimer);
      this.connectTimer = null;
    }
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.pruneTimer) {
      clearInterval(this.pruneTimer);
      this.pruneTimer = null;
    }
    if (this.mqttClient) {
      try {
        this.mqttClient.end(true);
      } catch {
        // ignore
      }
      this.mqttClient = null;
    }
    if (this.bc) {
      try {
        this.bc.close();
      } catch {
        // ignore
      }
      this.bc = null;
    }

    this.roomCode = null;
    this.peers.clear();
    if (!silent) {
      this._setStatus('solo');
      this._emitPeers();
    }
  }

  broadcastRoll(rollPayload) {
    this._markRollSeen(rollPayload.rollId);
    if (!this.roomCode) return;

    const envelope = {
      type: 'roll',
      from: this.clientId,
      payload: rollPayload,
    };

    this._sendEnvelope(envelope, 'roll');
  }

  _connectMqtt() {
    if (!this.roomCode) return;
    if (typeof window.mqtt === 'undefined') {
      this._setStatus('local-only');
      return;
    }

    const url = BROKERS[this.brokerIdx % BROKERS.length];
    const baseTopic = `${TOPIC_PREFIX}/${this.roomCode}`;

    try {
      const client = window.mqtt.connect(url, {
        clientId: this.clientId,
        clean: true,
        connectTimeout: 5000,
        reconnectPeriod: 4000,
        keepalive: 25,
        will: {
          topic: `${baseTopic}/ctrl`,
          payload: JSON.stringify({ type: 'leave', from: this.clientId }),
          qos: 0,
          retain: false,
        },
      });

      this.mqttClient = client;

      // Failover timer if primary broker doesn't connect quickly
      if (this.connectTimer) clearTimeout(this.connectTimer);
      this.connectTimer = setTimeout(() => {
        if (this.mqttClient === client && !client.connected) {
          if (this.brokerIdx + 1 < BROKERS.length) {
            this.brokerIdx++;
            try {
              client.end(true);
            } catch {
              // ignore
            }
            this._connectMqtt();
          } else {
            this._setStatus('local-only');
          }
        }
      }, 5000);

      client.on('connect', () => {
        if (this.mqttClient !== client) return;
        if (this.connectTimer) {
          clearTimeout(this.connectTimer);
          this.connectTimer = null;
        }
        client.subscribe(`${baseTopic}/#`, { qos: 0 }, (err) => {
          if (err) return;
          this._setStatus('online');
          this._announcePresence();
          this._sendControl({ type: 'sync-req', from: this.clientId });
        });
      });

      client.on('reconnect', () => {
        if (this.mqttClient === client && this.status !== 'online') {
          this._setStatus('connecting');
        }
      });

      client.on('offline', () => {
        if (this.mqttClient === client) {
          this._setStatus('local-only');
        }
      });

      client.on('error', () => {
        // Handled cleanly by failover timer / offline state
      });

      client.on('message', (_topic, messageBuf) => {
        if (this.mqttClient !== client) return;
        try {
          const text =
            typeof messageBuf === 'string'
              ? messageBuf
              : new TextDecoder().decode(messageBuf);
          const env = JSON.parse(text);
          this._handleEnvelope(env);
        } catch {
          // ignore malformed messages
        }
      });
    } catch {
      this._setStatus('local-only');
    }
  }

  _sendEnvelope(envelope, subtopic = 'ctrl') {
    if (this.bc) {
      try {
        this.bc.postMessage(envelope);
      } catch {
        // ignore
      }
    }
    if (this.mqttClient && this.mqttClient.connected && this.roomCode) {
      const topic = `${TOPIC_PREFIX}/${this.roomCode}/${subtopic}`;
      try {
        this.mqttClient.publish(topic, JSON.stringify(envelope), { qos: 0 });
      } catch {
        // ignore
      }
    }
  }

  _sendControl(envelope) {
    this._sendEnvelope(envelope, 'ctrl');
  }

  _announcePresence(reply = false) {
    if (!this.roomCode) return;
    this._sendControl({
      type: reply ? 'presence-ack' : 'presence',
      from: this.clientId,
      name: this.playerName,
      theme: this.playerTheme,
      ts: Date.now(),
    });
  }

  _announceLeave() {
    if (!this.roomCode) return;
    this._sendControl({
      type: 'leave',
      from: this.clientId,
    });
  }

  _handleEnvelope(env) {
    if (!env || !env.type || env.from === this.clientId) return;

    if (env.type === 'presence' || env.type === 'presence-ack') {
      const isNew = !this.peers.has(env.from);
      this.peers.set(env.from, {
        clientId: env.from,
        name: env.name || 'Player',
        theme: env.theme || 'obsidian',
        lastSeen: Date.now(),
      });
      this._emitPeers();
      // Reply once so newcomers immediately discover us without waiting for heartbeat
      if (env.type === 'presence' && isNew) {
        this._announcePresence(true);
      }
      return;
    }

    if (env.type === 'leave') {
      if (this.peers.delete(env.from)) {
        this._emitPeers();
      }
      return;
    }

    if (env.type === 'roll' && env.payload) {
      const roll = env.payload;
      if (!roll.rollId || this.seenRollIds.has(roll.rollId)) return;
      this._markRollSeen(roll.rollId);
      // Also refresh peer info from roll metadata
      if (env.from) {
        this.peers.set(env.from, {
          clientId: env.from,
          name: roll.senderName || 'Player',
          theme: roll.theme || 'obsidian',
          lastSeen: Date.now(),
        });
        this._emitPeers();
      }
      this.onRollReceived(roll);
      return;
    }

    if (env.type === 'sync-req') {
      // Reply with our recent history (summary + last frame of latest roll)
      const hist = this.getHistoryForSync();
      if (hist && hist.length > 0) {
        setTimeout(() => {
          if (!this.roomCode) return;
          this._sendControl({
            type: 'sync-res',
            from: this.clientId,
            to: env.from,
            history: hist,
          });
        }, 120 + Math.random() * 250);
      }
      // Also announce ourselves
      this._announcePresence(true);
      return;
    }

    if (env.type === 'sync-res' && env.to === this.clientId && !this.hasReceivedHistorySync) {
      this.hasReceivedHistorySync = true;
      if (Array.isArray(env.history) && env.history.length > 0) {
        for (const r of env.history) {
          if (r.rollId) this._markRollSeen(r.rollId);
        }
        this.onHistorySync(env.history);
      }
    }
  }

  _markRollSeen(id) {
    if (!id) return;
    this.seenRollIds.add(id);
    if (this.seenRollIds.size > 250) {
      const first = this.seenRollIds.values().next().value;
      this.seenRollIds.delete(first);
    }
  }

  _prunePeers() {
    const cutoff = Date.now() - 22000;
    let changed = false;
    for (const [id, p] of this.peers.entries()) {
      if (p.lastSeen < cutoff) {
        this.peers.delete(id);
        changed = true;
      }
    }
    if (changed) this._emitPeers();
  }

  _setStatus(status) {
    this.status = status;
    this.onStatusChange(status, this.roomCode);
  }

  _emitPeers() {
    this.onPeersChange(this.getPeerList());
  }
}

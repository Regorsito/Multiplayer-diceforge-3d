// Idiomatic localization for DiceForge 3D: English, Spanish (Spain), and Catalan

export const SUPPORTED_LANGUAGES = [
  { code: 'en', short: 'EN', htmlLang: 'en', nativeName: 'English', region: 'International' },
  { code: 'es', short: 'ES', htmlLang: 'es-ES', nativeName: 'Español', region: 'España' },
  { code: 'ca', short: 'CA', htmlLang: 'ca', nativeName: 'Català', region: 'Catalunya' },
];

export const TRANSLATIONS = {
  en: {
    pageTitle: 'DiceForge 3D — Live Multiplayer 3D Dice Roller',
    arenaAria: '3D Dice Mat',

    // Top bar
    roomPillTitle: 'Connect multiple devices over the internet',
    connectDevices: 'Connect Devices',
    styleLabel: 'Style',
    styleTitle: 'Customize dice and mat',
    soundTitle: 'Toggle sound effects',
    historyLabel: 'History',
    historyTitle: 'Toggle roll history',
    langTitle: 'Change language',
    langPopoverAria: 'Select language',
    langPopoverTitle: 'Language',

    // Style popover
    stylePopoverAria: 'Dice and rolling mat customization',
    styleTabsAria: 'Style categories',
    tabDice: 'Dice',
    tabMat: 'Mat Color',
    tabCrest: 'Engraving',
    paneDiceTitle: 'Dice Material & Finish',
    paneMatTitle: 'Rolling Mat Color',
    paneCrestTitle: 'Mat Engraving & D&D Class',

    // Result banner
    youRolled: 'You rolled',
    otherRolled: (name) => `${name} rolled`,
    secretBadge: 'Secret',
    critD20: '✦ NAT 20 CRITICAL!',
    fumbleD20: '💀 CRITICAL FAIL • NAT 1',
    critD100: '✦ PERFECT 100!',

    // Arena hint
    arenaHintHtml: 'Click dice below, press <kbd>Space</kbd>, or drag &amp; flick the mat to throw',

    // Bottom control dock
    dockAria: 'Dice selector and throw controls',
    instantTitle: 'Throw immediately on a single click',
    instantLabel: '1-Tap',
    secretTitle: 'Private DM roll — only visible on your device, hidden from everyone else in the room',
    secretLabel: 'Secret',
    modTitle: 'Add or subtract a bonus modifier to the total',
    modLabel: 'Mod',
    modMinusAria: 'Decrease modifier',
    modPlusAria: 'Increase modifier',
    clearPool: 'Clear',
    rollBtn: 'ROLL',
    secretRollBtn: 'SECRET ROLL',
    diceCountShort: (n) => `${n} dice`,
    dieTitleInstant: (label) => `Click to throw 1${label}`,
    dieTitlePool: (label) => `Click to add ${label} (right-click to remove)`,
    dieRemoveOne: (label) => `Remove one ${label}`,

    // History sidebar
    historyTitleHeading: 'Tabletop Feed',
    soloSession: 'Solo session',
    closeHistoryAria: 'Close history',
    connectedDevices: 'Connected Devices',
    shareJoin: 'Share / Join',
    recentRolls: 'Recent Rolls',
    clearHistory: 'Clear',
    emptyHistoryHtml: 'No rolls yet.<br/>Throw any dice to start!',
    defaultPlayer: 'Player',
    youSuffix: ' (You)',
    replay3d: 'Replay 3D',
    justNow: 'just now',
    secAgo: (n) => `${n}s ago`,
    minAgo: (n) => `${n}m ago`,
    hourAgo: (n) => `${n}h ago`,

    // Room modal
    modalTitle: 'Live Multi-Device Room',
    modalSubtitle: 'Roll 3D dice together across phones, tablets, and computers',
    closeAria: 'Close',
    displayNameLabel: 'Your Display Name',
    displayNamePlaceholder: 'e.g. Dungeon Master or Alex',
    modalDescHtml:
      'Create a shared room or enter a room code so every connected device watches the exact same 3D dice throws live over the internet. Turn on <strong>Secret</strong> in the bottom bar anytime for private DM rolls.',
    createRoomBtn: '✨ Create New Shared Room',
    orJoinDivider: 'or join an existing room',
    joinCodePlaceholder: 'ROOM CODE (e.g. K7M3P9)',
    joinRoomBtn: 'Join Room',
    shareableCodeLabel: 'SHAREABLE ROOM CODE',
    qrTitle: 'Scan with another phone to join',
    copyCodeBtn: 'Copy Code',
    copyLinkBtn: 'Copy Invite Link',
    localhostTipHtml:
      '<strong>Testing locally:</strong> Open the copied link in a second browser tab to see live sync right now, or use your GitHub Pages link to connect phones over the internet.',
    leaveRoomBtn: 'Leave Room (Return to Solo)',

    // Connection statuses
    roomPillOnline: (code) => `Room ${code}`,
    roomPillConnecting: (code) => `Room ${code}…`,
    roomPillLocal: (code) => `Room ${code} (Local)`,
    subtitleOnline: (code) => `Room ${code} • Live over internet`,
    subtitleConnecting: (code) => `Room ${code} • Connecting…`,
    subtitleLocal: (code) => `Room ${code} • Local tab sync`,
    statusOnline: 'Live over internet',
    statusConnecting: 'Connecting to live relay…',
    statusLocal: 'Local browser-tab sync (offline relay)',

    // Toasts
    toastMaxDice: 'Maximum 20 dice per throw',
    toastSynced: (n) => `Synced ${n} recent roll${n === 1 ? '' : 's'} from room`,
    toastDiceSet: (name) => `Dice set: ${name}`,
    toastMat: (name) => `Rolling mat: ${name}`,
    toastEngraving: (name) => `Engraving: ${name}`,
    toastInstantOn: '1-Tap Roll enabled',
    toastInstantOff: 'Dice Pool mode enabled',
    toastSecretOn: 'Secret Roll ON — only you can see your rolls',
    toastSecretOff: 'Public Roll ON — shared with everyone in room',
    toastMuted: 'Sound muted',
    toastUnmuted: 'Sound on',
    toastCreatedRoom: (code) => `Created room ${code}`,
    toastInvalidCode: 'Enter a room code (at least 3 letters/numbers)',
    toastJoinedRoom: (code) => `Joined room ${code}`,
    toastJoinedShared: (code) => `Joined shared room ${code}`,
    toastCopiedCode: (code) => `Copied room code: ${code}`,
    toastRoomCodeFallback: (code) => `Room code: ${code}`,
    toastCopiedLink: 'Invite link copied!',
    toastCopyLinkFallback: 'Copy the URL from your address bar to invite others',
    toastLeftRoom: 'Left room — back to Solo mode',
    toastLanguageChanged: (label) => `Language: ${label}`,

    // Theme & mat labels
    diceThemes: {
      obsidian: { name: 'Obsidian & Gold', category: 'Glossy Resin' },
      sapphire: { name: 'Midnight Sapphire', category: 'Glossy Resin' },
      burnished_gold: { name: 'Burnished Gold', category: 'Forged Metal' },
      forged_iron: { name: 'Iron & Copper', category: 'Forged Metal' },
      ruby: { name: 'Ruby Crystal', category: 'Gemstone' },
      emerald: { name: 'Emerald Quartz', category: 'Gemstone' },
      amethyst: { name: 'Amethyst Jewel', category: 'Gemstone' },
      ivory: { name: 'Ivory Pearl', category: 'Swirled Marble' },
    },
    trayThemes: {
      emerald: { name: 'Emerald Velvet', category: 'Plush Velvet' },
      crimson: { name: 'Crimson Leather', category: 'Stitched Leather' },
      obsidian: { name: 'Obsidian Slate', category: 'Woven Velvet' },
      navy: { name: 'Royal Navy', category: 'Plush Velvet' },
      amethyst: { name: 'Arcane Plum', category: 'Plush Velvet' },
      cognac: { name: 'Tavern Saddle', category: 'Stitched Leather' },
      teal: { name: 'Abyssal Teal', category: 'Plush Velvet' },
      parchment: { name: 'Aged Parchment', category: 'Suede Map' },
    },
    engravings: {
      compass: { name: 'D20 Compass', group: 'Tabletop' },
      none: { name: 'Clean Minimal', group: 'Tabletop' },
      barbarian: { name: 'Barbarian', group: 'D&D Class' },
      bard: { name: 'Bard', group: 'D&D Class' },
      cleric: { name: 'Cleric', group: 'D&D Class' },
      druid: { name: 'Druid', group: 'D&D Class' },
      fighter: { name: 'Fighter', group: 'D&D Class' },
      monk: { name: 'Monk', group: 'D&D Class' },
      paladin: { name: 'Paladin', group: 'D&D Class' },
      ranger: { name: 'Ranger', group: 'D&D Class' },
      rogue: { name: 'Rogue', group: 'D&D Class' },
      sorcerer: { name: 'Sorcerer', group: 'D&D Class' },
      warlock: { name: 'Warlock', group: 'D&D Class' },
      wizard: { name: 'Wizard', group: 'D&D Class' },
    },
  },

  es: {
    pageTitle: 'DiceForge 3D — Dados 3D Multijugador en Directo',
    arenaAria: 'Tapete de dados 3D',

    // Top bar
    roomPillTitle: 'Conecta varios dispositivos por internet',
    connectDevices: 'Conectar sala',
    styleLabel: 'Estilo',
    styleTitle: 'Personalizar dados y tapete',
    soundTitle: 'Activar o silenciar sonido',
    historyLabel: 'Historial',
    historyTitle: 'Mostrar u ocultar historial',
    langTitle: 'Cambiar idioma',
    langPopoverAria: 'Seleccionar idioma',
    langPopoverTitle: 'Idioma',

    // Style popover
    stylePopoverAria: 'Personalización de dados y tapete',
    styleTabsAria: 'Categorías de estilo',
    tabDice: 'Dados',
    tabMat: 'Tapete',
    tabCrest: 'Grabado',
    paneDiceTitle: 'Material y acabado',
    paneMatTitle: 'Color del tapete',
    paneCrestTitle: 'Grabado y clase de D&D',

    // Result banner
    youRolled: 'Has tirado',
    otherRolled: (name) => `${name} tiró`,
    secretBadge: 'Oculta',
    critD20: '✦ ¡20 NATURAL! CRÍTICO',
    fumbleD20: '💀 ¡PIFIA! • 1 NATURAL',
    critD100: '✦ ¡100 PERFECTO!',

    // Arena hint
    arenaHintHtml: 'Elige dados abajo, pulsa <kbd>Espacio</kbd> o desliza sobre el tapete para tirar',

    // Bottom control dock
    dockAria: 'Selector de dados y controles de tirada',
    instantTitle: 'Lanza al instante con un solo toque',
    instantLabel: 'Rápido',
    secretTitle: 'Tirada oculta de Máster — solo la ves tú, el resto de la sala no la verá',
    secretLabel: 'Oculta',
    modTitle: 'Suma o resta un modificador al total',
    modLabel: 'Mod',
    modMinusAria: 'Restar modificador',
    modPlusAria: 'Sumar modificador',
    clearPool: 'Limpiar',
    rollBtn: 'TIRAR',
    secretRollBtn: 'TIRADA OCULTA',
    diceCountShort: (n) => `${n} dados`,
    dieTitleInstant: (label) => `Pulsa para tirar 1${label}`,
    dieTitlePool: (label) => `Pulsa para añadir ${label} (clic derecho para quitar)`,
    dieRemoveOne: (label) => `Quitar un ${label}`,

    // History sidebar
    historyTitleHeading: 'Registro de Mesa',
    soloSession: 'Partida en solitario',
    closeHistoryAria: 'Cerrar historial',
    connectedDevices: 'En la mesa',
    shareJoin: 'Invitar / Unirse',
    recentRolls: 'Últimas tiradas',
    clearHistory: 'Borrar',
    emptyHistoryHtml: 'Aún no hay tiradas.<br/>¡Lanza un dado para empezar!',
    defaultPlayer: 'Jugador',
    youSuffix: ' (Tú)',
    replay3d: 'Repetir 3D',
    justNow: 'ahora',
    secAgo: (n) => `hace ${n}s`,
    minAgo: (n) => `hace ${n}m`,
    hourAgo: (n) => `hace ${n}h`,

    // Room modal
    modalTitle: 'Sala Multijugador en Directo',
    modalSubtitle: 'Tirad dados 3D juntos desde móviles, tablets y ordenadores',
    closeAria: 'Cerrar',
    displayNameLabel: 'Tu nombre en la mesa',
    displayNamePlaceholder: 'ej. Máster o Álex',
    modalDescHtml:
      'Crea una sala compartida o introduce un código para ver exactamente las mismas tiradas 3D en directo por internet. Activa <strong>Oculta</strong> en la barra inferior cuando quieras hacer tiradas privadas de Máster.',
    createRoomBtn: '✨ Crear nueva sala compartida',
    orJoinDivider: 'o únete a una sala',
    joinCodePlaceholder: 'CÓDIGO DE SALA (ej. K7M3P9)',
    joinRoomBtn: 'Unirse',
    shareableCodeLabel: 'CÓDIGO DE SALA',
    qrTitle: 'Escanéalo con otro móvil para entrar',
    copyCodeBtn: 'Copiar código',
    copyLinkBtn: 'Copiar enlace',
    localhostTipHtml:
      '<strong>Prueba local:</strong> Abre el enlace copiado en otra pestaña para probar la sincronización ahora mismo, o usa tu enlace de GitHub Pages para conectar móviles por internet.',
    leaveRoomBtn: 'Salir de la sala (volver a solitario)',

    // Connection statuses
    roomPillOnline: (code) => `Sala ${code}`,
    roomPillConnecting: (code) => `Sala ${code}…`,
    roomPillLocal: (code) => `Sala ${code} (Local)`,
    subtitleOnline: (code) => `Sala ${code} • En directo por internet`,
    subtitleConnecting: (code) => `Sala ${code} • Conectando…`,
    subtitleLocal: (code) => `Sala ${code} • Sincronización local`,
    statusOnline: 'Conectado en directo por internet',
    statusConnecting: 'Conectando al servidor en directo…',
    statusLocal: 'Sincronización local entre pestañas',

    // Toasts
    toastMaxDice: 'Máximo 20 dados por tirada',
    toastSynced: (n) =>
      n === 1 ? '1 tirada reciente sincronizada' : `${n} tiradas recientes sincronizadas`,
    toastDiceSet: (name) => `Dados: ${name}`,
    toastMat: (name) => `Tapete: ${name}`,
    toastEngraving: (name) => `Grabado: ${name}`,
    toastInstantOn: 'Modo rápido activado',
    toastInstantOff: 'Modo reserva de dados activado',
    toastSecretOn: 'Tirada oculta ACTIVADA — solo tú ves tus tiradas',
    toastSecretOff: 'Tirada pública ACTIVADA — visible para toda la sala',
    toastMuted: 'Sonido silenciado',
    toastUnmuted: 'Sonido activado',
    toastCreatedRoom: (code) => `Sala ${code} creada`,
    toastInvalidCode: 'Introduce un código de al menos 3 letras o números',
    toastJoinedRoom: (code) => `Te has unido a la sala ${code}`,
    toastJoinedShared: (code) => `Conectado a la sala ${code}`,
    toastCopiedCode: (code) => `Código copiado: ${code}`,
    toastRoomCodeFallback: (code) => `Código de sala: ${code}`,
    toastCopiedLink: '¡Enlace de invitación copiado!',
    toastCopyLinkFallback: 'Copia la dirección del navegador para invitar a otros',
    toastLeftRoom: 'Has salido de la sala — modo solitario',
    toastLanguageChanged: (label) => `Idioma: ${label}`,

    // Theme & mat labels
    diceThemes: {
      obsidian: { name: 'Obsidiana y oro', category: 'Resina pulida' },
      sapphire: { name: 'Zafiro nocturno', category: 'Resina pulida' },
      burnished_gold: { name: 'Oro bruñido', category: 'Metal forjado' },
      forged_iron: { name: 'Hierro y cobre', category: 'Metal forjado' },
      ruby: { name: 'Cristal rubí', category: 'Gema' },
      emerald: { name: 'Cuarzo esmeralda', category: 'Gema' },
      amethyst: { name: 'Joya amatista', category: 'Gema' },
      ivory: { name: 'Marfil perlado', category: 'Mármol veteado' },
    },
    trayThemes: {
      emerald: { name: 'Verde esmeralda', category: 'Terciopelo' },
      crimson: { name: 'Cuero carmesí', category: 'Cuero cosido' },
      obsidian: { name: 'Pizarra oscura', category: 'Terciopelo fino' },
      navy: { name: 'Azul real', category: 'Terciopelo' },
      amethyst: { name: 'Púrpura arcano', category: 'Terciopelo' },
      cognac: { name: 'Cuero de taberna', category: 'Cuero cosido' },
      teal: { name: 'Azul abisal', category: 'Terciopelo' },
      parchment: { name: 'Pergamino antiguo', category: 'Pergamino' },
    },
    engravings: {
      compass: { name: 'Brújula D20', group: 'Mesa' },
      none: { name: 'Liso', group: 'Mesa' },
      barbarian: { name: 'Bárbaro', group: 'Clase D&D' },
      bard: { name: 'Bardo', group: 'Clase D&D' },
      cleric: { name: 'Clérigo', group: 'Clase D&D' },
      druid: { name: 'Druida', group: 'Clase D&D' },
      fighter: { name: 'Guerrero', group: 'Clase D&D' },
      monk: { name: 'Monje', group: 'Clase D&D' },
      paladin: { name: 'Paladín', group: 'Clase D&D' },
      ranger: { name: 'Explorador', group: 'Clase D&D' },
      rogue: { name: 'Pícaro', group: 'Clase D&D' },
      sorcerer: { name: 'Hechicero', group: 'Clase D&D' },
      warlock: { name: 'Brujo', group: 'Clase D&D' },
      wizard: { name: 'Mago', group: 'Clase D&D' },
    },
  },

  ca: {
    pageTitle: 'DiceForge 3D — Daus 3D Multijugador en Directe',
    arenaAria: 'Tapet de daus 3D',

    // Top bar
    roomPillTitle: 'Connecta diversos dispositius per internet',
    connectDevices: 'Connectar sala',
    styleLabel: 'Estil',
    styleTitle: 'Personalitzar daus i tapet',
    soundTitle: 'Activar o silenciar el so',
    historyLabel: 'Historial',
    historyTitle: "Mostrar o amagar l'historial",
    langTitle: "Canviar d'idioma",
    langPopoverAria: 'Seleccionar idioma',
    langPopoverTitle: 'Idioma',

    // Style popover
    stylePopoverAria: 'Personalització de daus i tapet',
    styleTabsAria: "Categories d'estil",
    tabDice: 'Daus',
    tabMat: 'Tapet',
    tabCrest: 'Gravat',
    paneDiceTitle: 'Material i acabat',
    paneMatTitle: 'Color del tapet',
    paneCrestTitle: 'Gravat i classe de D&D',

    // Result banner
    youRolled: 'Has tirat',
    otherRolled: (name) => `${name} ha tirat`,
    secretBadge: 'Oculta',
    critD20: '✦ 20 NATURAL! CRÍTIC',
    fumbleD20: '💀 PÍFIA! • 1 NATURAL',
    critD100: '✦ 100 PERFECTE!',

    // Arena hint
    arenaHintHtml: 'Tria daus a sota, prem <kbd>Espai</kbd> o llisca pel tapet per tirar',

    // Bottom control dock
    dockAria: 'Selector de daus i controls de tirada',
    instantTitle: "Llança a l'instant amb un sol toc",
    instantLabel: 'Ràpid',
    secretTitle: 'Tirada oculta de Màster — només la veus tu, la resta de la sala no la veurà',
    secretLabel: 'Oculta',
    modTitle: 'Suma o resta un modificador al total',
    modLabel: 'Mod',
    modMinusAria: 'Restar modificador',
    modPlusAria: 'Sumar modificador',
    clearPool: 'Netejar',
    rollBtn: 'TIRAR',
    secretRollBtn: 'TIRADA OCULTA',
    diceCountShort: (n) => `${n} daus`,
    dieTitleInstant: (label) => `Prem per tirar 1${label}`,
    dieTitlePool: (label) => `Prem per afegir ${label} (clic dret per treure)`,
    dieRemoveOne: (label) => `Treure un ${label}`,

    // History sidebar
    historyTitleHeading: 'Registre de Taula',
    soloSession: 'Partida en solitari',
    closeHistoryAria: "Tancar l'historial",
    connectedDevices: 'A la taula',
    shareJoin: 'Convidar / Unir-se',
    recentRolls: 'Últimes tirades',
    clearHistory: 'Esborrar',
    emptyHistoryHtml: 'Encara no hi ha tirades.<br/>Llança un dau per començar!',
    defaultPlayer: 'Jugador',
    youSuffix: ' (Tu)',
    replay3d: 'Repetir 3D',
    justNow: 'ara',
    secAgo: (n) => `fa ${n}s`,
    minAgo: (n) => `fa ${n}m`,
    hourAgo: (n) => `fa ${n}h`,

    // Room modal
    modalTitle: 'Sala Multijugador en Directe',
    modalSubtitle: 'Tireu daus 3D junts des de mòbils, tauletes i ordinadors',
    closeAria: 'Tancar',
    displayNameLabel: 'El teu nom a la taula',
    displayNamePlaceholder: 'ex. Màster o Àlex',
    modalDescHtml:
      'Crea una sala compartida o introdueix un codi per veure exactament les mateixes tirades 3D en directe per internet. Activa <strong>Oculta</strong> a la barra inferior quan vulguis fer tirades privades de Màster.',
    createRoomBtn: '✨ Crear nova sala compartida',
    orJoinDivider: 'o uneix-te a una sala',
    joinCodePlaceholder: 'CODI DE SALA (ex. K7M3P9)',
    joinRoomBtn: 'Unir-se',
    shareableCodeLabel: 'CODI DE SALA',
    qrTitle: "Escaneja'l amb un altre mòbil per entrar",
    copyCodeBtn: 'Copiar codi',
    copyLinkBtn: 'Copiar enllaç',
    localhostTipHtml:
      "<strong>Prova local:</strong> Obre l'enllaç copiat en una altra pestanya per provar la sincronització ara mateix, o fes servir l'enllaç de GitHub Pages per connectar mòbils per internet.",
    leaveRoomBtn: 'Sortir de la sala (tornar a solitari)',

    // Connection statuses
    roomPillOnline: (code) => `Sala ${code}`,
    roomPillConnecting: (code) => `Sala ${code}…`,
    roomPillLocal: (code) => `Sala ${code} (Local)`,
    subtitleOnline: (code) => `Sala ${code} • En directe per internet`,
    subtitleConnecting: (code) => `Sala ${code} • Connectant…`,
    subtitleLocal: (code) => `Sala ${code} • Sincronització local`,
    statusOnline: 'Connectat en directe per internet',
    statusConnecting: 'Connectant al servidor en directe…',
    statusLocal: 'Sincronització local entre pestanyes',

    // Toasts
    toastMaxDice: 'Màxim 20 daus per tirada',
    toastSynced: (n) =>
      n === 1 ? '1 tirada recent sincronitzada' : `${n} tirades recents sincronitzades`,
    toastDiceSet: (name) => `Daus: ${name}`,
    toastMat: (name) => `Tapet: ${name}`,
    toastEngraving: (name) => `Gravat: ${name}`,
    toastInstantOn: 'Mode ràpid activat',
    toastInstantOff: 'Mode reserva de daus activat',
    toastSecretOn: 'Tirada oculta ACTIVADA — només tu veus les teves tirades',
    toastSecretOff: 'Tirada pública ACTIVADA — visible per a tota la sala',
    toastMuted: 'So silenciat',
    toastUnmuted: 'So activat',
    toastCreatedRoom: (code) => `Sala ${code} creada`,
    toastInvalidCode: "Introdueix un codi d'almenys 3 lletres o números",
    toastJoinedRoom: (code) => `T'has unit a la sala ${code}`,
    toastJoinedShared: (code) => `Connectat a la sala ${code}`,
    toastCopiedCode: (code) => `Codi copiat: ${code}`,
    toastRoomCodeFallback: (code) => `Codi de sala: ${code}`,
    toastCopiedLink: "Enllaç d'invitació copiat!",
    toastCopyLinkFallback: "Copia l'adreça del navegador per convidar altres persones",
    toastLeftRoom: 'Has sortit de la sala — mode solitari',
    toastLanguageChanged: (label) => `Idioma: ${label}`,

    // Theme & mat labels
    diceThemes: {
      obsidian: { name: 'Obsidiana i or', category: 'Resina polida' },
      sapphire: { name: 'Safir nocturn', category: 'Resina polida' },
      burnished_gold: { name: 'Or brunyit', category: 'Metall forjat' },
      forged_iron: { name: 'Ferro i coure', category: 'Metall forjat' },
      ruby: { name: 'Cristall robí', category: 'Gemma' },
      emerald: { name: 'Quars maragda', category: 'Gemma' },
      amethyst: { name: 'Joia ametista', category: 'Gemma' },
      ivory: { name: 'Vori perlat', category: 'Marbre vetejat' },
    },
    trayThemes: {
      emerald: { name: 'Verd maragda', category: 'Vellut' },
      crimson: { name: 'Cuir carmesí', category: 'Cuir cosit' },
      obsidian: { name: 'Pissarra fosca', category: 'Vellut fi' },
      navy: { name: 'Blau reial', category: 'Vellut' },
      amethyst: { name: 'Porpra arcà', category: 'Vellut' },
      cognac: { name: 'Cuir de taverna', category: 'Cuir cosit' },
      teal: { name: 'Blau abissal', category: 'Vellut' },
      parchment: { name: 'Pergamí antic', category: 'Pergamí' },
    },
    engravings: {
      compass: { name: 'Brúixola D20', group: 'Taula' },
      none: { name: 'Llis', group: 'Taula' },
      barbarian: { name: 'Bàrbar', group: 'Classe D&D' },
      bard: { name: 'Bard', group: 'Classe D&D' },
      cleric: { name: 'Clergue', group: 'Classe D&D' },
      druid: { name: 'Druida', group: 'Classe D&D' },
      fighter: { name: 'Guerrer', group: 'Classe D&D' },
      monk: { name: 'Monjo', group: 'Classe D&D' },
      paladin: { name: 'Paladí', group: 'Classe D&D' },
      ranger: { name: 'Explorador', group: 'Classe D&D' },
      rogue: { name: 'Murri', group: 'Classe D&D' },
      sorcerer: { name: 'Fetiller', group: 'Classe D&D' },
      warlock: { name: 'Bruixot', group: 'Classe D&D' },
      wizard: { name: 'Mag', group: 'Classe D&D' },
    },
  },
};

export function detectInitialLanguage() {
  const saved = localStorage.getItem('dice3d_lang');
  if (saved && TRANSLATIONS[saved]) return saved;

  const langs = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || 'en'];

  for (const raw of langs) {
    const code = String(raw || '').toLowerCase();
    if (code.startsWith('ca')) return 'ca';
    if (code.startsWith('es')) return 'es';
    if (code.startsWith('en')) return 'en';
  }
  return 'en';
}

export function getLangMeta(lang) {
  return SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];
}

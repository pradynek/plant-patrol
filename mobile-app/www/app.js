/**
 * Plant Patrol — Spot it, stop it
 * Apple-inspired UI, PWA Engine, Gemini 2.5 Flash Vision Classifier,
 * AI Townsperson & Ranger Verification, Alert & Passcode Dispatch,
 * Login / Nickname Profiles, and Light/Dark Settings.
 */

// Security: NEVER embed a raw Gemini API key in client-side JS, APK, IPA, or GitHub Pages!
// Configure `window.PLANT_PATROL_CONFIG.aiProxyUrl` (via config.js) to point at your
// backend proxy (see server/cloudflare-worker.js), which stores GEMINI_API_KEY securely
// as a private server-side secret (synced from GitHub Secret GEMINI_API_KEY).
const AI_PROXY_URL = (typeof window !== 'undefined' && window.PLANT_PATROL_CONFIG && window.PLANT_PATROL_CONFIG.aiProxyUrl)
  ? String(window.PLANT_PATROL_CONFIG.aiProxyUrl).replace(/\/$/, '')
  : '';
const SUPABASE_URL = (typeof window !== 'undefined' && window.PLANT_PATROL_CONFIG && window.PLANT_PATROL_CONFIG.supabaseUrl)
  ? String(window.PLANT_PATROL_CONFIG.supabaseUrl).replace(/\/$/, '')
  : '';
const SUPABASE_KEY = (typeof window !== 'undefined' && window.PLANT_PATROL_CONFIG && window.PLANT_PATROL_CONFIG.supabasePublishableKey)
  ? String(window.PLANT_PATROL_CONFIG.supabasePublishableKey)
  : '';
const AUTHORIZED_PASSCODES = Object.freeze({
  master: '3412',
  biohazard: '8821',
  council: '9044'
});
const VALID_CODES = Object.values(AUTHORIZED_PASSCODES);

// Owner account — password is stored strictly as a salted PBKDF2-SHA256 hash (100,000 iterations).
// The plaintext password is NEVER stored in source code, git, APK, IPA, or browser JS.
const OWNER_EMAIL = 'pradynekkare@gmail.com';
const OWNER_ACCOUNT_SEED = Object.freeze({
  id: 'usr-owner-prady',
  nickname: 'prady',
  email: OWNER_EMAIL,
  phone: '',
  role: 'Owner',
  avatar: 'shield',
  emailVerified: true,
  passwordSalt: '22f0c091d69ee4d8a32798ad770b29ba',
  passwordHash: 'd88e0c5ca1ab922e23ee009918ef694c193e5bd59629613f9c4cc32b61e22c8a',
  passwordIterations: 100000,
  verificationsCount: 0,
  createdAt: 'Owner'
});
const PROTECTED_ROLES = ['City Councilmember', 'Park Ranger'];

const AVATAR_PRESETS = [
  { id: 'leaf', icon: '🌿', bg: 'rgba(16, 185, 129, 0.22)' },
  { id: 'pine', icon: '🌲', bg: 'rgba(5, 150, 105, 0.22)' },
  { id: 'sun', icon: '🌻', bg: 'rgba(255, 159, 10, 0.22)' },
  { id: 'blossom', icon: '🌸', bg: 'rgba(255, 55, 95, 0.2)' },
  { id: 'mushroom', icon: '🍄', bg: 'rgba(255, 105, 97, 0.2)' },
  { id: 'shield', icon: '🛡️', bg: 'rgba(10, 132, 255, 0.22)' },
  { id: 'owl', icon: '🦉', bg: 'rgba(94, 92, 230, 0.22)' },
  { id: 'sprout', icon: '🌱', bg: 'rgba(48, 209, 88, 0.22)' }
];

const INITIAL_SIGHTINGS = [
  {
    id: 'sighting-1',
    species: 'Kudzu Vine',
    scientific: 'Pueraria montana var. lobata',
    dangerLevel: 'invasive',
    dangerTitle: 'Invasive — High Danger',
    threatScore: 95,
    description: 'Rapidly smothering native oak trees along the forest edge. Can grow up to 1 foot per day.',
    stopProtocol: [
      'Repeatedly cut vines to ground level bi-weekly to exhaust root reserves.',
      'Sever vines climbing trees near the base without pulling down heavy canopy limbs.',
      'Solarize small patches under heavy plastic sheeting in peak summer sun.'
    ],
    nativeAlternatives: 'Virginia Creeper, American Wisteria, or Trumpet Honeysuckle',
    imageUrl: 'assets/kudzu.webp',
    lat: 37.7749,
    lng: -122.4194,
    locationText: 'Golden Gate Park, Trailhead North',
    reportedBy: 'EcoWarden_SF',
    reportedAt: '2 hours ago',
    status: 'active',
    verifications: 6
  },
  {
    id: 'sighting-2',
    species: 'Japanese Knotweed',
    scientific: 'Reynoutria japonica',
    dangerLevel: 'invasive',
    dangerTitle: 'Invasive — High Danger',
    threatScore: 92,
    description: 'Thick hollow bamboo-like stems invading the riparian zone. Rhizomes can crack concrete and destabilize riverbanks.',
    stopProtocol: [
      'Do NOT dig or rototill without containment; 1 cm root fragments regenerate.',
      'Cut stems twice monthly during growing season and dry on tarps off the soil.',
      'Report large patches to watershed protection teams for targeted treatment.'
    ],
    nativeAlternatives: 'Red-osier Dogwood, Elderberry, or Goats Beard',
    imageUrl: 'assets/knotweed.webp',
    lat: 37.7833,
    lng: -122.4167,
    locationText: 'Presidio Valley Creek Bed',
    reportedBy: 'BayPatrol_Alex',
    reportedAt: 'Yesterday',
    status: 'active',
    verifications: 9
  },
  {
    id: 'sighting-3',
    species: 'Giant Hogweed',
    scientific: 'Heracleum mantegazzianum',
    dangerLevel: 'toxic',
    dangerTitle: 'Caution — Toxic Sap',
    threatScore: 88,
    description: 'Sap causes severe phytophotodermatitis (blistering burns in sunlight). Can reach 12–15 feet tall.',
    stopProtocol: [
      'DO NOT touch with bare skin. Wear waterproof gloves, eye protection, and long sleeves.',
      'Sever taproot 4–6 inches below soil line with a sharp spade before seeds mature.',
      'Bag seed heads tightly in contractor bags and dispose as trash—never compost.'
    ],
    nativeAlternatives: 'Cow Parsnip or Native Angelica',
    imageUrl: 'assets/hogweed.webp',
    lat: 37.769,
    lng: -122.448,
    locationText: 'Twin Peaks Hike Path East',
    reportedBy: 'HikeRanger_Jen',
    reportedAt: '3 days ago',
    status: 'active',
    verifications: 4
  },
  {
    id: 'sighting-4',
    species: 'Monarch Milkweed',
    scientific: 'Asclepias syriaca',
    dangerLevel: 'safe',
    dangerTitle: 'Safe / Beneficial Native',
    threatScore: 0,
    description: 'Essential host plant for Monarch butterfly caterpillars and a vital native pollinator wildflower.',
    stopProtocol: [
      'DO NOT remove! Protect this plant to support Monarch migration.',
      'Collect mature autumn seed pods to sow in local native gardens.'
    ],
    nativeAlternatives: 'Essential Native Wildflower',
    imageUrl: 'assets/milkweed.webp',
    lat: 37.755,
    lng: -122.42,
    locationText: 'Mission Dolores Community Garden',
    reportedBy: 'PollinatorPatrol',
    reportedAt: '4 days ago',
    status: 'cleared',
    verifications: 15
  },
  {
    id: 'sighting-5',
    species: 'Garlic Mustard',
    scientific: 'Alliaria petiolata',
    dangerLevel: 'invasive',
    dangerTitle: 'Invasive — Moderate Risk',
    threatScore: 78,
    description: 'Releases allelopathic compounds into soil that suppress native tree seedlings and beneficial fungi.',
    stopProtocol: [
      'Hand-pull the entire root system in spring before seed pods form.',
      'Bag and dispose offsite; pulled plants can still mature seeds on the ground.'
    ],
    nativeAlternatives: 'Wild Ginger, Foamflower, or Wild Geranium',
    imageUrl: 'assets/kudzu.webp',
    lat: 37.789,
    lng: -122.401,
    locationText: 'Embarcadero Coastal Trail',
    reportedBy: 'EcoWarden_SF',
    reportedAt: '5 days ago',
    status: 'cleared',
    verifications: 7
  }
];

const INITIAL_REVIEWS = [];

const STAR_LABELS = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Great', 5: 'Outstanding' };

const INITIAL_ROSTER = [];

// Known botanical risk lists used alongside live iNaturalist / GBIF / Wikipedia intelligence.
const KNOWN_INVASIVE_TAXA = [
  'reynoutria japonica', 'fallopia japonica', 'polygonum cuspidatum', 'pueraria montana',
  'rubus phoenicolasius', 'lythrum salicaria', 'ailanthus altissima', 'alliaria petiolata',
  'hedera helix', 'phragmites australis', 'tamarix', 'eichhornia crassipes', 'pontederia crassipes',
  'cytisus scoparius', 'carpobrotus edulis', 'rhamnus cathartica', 'lonicera maackii',
  'cirsium arvense', 'centaurea solstitialis', 'berberis thunbergii', 'celastrus orbiculatus',
  'rosa multiflora', 'elodea', 'hydrilla verticillata', 'kudzu', 'japanese knotweed', 'japanese wineberry'
];
const KNOWN_TOXIC_TAXA = [
  'heracleum mantegazzianum', 'giant hogweed', 'toxicodendron radicans', 'toxicodendron diversilobum',
  'toxicodendron vernix', 'poison ivy', 'poison oak', 'poison sumac', 'conium maculatum', 'poison hemlock',
  'cicuta', 'water hemlock', 'atropa belladonna', 'ricinus communis', 'nerium oleander', 'datura',
  'aconitum', 'digitalis purpurea', 'taxus baccata', 'dieffenbachia', 'parthenium hysterophorus', 'urtica dioica'
];

const SAMPLE_PLANT_PRESETS = {
  kudzu: {
    species: 'Kudzu Vine',
    scientific: 'Pueraria montana var. lobata',
    family: 'Fabaceae (Pea family)',
    dangerLevel: 'invasive',
    dangerTitle: 'Invasive — High Danger',
    threatScore: 95,
    confidenceScore: 98.2,
    isWeed: true,
    botanicalFeatures: [
      'Alternate compound leaves with 3 large hairy leaflets (up to 4 inches wide).',
      'Woody climbing vines covered in golden-brown hairs reaching 100 ft.',
      'Fragrant purple to magenta pea-like flower racemes in late summer.'
    ],
    lookalikeWarning: 'Do not confuse with native Virginia Creeper (which has 5 leaflets instead of 3).',
    description: 'High ecological threat. Rapidly smothers trees, breaks canopy stems, and blocks sunlight.',
    stopProtocol: [
      'Cut vines climbing up trees near ground level immediately.',
      'Hand-dig tuberous root crowns to exhaust regrowth energy.',
      'Monitor monthly for new shoots across spring and summer.'
    ],
    nativeAlternatives: 'Virginia Creeper or American Wisteria',
    imageUrl: 'assets/kudzu.webp'
  },
  knotweed: {
    species: 'Japanese Knotweed',
    scientific: 'Reynoutria japonica',
    family: 'Polygonaceae (Buckwheat family)',
    dangerLevel: 'invasive',
    dangerTitle: 'Invasive — High Danger',
    threatScore: 92,
    confidenceScore: 97.4,
    isWeed: true,
    botanicalFeatures: [
      'Hollow, jointed stems with reddish-purple speckles resembling bamboo.',
      'Broadly oval to triangular leaves with flat truncated bases.',
      'Creamy white feathery flower plumes appearing in late summer.'
    ],
    lookalikeWarning: 'True bamboo lacks reddish speckles and broad spade-shaped leaves.',
    description: 'Severe structural and ecological threat with rhizomes capable of penetrating asphalt and foundations.',
    stopProtocol: [
      'Do not chop stems into small fragments; pieces as tiny as 1 cm spread.',
      'Cut twice monthly to starve rhizomes, drying stems off soil.',
      'Solarize under heavy dark tarps for multiple seasons.'
    ],
    nativeAlternatives: 'Elderberry or Red-Osier Dogwood',
    imageUrl: 'assets/knotweed.webp'
  },
  hogweed: {
    species: 'Giant Hogweed',
    scientific: 'Heracleum mantegazzianum',
    family: 'Apiaceae (Carrot family)',
    dangerLevel: 'toxic',
    dangerTitle: 'Caution — Toxic Sap',
    threatScore: 88,
    confidenceScore: 99.1,
    isWeed: true,
    botanicalFeatures: [
      'Massive umbrella-shaped white flower heads up to 2.5 ft wide.',
      'Thick hollow stems (2–4 in) with coarse bristles and purple blotches.',
      'Deeply incised lobed leaves spanning up to 5 ft across.'
    ],
    lookalikeWarning: 'Native Cow Parsnip is shorter (under 6 ft) with solid green stems.',
    description: 'Dangerous phototoxic plant whose sap causes severe blistering burns when exposed to sunlight.',
    stopProtocol: [
      'Wear waterproof suits, rubber gloves, and eye protection.',
      'Slice taproot 5 inches below soil line with a heavy spade.',
      'Bag seed heads securely in heavy contractor bags for disposal.'
    ],
    nativeAlternatives: 'Cow Parsnip or Native Angelica',
    imageUrl: 'assets/hogweed.webp'
  },
  wineberry: {
    species: 'Japanese Wineberry',
    scientific: 'Rubus phoenicolasius',
    family: 'Rosaceae (Rose family)',
    dangerLevel: 'invasive',
    dangerTitle: 'Invasive — High Danger',
    threatScore: 91,
    confidenceScore: 98.6,
    isWeed: true,
    botanicalFeatures: [
      '3 heart-shaped serrated leaflets with silvery-white felted undersides.',
      'Bright orange-red berries wrapped in sticky reddish bristly husks.',
      'Arching canes densely coated in red glandular bristles.'
    ],
    lookalikeWarning: 'Native Allegheny Blackberry has green undersides and lacks dense red bristles.',
    description: 'High invasive threat forming dense spiny thickets that shade out native forest understory.',
    stopProtocol: [
      'Dig out entire root crown in early spring before fruiting.',
      'Cut arching canes at ground level to prevent tip-rooting.',
      'Bag canes and dispose offsite.'
    ],
    nativeAlternatives: 'Native Highbush Blueberry, Elderberry, or Allegheny Blackberry',
    imageUrl: 'assets/wineberry.webp'
  },
  milkweed: {
    species: 'Monarch Milkweed',
    scientific: 'Asclepias syriaca',
    family: 'Apocynaceae (Dogbane family)',
    dangerLevel: 'safe',
    dangerTitle: 'Safe / Beneficial Native',
    threatScore: 0,
    confidenceScore: 99.5,
    isWeed: false,
    botanicalFeatures: [
      'Fragrant globe-like umbels of pinkish-purple star flowers.',
      'Opposite broad oval leaves with prominent pale center veins.',
      'Milky white latex sap inside cut stems.'
    ],
    lookalikeWarning: 'Beneficial native asset — exclusive host plant for Monarch butterfly caterpillars.',
    description: 'Vital native pollinator wildflower supporting endangered Monarch caterpillars.',
    stopProtocol: [
      'Do NOT remove! Protect this beneficial native plant.',
      'Allow seed pods to mature naturally in autumn.'
    ],
    nativeAlternatives: 'Black-Eyed Susan, Purple Coneflower, or Bee Balm',
    imageUrl: 'assets/milkweed.webp'
  },
  rose: {
    species: 'Garden Rose',
    scientific: 'Rosa chinensis',
    family: 'Rosaceae (Rose family)',
    dangerLevel: 'safe',
    dangerTitle: 'Safe / Non-Weed Flower',
    threatScore: 0,
    confidenceScore: 99.2,
    isWeed: false,
    botanicalFeatures: [
      'Multi-petaled fragrant blossoms in red, pink, yellow, or white.',
      'Alternate compound leaves with 3–7 serrated ovate leaflets.',
      'Woody canes lined with sharp curved prickles.'
    ],
    lookalikeWarning: 'Confirmed safe ornamental flower — NOT an invasive weed.',
    description: 'Beloved flowering garden shrub providing color, fragrance, and nectar for pollinators.',
    stopProtocol: [
      'Water at soil base 1–2 times weekly to keep foliage dry.',
      'Deadhead spent blooms and prune dead canes in late winter.',
      'Top-dress with compost and mulch in early spring.'
    ],
    nativeAlternatives: 'Lavender, Salvia, Alliums, or Marigolds',
    imageUrl: 'assets/rose.svg'
  },
  sunflower: {
    species: 'Common Sunflower',
    scientific: 'Helianthus annuus',
    family: 'Asteraceae (Daisy family)',
    dangerLevel: 'safe',
    dangerTitle: 'Safe / Non-Weed Flower',
    threatScore: 0,
    confidenceScore: 99.4,
    isWeed: false,
    botanicalFeatures: [
      'Large golden ray florets framing a dark central seed disc.',
      'Broad, heart-shaped, coarsely toothed leaves arranged alternately.',
      'Tall erect fibrous stems reaching 5–12 feet.'
    ],
    lookalikeWarning: 'Confirmed safe native annual flower — NOT a weed.',
    description: 'Iconic North American annual producing nectar for bees and seeds for songbirds.',
    stopProtocol: [
      'Provide 6–8 hours of direct sunlight daily.',
      'Water deeply once weekly at the root zone.',
      'Leave dried seed heads standing in autumn to feed goldfinches.'
    ],
    nativeAlternatives: 'Zinnias, Cosmos, Cucumbers, or Squash',
    imageUrl: 'assets/sunflower.svg'
  },
  monstera: {
    species: 'Monstera Deliciosa',
    scientific: 'Monstera deliciosa',
    family: 'Araceae (Arum family)',
    dangerLevel: 'safe',
    dangerTitle: 'Safe / Non-Weed Houseplant',
    threatScore: 0,
    confidenceScore: 99.6,
    isWeed: false,
    botanicalFeatures: [
      'Glossy heart-shaped leaves with dramatic natural splits and perforations.',
      'Thick climbing aerial roots suited for moss poles.',
      'Lush evergreen tropical indoor growth habit.'
    ],
    lookalikeWarning: 'Confirmed safe indoor houseplant — NOT a weed.',
    description: 'Popular tropical houseplant native to Central American rainforests. Keep away from chewing pets.',
    stopProtocol: [
      'Place in bright, indirect indoor light.',
      'Water when top 2–3 inches of soil feel dry; drain thoroughly.',
      'Wipe dust off leaves periodically with a damp cloth.'
    ],
    nativeAlternatives: 'Golden Pothos, Snake Plant, or Philodendron',
    imageUrl: 'assets/monstera.svg'
  },
  basil: {
    species: 'Sweet Basil',
    scientific: 'Ocimum basilicum',
    family: 'Lamiaceae (Mint family)',
    dangerLevel: 'safe',
    dangerTitle: 'Safe / Non-Weed Culinary Herb',
    threatScore: 0,
    confidenceScore: 99.1,
    isWeed: false,
    botanicalFeatures: [
      'Glossy cupped opposite oval leaves with sweet peppery aroma.',
      'Square green herbaceous branching stems.',
      'Small white or lavender tubular flower spikes.'
    ],
    lookalikeWarning: 'Confirmed safe culinary herb — NOT a weed.',
    description: 'Tender aromatic herb grown for cooking, salads, and pesto while attracting honeybees.',
    stopProtocol: [
      'Pinch top stems above leaf nodes to encourage bushy growth.',
      'Keep soil evenly moist with 6+ hours of warm sunlight.',
      'Pinch off flower buds early for sweeter leaves.'
    ],
    nativeAlternatives: 'Tomatoes, Bell Peppers, Oregano, or Marigolds',
    imageUrl: 'assets/basil.svg'
  }
};

class PlantPatrolApp {
  constructor() {
    this.settings = this.loadSettings();
    this.sightings = this.loadJSON('plant_patrol_sightings_v3', SUPABASE_URL ? [] : INITIAL_SIGHTINGS);
    this.roster = this.loadJSON('plant_patrol_roster_v4', INITIAL_ROSTER);
    this.outbox = this.loadJSON('plant_patrol_outbox_v3', []);
    this.highAdminEmails = this.loadJSON('plant_patrol_high_admins_v1', []);
    this.users = this.loadAccounts();
    this.currentUser = this.loadJSON('plant_patrol_current_user_v4', null);
    this.pendingSignup = null;
    this.otpCooldownUntil = 0;
    this.verifiedOfficial = this.loadJSON('plant_patrol_verified_v3', null);
    this.reviews = this.loadJSON('plant_patrol_reviews_v2', INITIAL_REVIEWS);

    this.currentFilter = 'all';
    this.feedFilter = 'all';
    this.rosterRoleFilter = 'all';
    this.reviewFilter = 'all';
    this.selectedReviewStars = 5;
    this.activeMapLayer = 'auto';
    this.activeTab = 'map';
    this.activeAlertsSubTab = 'signup';
    this.unreadAlerts = 0;

    this.selectedImageData = null;
    this.selectedFileName = '';
    this.activeAnalysisResult = null;
    this.isPresetSample = false;
    this.selectedLoginAvatar = AVATAR_PRESETS[0].id;
    this.selectedEditAvatar = AVATAR_PRESETS[0].id;
    this.webcamStream = null;
    this.deferredInstallPrompt = null;
    this.map = null;
    this.markersLayer = null;
    this.tempLocationMarker = null;

    this.init();
  }

  /* ---------- Utilities ---------- */
  escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return Array.isArray(fallback) ? fallback.map(x => ({ ...x })) : fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch {
      return Array.isArray(fallback) ? fallback.map(x => ({ ...x })) : fallback;
    }
  }

  saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('Storage write skipped:', e);
    }
  }

  loadSettings() {
    const saved = this.loadJSON('plant_patrol_settings_v3', null);
    const theme = localStorage.getItem('plant_patrol_theme') || (saved && saved.theme) || 'system';
    return {
      theme,
      autoAlert: saved?.autoAlert !== false,
      browserNotif: Boolean(saved?.browserNotif),
      webhookUrl: saved?.webhookUrl || '',
      appStoreUrl: saved?.appStoreUrl || '',
      playStoreUrl: saved?.playStoreUrl || ''
    };
  }

  saveSettings() {
    localStorage.setItem('plant_patrol_theme', this.settings.theme);
    this.saveJSON('plant_patrol_settings_v3', this.settings);
  }

  initLucide() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      if (document.querySelector('i[data-lucide]')) {
        window.lucide.createIcons();
      }
    }
  }

  formatPhone(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (digits.length === 10) {
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
    if (digits.length === 11 && digits.startsWith('1')) {
      return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
    }
    return String(phone || '').trim();
  }

  getAvatar(avatarId) {
    return AVATAR_PRESETS.find(a => a.id === avatarId) || AVATAR_PRESETS[0];
  }

  isDangerous(item) {
    return item && (item.dangerLevel === 'invasive' || item.dangerLevel === 'toxic');
  }

  getPasscodesForRole(role) {
    const r = String(role || '').toLowerCase();
    if (r.includes('council')) return [AUTHORIZED_PASSCODES.master, AUTHORIZED_PASSCODES.biohazard, AUTHORIZED_PASSCODES.council];
    if (r.includes('ranger')) return [AUTHORIZED_PASSCODES.master, AUTHORIZED_PASSCODES.biohazard];
    return [AUTHORIZED_PASSCODES.master];
  }

  extractJSON(rawText) {
    const cleaned = String(rawText || '').trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/, '');
    return JSON.parse(cleaned);
  }

  /* ---------- Toast Notification Banner ---------- */
  showToast(title, msg = '', type = 'info', actionLabel = null, onAction = null, duration = 4200) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const iconMap = {
      success: 'check-circle-2',
      danger: 'siren',
      warn: 'alert-triangle',
      info: 'sparkles'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <div class="toast-icon"><i data-lucide="${iconMap[type] || 'info'}"></i></div>
      <div class="toast-body">
        <div class="toast-title">${this.escapeHtml(title)}</div>
        ${msg ? `<div class="toast-msg">${this.escapeHtml(msg)}</div>` : ''}
      </div>
      ${actionLabel ? `<button type="button" class="toast-action">${this.escapeHtml(actionLabel)}</button>` : ''}
    `;

    const btn = toast.querySelector('.toast-action');
    if (btn && typeof onAction === 'function') {
      btn.addEventListener('click', () => {
        onAction();
        dismiss();
      });
    }

    const dismiss = () => {
      if (toast.classList.contains('leaving')) return;
      toast.classList.add('leaving');
      setTimeout(() => toast.remove(), 290);
    };

    toast.addEventListener('click', (e) => {
      if (e.target !== btn) dismiss();
    });

    container.appendChild(toast);
    this.initLucide();
    setTimeout(dismiss, duration);
  }

  /* ---------- Boot Sequence ---------- */
  init() {
    this.applyTheme(this.settings.theme, true);
    this.watchSystemTheme();
    this.initNavigation();
    this.initMap();
    this.initScanner();
    this.initModals();
    this.initLoginSystem();
    this.initSettingsModal();
    this.initAlertsPortal();
    this.initReviews();
    this.initPWA();

    this.renderSightingsFeed();
    this.renderRoster();
    this.renderOutbox();
    this.renderVault();
    this.renderReviews();
    this.updateStatsBar();
    this.updateHeaderProfile();
    this.updateBadges();
    this.initLucide();

    if (this.hasSupabase()) {
      this.syncSightingsFromCloud();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') this.syncSightingsFromCloud();
      });
    }

    // Update sliding indicators after fonts/layout settle
    requestAnimationFrame(() => {
      this.positionIndicator('mainNav', 'mainNavIndicator', '.nav-tab.active');
      this.positionIndicator('alertsSubNav', 'alertsSubIndicator', '.sub-tab.active');
    });
    let resizeRaf = 0;
    window.addEventListener('resize', () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        this.positionIndicator('mainNav', 'mainNavIndicator', '.nav-tab.active');
        this.positionIndicator('alertsSubNav', 'alertsSubIndicator', '.sub-tab.active');
      });
    });

    // Handle PWA shortcut hashes
    if (window.location.hash === '#scan') {
      setTimeout(() => this.openScannerModal(), 250);
    } else if (window.location.hash === '#alerts') {
      this.switchTab('alerts');
    } else if (window.location.hash === '#mobile') {
      this.switchTab('mobile');
    } else if (window.location.hash === '#reviews') {
      this.switchTab('reviews');
    }
  }

  /* ---------- Theme (Light / Dark / System) ---------- */
  resolveTheme(pref) {
    if (pref === 'light' || pref === 'dark') return pref;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  applyTheme(pref, silent = false) {
    this.settings.theme = pref;
    const resolved = this.resolveTheme(pref);
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-theme-pref', pref);

    const meta = document.getElementById('metaThemeColor');
    if (meta) meta.setAttribute('content', resolved === 'light' ? '#f5f5f7' : '#090c0a');

    document.querySelectorAll('#themeSegmented .seg-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-theme-option') === pref);
    });

    this.saveSettings();
    this.syncMapBaseLayer();

    if (!silent) {
      const label = pref === 'system' ? `Auto (${resolved === 'light' ? 'Light' : 'Dark'})` : (pref === 'light' ? 'Light Mode' : 'Dark Mode');
      this.showToast(`Theme updated to ${label}`, '', 'info', null, null, 2000);
    }
  }

  watchSystemTheme() {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const handler = () => {
      if (this.settings.theme === 'system') this.applyTheme('system', true);
    };
    if (mq.addEventListener) mq.addEventListener('change', handler);
    else if (mq.addListener) mq.addListener(handler);
  }

  /* ---------- Navigation & Sliding Pill ---------- */
  positionIndicator(navId, indicatorId, activeSelector) {
    const nav = document.getElementById(navId);
    const indicator = document.getElementById(indicatorId);
    if (!nav || !indicator) return;
    const active = nav.querySelector(activeSelector);
    if (!active || active.offsetWidth === 0) {
      indicator.style.opacity = '0';
      return;
    }
    indicator.style.opacity = '1';
    indicator.style.width = `${active.offsetWidth}px`;
    indicator.style.transform = `translateX(${active.offsetLeft - 4}px)`;
  }

  switchTab(tabName) {
    this.activeTab = tabName;

    document.querySelectorAll('#mainNav .nav-tab').forEach(t => {
      t.classList.toggle('active', t.getAttribute('data-tab') === tabName);
    });

    document.querySelectorAll('#mobileTabbar .mtab[data-tab]').forEach(t => {
      t.classList.toggle('active', t.getAttribute('data-tab') === tabName);
    });

    document.querySelectorAll('.view-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `view-${tabName}`);
    });

    requestAnimationFrame(() => {
      this.positionIndicator('mainNav', 'mainNavIndicator', '.nav-tab.active');
      if (tabName === 'alerts') {
        this.positionIndicator('alertsSubNav', 'alertsSubIndicator', '.sub-tab.active');
      }
      if (tabName === 'map' && this.map) {
        setTimeout(() => this.map.invalidateSize(), 220);
      }
      if ((tabName === 'map' || tabName === 'sightings') && this.hasSupabase()) {
        this.syncSightingsFromCloud();
      }
    });

    window.scrollTo(0, 0);
  }

  switchAlertsSubTab(subtab) {
    this.activeAlertsSubTab = subtab;
    document.querySelectorAll('#alertsSubNav .sub-tab').forEach(t => {
      t.classList.toggle('active', t.getAttribute('data-subtab') === subtab);
    });
    document.querySelectorAll('#view-alerts .sub-panel').forEach(p => {
      p.classList.toggle('active', p.id === `subtab-${subtab}`);
    });
    if (subtab === 'outbox') {
      this.unreadAlerts = 0;
      this.updateBadges();
    }
    requestAnimationFrame(() => {
      this.positionIndicator('alertsSubNav', 'alertsSubIndicator', '.sub-tab.active');
    });
  }

  initNavigation() {
    document.getElementById('brandHomeBtn')?.addEventListener('click', () => this.switchTab('map'));

    document.querySelectorAll('#mainNav .nav-tab').forEach(tab => {
      tab.addEventListener('click', () => this.switchTab(tab.getAttribute('data-tab')));
    });

    document.querySelectorAll('#mobileTabbar .mtab[data-tab]').forEach(tab => {
      tab.addEventListener('click', () => this.switchTab(tab.getAttribute('data-tab')));
    });

    document.getElementById('mobileScanBtn')?.addEventListener('click', () => this.openScannerModal());

    const moreSheet = document.getElementById('mobileMoreSheet');
    document.getElementById('mobileMoreBtn')?.addEventListener('click', () => moreSheet?.classList.add('active'));
    document.getElementById('closeMoreSheetBtn')?.addEventListener('click', () => moreSheet?.classList.remove('active'));
    moreSheet?.querySelectorAll('[data-sheet-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-sheet-action');
        moreSheet.classList.remove('active');
        if (act === 'signin') this.openLoginModal('signin');
        else if (act === 'signup') this.openLoginModal('signup');
        else if (act === 'profile' || act === 'login') this.openLoginModal('signin');
        else if (act === 'settings') this.openSettingsModal();
        else this.switchTab(act);
      });
    });

    document.getElementById('openOutboxQuickBtn')?.addEventListener('click', () => {
      this.switchTab('alerts');
      this.switchAlertsSubTab('outbox');
    });

    // Feed search & filters
    document.getElementById('feedSearchInput')?.addEventListener('input', () => this.renderSightingsFeed());
    document.querySelectorAll('#feedFilterGroup .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#feedFilterGroup .seg-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.feedFilter = btn.getAttribute('data-feed-filter');
        this.renderSightingsFeed();
      });
    });

    // Map danger filters
    document.querySelectorAll('#mapFilterGroup .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#mapFilterGroup .seg-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentFilter = btn.getAttribute('data-filter');
        this.renderMapMarkers();
      });
    });

    // Map layers
    document.querySelectorAll('#mapLayerGroup .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#mapLayerGroup .seg-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.activeMapLayer = btn.getAttribute('data-layer');
        this.syncMapBaseLayer();
      });
    });

    document.getElementById('locateMeBtn')?.addEventListener('click', () => this.locateUser());
    document.getElementById('mapAddSightingBtn')?.addEventListener('click', () => this.openScannerModal());
  }

  /* ---------- Map ---------- */
  initMap() {
    const el = document.getElementById('leafletMap');
    if (!el || typeof L === 'undefined') return;

    this.esriDarkLayer = L.layerGroup([
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16, attribution: '&copy; Esri, HERE, Garmin'
      }),
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16
      })
    ]);
    this.gmapsLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      maxZoom: 20, attribution: '&copy; Google Maps'
    });
    this.satelliteLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
      maxZoom: 20, attribution: '&copy; Google Satellite'
    });

    this.map = L.map('leafletMap', {
      zoomControl: true,
      minZoom: 2,
      preferCanvas: true,
      zoomAnimation: true,
      fadeAnimation: true
    }).setView([37.7749, -122.4194], 12);
    this.markersLayer = L.layerGroup().addTo(this.map);
    this.syncMapBaseLayer();
    this.renderMapMarkers();
    setTimeout(() => this.map?.invalidateSize(), 150);

    this.map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      if (this.tempLocationMarker) this.map.removeLayer(this.tempLocationMarker);

      const container = document.createElement('div');
      container.className = 'popup-card';
      container.innerHTML = `
        <div class="popup-title">Selected Location</div>
        <div class="popup-loc" style="margin:4px 0 10px;">Lat ${lat.toFixed(4)}, Lng ${lng.toFixed(4)}</div>
        <button type="button" class="btn btn-primary btn-sm btn-block" data-tag-here>Tag Plant Here</button>
        <button type="button" class="btn btn-secondary btn-sm btn-block" style="margin-top:6px;" data-clear-pin>Clear Pin</button>
      `;
      container.querySelector('[data-tag-here]').addEventListener('click', () => {
        this.openSightingFormWithCoords(lat, lng);
      });
      container.querySelector('[data-clear-pin]').addEventListener('click', () => {
        this.clearSelectedMapMarker();
      });

      this.tempLocationMarker = L.marker([lat, lng]).addTo(this.map).bindPopup(container).openPopup();
    });

    // Address search
    const input = document.getElementById('mapAddressSearchInput');
    const runSearch = async () => {
      const q = input?.value.trim();
      if (!q) return;
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (data && data.length > 0) {
          const first = data[0];
          const lat = parseFloat(first.lat);
          const lon = parseFloat(first.lon);
          this.map.flyTo([lat, lon], 14, { duration: 1.2 });

          const card = document.createElement('div');
          card.className = 'popup-card';
          card.innerHTML = `
            <div class="popup-title">${this.escapeHtml(first.display_name.split(',')[0])}</div>
            <div class="popup-loc">${this.escapeHtml(first.display_name)}</div>
            <button type="button" class="btn btn-primary btn-sm btn-block" data-tag-search>Tag Plant Here</button>
          `;
          card.querySelector('[data-tag-search]').addEventListener('click', () => {
            this.openSightingFormWithCoords(lat, lon, first.display_name);
          });
          L.marker([lat, lon]).addTo(this.map).bindPopup(card).openPopup();
        } else {
          this.showToast('Location not found', 'Try a city, park name, or full address.', 'warn');
        }
      } catch {
        this.showToast('Search unavailable', 'Check your internet connection.', 'danger');
      }
    };
    document.getElementById('mapAddressSearchBtn')?.addEventListener('click', runSearch);
    input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') runSearch(); });
  }

  syncMapBaseLayer() {
    if (!this.map) return;
    [this.esriDarkLayer, this.gmapsLayer, this.satelliteLayer].forEach(layer => {
      if (layer && this.map.hasLayer(layer)) this.map.removeLayer(layer);
    });
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (this.activeMapLayer === 'satellite') {
      this.satelliteLayer?.addTo(this.map);
    } else if (this.activeMapLayer === 'gmaps' || (this.activeMapLayer === 'auto' && isLight)) {
      this.gmapsLayer?.addTo(this.map);
    } else {
      this.esriDarkLayer?.addTo(this.map);
    }
  }

  renderMapMarkers() {
    if (!this.markersLayer) return;
    this.markersLayer.clearLayers();

    const filtered = this.sightings.filter(s => this.currentFilter === 'all' || s.dangerLevel === this.currentFilter);

    filtered.forEach(s => {
      const color = s.dangerLevel === 'toxic' ? '#ff9f0a' : s.dangerLevel === 'safe' ? '#30d158' : '#ff3b30';
      const icon = L.divIcon({
        html: `<div class="map-pin-wrap" style="background:${color};"><span class="map-pin-inner"></span></div>`,
        className: 'custom-leaflet-pin',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
      });

      const badgeClass = s.dangerLevel === 'invasive' ? 'danger' : s.dangerLevel === 'toxic' ? 'warn' : 'safe';
      const badgeLabel = s.dangerLevel === 'invasive' ? 'Invasive' : s.dangerLevel === 'toxic' ? 'Toxic' : 'Native';

      const popup = document.createElement('div');
      popup.className = 'popup-card';
      popup.innerHTML = `
        <img src="${this.escapeHtml(s.imageUrl)}" alt="${this.escapeHtml(s.species)}">
        <div class="popup-title">${this.escapeHtml(s.species)}</div>
        <div class="popup-sci">${this.escapeHtml(s.scientific)}</div>
        <div class="popup-badges">
          <span class="badge-chip ${badgeClass}">${badgeLabel}</span>
          <span class="badge-chip soft-neutral">${s.status === 'cleared' ? 'Cleared' : 'Active'}</span>
        </div>
        <div class="popup-loc">${this.escapeHtml(s.locationText)}</div>
        <button type="button" class="btn ${s.status === 'cleared' ? 'btn-secondary' : 'btn-primary'} btn-sm btn-block" data-toggle-status>
          ${s.status === 'cleared' ? 'Re-open Spot' : 'Mark Cleared'}
        </button>
      `;
      popup.querySelector('[data-toggle-status]').addEventListener('click', () => {
        this.toggleSightingStatus(s.id);
      });

      L.marker([s.lat, s.lng], { icon }).bindPopup(popup).addTo(this.markersLayer);
    });
  }

  clearSelectedMapMarker() {
    if (this.tempLocationMarker && this.map) {
      this.map.removeLayer(this.tempLocationMarker);
      this.tempLocationMarker = null;
    }
  }

  locateUser() {
    if (!('geolocation' in navigator)) {
      this.showToast('Geolocation unsupported', 'Your browser does not support GPS lookup.', 'warn');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        this.map?.flyTo([coords.latitude, coords.longitude], 14, { duration: 1.2 });
        L.marker([coords.latitude, coords.longitude]).addTo(this.map).bindPopup('<div class="popup-card"><div class="popup-title">Your Location</div></div>').openPopup();
      },
      () => this.showToast('Location unavailable', 'Allow location access to center on your position.', 'warn')
    );
  }

  /* ---------- Sightings Feed ---------- */
  renderSightingsFeed() {
    const grid = document.getElementById('sightingsGrid');
    if (!grid) return;
    const q = (document.getElementById('feedSearchInput')?.value || '').toLowerCase().trim();

    const list = this.sightings.filter(s => {
      const hit = !q || s.species.toLowerCase().includes(q) || s.scientific.toLowerCase().includes(q) || s.locationText.toLowerCase().includes(q) || s.reportedBy.toLowerCase().includes(q);
      if (!hit) return false;
      if (this.feedFilter === 'active') return s.status === 'active' && this.isDangerous(s);
      if (this.feedFilter === 'controlled') return s.status === 'cleared';
      if (this.feedFilter === 'safe') return s.dangerLevel === 'safe';
      return true;
    });

    if (list.length === 0) {
      grid.innerHTML = `<div class="surface-card empty-state" style="grid-column:1/-1;"><i data-lucide="search-x"></i><h4>No sightings match</h4><p>Try clearing your filter or scan a plant to add a new report.</p></div>`;
      this.initLucide();
      return;
    }

    grid.innerHTML = list.map(s => {
      const badgeCls = s.dangerLevel === 'invasive' ? 'danger' : s.dangerLevel === 'toxic' ? 'warn' : 'safe';
      const statusChip = s.status === 'cleared' ? `<span class="badge-chip soft-safe">Cleared</span>` : '';
      return `
        <article class="plant-card">
          <div class="plant-card-media">
            <img src="${this.escapeHtml(s.imageUrl)}" alt="${this.escapeHtml(s.species)}" loading="lazy" decoding="async">
            <div class="media-badge-wrap">
              <span class="badge-chip ${badgeCls}">${this.escapeHtml(s.dangerTitle)}</span>
              ${statusChip}
            </div>
          </div>
          <div class="plant-card-body">
            <h3 class="plant-card-title">${this.escapeHtml(s.species)}</h3>
            <div class="plant-card-sci">${this.escapeHtml(s.scientific)}</div>
            <p class="plant-card-desc">${this.escapeHtml(s.description)}</p>
            <div class="plant-card-meta">
              <span><i data-lucide="map-pin"></i>${this.escapeHtml(s.locationText)}</span>
              <span><i data-lucide="user"></i>${this.escapeHtml(s.reportedBy)}</span>
            </div>
            <div class="plant-card-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-verify-id="${this.escapeHtml(s.id)}">
                <i data-lucide="thumbs-up"></i><span>${s.verifications}</span>
              </button>
              <button type="button" class="btn ${s.status === 'cleared' ? 'btn-secondary' : 'btn-primary'} btn-sm" data-toggle-id="${this.escapeHtml(s.id)}">
                <span>${s.status === 'cleared' ? 'Cleared' : 'Mark Cleared'}</span>
              </button>
              ${this.canRemoveOfficial() ? `
                <button type="button" class="btn btn-danger-soft btn-sm btn-feed-del" data-del-sighting="${this.escapeHtml(s.id)}" title="Remove from feed (Owner / High Admin)" aria-label="Remove from feed">
                  <i data-lucide="trash-2"></i>
                </button>
              ` : ''}
            </div>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-verify-id]').forEach(btn => {
      btn.addEventListener('click', () => this.verifySighting(btn.getAttribute('data-verify-id')));
    });
    grid.querySelectorAll('[data-toggle-id]').forEach(btn => {
      btn.addEventListener('click', () => this.toggleSightingStatus(btn.getAttribute('data-toggle-id')));
    });
    grid.querySelectorAll('[data-del-sighting]').forEach(btn => {
      btn.addEventListener('click', () => this.removeSightingFromFeed(btn.getAttribute('data-del-sighting')));
    });
    this.initLucide();
  }

  removeSightingFromFeed(id) {
    if (!this.canRemoveOfficial()) {
      this.showToast('Access Denied', 'Only the Owner or High Admins can remove feed sightings.', 'danger');
      return;
    }
    const item = this.sightings.find(s => s.id === id);
    if (!item) return;
    if (!confirm(`Remove "${item.species}" (reported by ${item.reportedBy}) from the sightings feed?`)) return;
    this.sightings = this.sightings.filter(s => s.id !== id);
    this.saveJSON('plant_patrol_sightings_v3', this.sightings);
    this.updateStatsBar();
    this.renderMapMarkers();
    this.renderSightingsFeed();
    this.showToast('Removed from feed', `${item.species} was deleted.`, 'info');
    if (this.hasSupabase()) {
      this.supabaseRest(`/rest/v1/sightings?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(err => {
        console.warn('Supabase delete failed:', err);
        this.showToast('Cloud sync warning', 'Could not delete from cloud database.', 'warn');
      });
    }
  }

  /* ---------- Supabase Shared Cloud Sightings Sync ---------- */
  hasSupabase() {
    return Boolean(SUPABASE_URL && SUPABASE_KEY);
  }

  async supabaseRest(path, options = {}) {
    if (!this.hasSupabase()) return null;
    const res = await fetch(`${SUPABASE_URL}${path}`, {
      method: options.method || 'GET',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    if (!res.ok) {
      const msg = await res.text().catch(() => '');
      throw new Error(`Supabase HTTP ${res.status}: ${msg}`);
    }
    if (res.status === 204) return null;
    const txt = await res.text();
    return txt ? JSON.parse(txt) : null;
  }

  mapDbRowToSighting(row) {
    return {
      id: row.id,
      species: row.species,
      scientific: row.scientific || '',
      dangerLevel: row.danger_level || 'safe',
      dangerTitle: row.danger_title || 'Safe / Beneficial Plant',
      threatScore: Number(row.threat_score || 0),
      description: row.description || '',
      stopProtocol: Array.isArray(row.stop_protocol) ? row.stop_protocol : [],
      nativeAlternatives: row.native_alternatives || '',
      imageUrl: row.image_url || 'assets/leaf-mark.png',
      lat: Number(row.lat || 37.7749),
      lng: Number(row.lng || -122.4194),
      locationText: row.location_text || '',
      reportedBy: row.reported_by || 'Patroller',
      reportedAt: row.reported_at || 'Recently',
      status: row.status || 'active',
      verifications: Number(row.verifications || 1)
    };
  }

  mapSightingToDbRow(s) {
    const img = String(s.imageUrl || 'assets/leaf-mark.png');
    return {
      id: s.id,
      species: s.species,
      scientific: s.scientific || '',
      danger_level: ['safe', 'invasive', 'toxic'].includes(s.dangerLevel) ? s.dangerLevel : 'safe',
      danger_title: s.dangerTitle || 'Safe / Beneficial Plant',
      threat_score: Number(s.threatScore || 0),
      description: s.description || '',
      stop_protocol: Array.isArray(s.stopProtocol) ? s.stopProtocol : [],
      native_alternatives: s.nativeAlternatives || '',
      image_url: img.length > 180000 ? 'assets/leaf-mark.png' : img,
      lat: Number(s.lat || 37.7749),
      lng: Number(s.lng || -122.4194),
      location_text: s.locationText || '',
      reported_by: s.reportedBy || 'Patroller',
      reported_at: s.reportedAt || 'Just now',
      status: s.status === 'cleared' ? 'cleared' : 'active',
      verifications: Number(s.verifications || 1)
    };
  }

  async syncSightingsFromCloud() {
    if (!this.hasSupabase()) return;
    try {
      const rows = await this.supabaseRest('/rest/v1/sightings?select=*&order=created_at.desc');
      if (!Array.isArray(rows)) return;
      this.sightings = rows.map(r => this.mapDbRowToSighting(r));
      this.saveJSON('plant_patrol_sightings_v3', this.sightings);
      this.updateStatsBar();
      this.renderMapMarkers();
      this.renderSightingsFeed();
    } catch (err) {
      console.warn('Supabase sync failed, using local cache:', err);
    }
  }

  updateStatsBar() {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('statTotalSpotted', this.sightings.length);
    set('statInvasive', this.sightings.filter(s => s.dangerLevel === 'invasive' || s.dangerLevel === 'toxic').length);
    set('statCleared', this.sightings.filter(s => s.status === 'cleared').length);
  }

  updateBadges() {
    const dirPill = document.getElementById('directoryCountPill');
    if (dirPill) dirPill.textContent = this.roster.length;

    const outPill = document.getElementById('outboxCountPill');
    if (outPill) {
      outPill.textContent = this.outbox.length;
      outPill.classList.toggle('hidden', this.outbox.length === 0);
    }

    const navBadge = document.getElementById('navAlertsBadge');
    const headerBadge = document.getElementById('headerOutboxBadge');
    const mobileDot = document.getElementById('mobileAlertsDot');

    [navBadge, headerBadge].forEach(el => {
      if (!el) return;
      el.textContent = this.unreadAlerts;
      el.classList.toggle('hidden', this.unreadAlerts <= 0);
    });
    if (mobileDot) mobileDot.classList.toggle('hidden', this.unreadAlerts <= 0);
  }

  // Protected clearance status toggle — NEVER reveals the passcode on failure!
  toggleSightingStatus(id) {
    const item = this.sightings.find(s => s.id === id);
    if (!item) return;

    const entered = prompt('Authorized Clearance Required:\n\nEnter your authorized clearance code to update this sighting status:');
    if (entered === null) return;

    if (VALID_CODES.includes(entered.trim())) {
      item.status = item.status === 'cleared' ? 'active' : 'cleared';
      this.saveJSON('plant_patrol_sightings_v3', this.sightings);
      this.updateStatsBar();
      this.renderMapMarkers();
      this.renderSightingsFeed();
      if (this.hasSupabase()) {
        this.supabaseRest(`/rest/v1/sightings?id=eq.${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: { status: item.status }
        }).catch(err => console.warn('Supabase status update failed:', err));
      }
      this.showToast(
        item.status === 'cleared' ? 'Sighting marked cleared' : 'Sighting re-opened',
        `${item.species} status updated.`,
        'success'
      );
    } else {
      alert('Access Denied. Invalid clearance code. Only authorized personnel can change sighting status.');
    }
  }

  verifySighting(id) {
    const item = this.sightings.find(s => s.id === id);
    if (!item) return;
    item.verifications += 1;
    this.saveJSON('plant_patrol_sightings_v3', this.sightings);
    if (this.hasSupabase()) {
      this.supabaseRest(`/rest/v1/sightings?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: { verifications: item.verifications }
      }).catch(err => console.warn('Supabase verify update failed:', err));
    }

    if (this.currentUser) {
      this.currentUser.verificationsCount = (this.currentUser.verificationsCount || 0) + 1;
      this.persistCurrentUser();
    }

    this.renderSightingsFeed();
    this.showToast('Verification recorded', `Thanks${this.currentUser ? `, ${this.currentUser.nickname}` : ''} for confirming ${item.species}.`, 'success', null, null, 2400);
  }

  /* ---------- Modals ---------- */
  initModals() {
    const pairs = [
      ['openScannerBtn', () => this.openScannerModal()],
      ['closeScannerBtn', () => this.closeModal('scannerModal')],
      ['closeResultBtn', () => this.closeModal('resultModal')],
      ['closeSightingModalBtn', () => this.closeModal('newSightingModal')],
      ['cancelSightingBtn', () => this.closeModal('newSightingModal')],
      ['openSignInBtn', () => this.openLoginModal('signin')],
      ['openCreateAccountBtn', () => this.openLoginModal('signup')],
      ['openProfileBtn', () => this.openLoginModal('signin')],
      ['closeLoginBtn', () => this.closeModal('loginModal')],
      ['openSettingsBtn', () => this.openSettingsModal()],
      ['closeSettingsBtn', () => this.closeModal('settingsModal')],
      ['closeIosIpaBtn', () => this.closeModal('iosIpaModal')]
    ];
    pairs.forEach(([id, fn]) => document.getElementById(id)?.addEventListener('click', fn));

    // Close on backdrop click or Escape
    document.querySelectorAll('.modal-backdrop').forEach(bd => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) this.closeModal(bd.id);
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.active').forEach(bd => this.closeModal(bd.id));
      }
    });

    document.getElementById('sightingForm')?.addEventListener('submit', (e) => this.handleSightingSubmit(e));
  }

  openScannerModal() {
    document.getElementById('scannerModal')?.classList.add('active');
  }

  closeModal(id) {
    const modal = typeof id === 'string' ? document.getElementById(id) : id;
    if (modal) modal.classList.remove('active');
    if (modal && modal.id === 'scannerModal') this.stopCamera();
  }

  /* ---------- Password Hashing, Auth & Owner/Admin RBAC ---------- */
  hexToBytes(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
    return out;
  }

  bytesToHex(buf) {
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  async hashPassword(password, saltHex = null, iterations = 100000) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Secure Web Crypto API requires HTTPS or localhost.');
    }
    const enc = new TextEncoder();
    const salt = saltHex ? this.hexToBytes(saltHex) : window.crypto.getRandomValues(new Uint8Array(16));
    const key = await window.crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await window.crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, key, 256);
    return { saltHex: this.bytesToHex(salt), hashHex: this.bytesToHex(bits), iterations };
  }

  async verifyPassword(password, account) {
    if (!account || !account.passwordHash || !account.passwordSalt) return false;
    const derived = await this.hashPassword(password, account.passwordSalt, account.passwordIterations || 100000);
    if (derived.hashHex.length !== account.passwordHash.length) return false;
    let diff = 0;
    for (let i = 0; i < derived.hashHex.length; i++) {
      diff |= derived.hashHex.charCodeAt(i) ^ account.passwordHash.charCodeAt(i);
    }
    return diff === 0;
  }

  generateOtpCode() {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return String(100000 + (arr[0] % 900000));
  }

  loadAccounts() {
    const saved = this.loadJSON('plant_patrol_accounts_v1', []);
    const list = Array.isArray(saved) ? saved.filter(u => u && u.email) : [];
    const ownerIdx = list.findIndex(u => u.email.toLowerCase() === OWNER_EMAIL);
    if (ownerIdx >= 0) {
      list[ownerIdx] = {
        ...OWNER_ACCOUNT_SEED,
        nickname: list[ownerIdx].nickname || OWNER_ACCOUNT_SEED.nickname,
        avatar: list[ownerIdx].avatar || OWNER_ACCOUNT_SEED.avatar,
        verificationsCount: list[ownerIdx].verificationsCount || 0
      };
    } else {
      list.unshift({ ...OWNER_ACCOUNT_SEED });
    }
    this.saveJSON('plant_patrol_accounts_v1', list);
    return list;
  }

  isOwner(user = this.currentUser) {
    return Boolean(user && user.email && user.email.toLowerCase() === OWNER_EMAIL && user.role === 'Owner');
  }

  isHighAdmin(user = this.currentUser) {
    if (!user || !user.email) return false;
    const email = user.email.toLowerCase();
    return this.highAdminEmails.some(e => String(e).toLowerCase() === email);
  }

  canRemoveOfficial(user = this.currentUser) {
    return this.isOwner(user) || this.isHighAdmin(user);
  }

  sanitizeUserForSession(u) {
    if (!u) return null;
    const { passwordHash, passwordSalt, passwordIterations, ...safe } = u;
    return safe;
  }

  showAuthAlert(type, htmlMsg) {
    const box = document.getElementById('authAlertBox');
    if (!box) return;
    box.className = `inline-alert ${type}`;
    box.innerHTML = htmlMsg;
    box.classList.remove('hidden');
  }

  hideAuthAlert() {
    document.getElementById('authAlertBox')?.classList.add('hidden');
  }

  setAuthMode(mode) {
    this.hideAuthAlert();
    document.getElementById('authTabSignIn')?.classList.toggle('active', mode === 'signin');
    document.getElementById('authTabSignUp')?.classList.toggle('active', mode === 'signup');
    document.getElementById('signInForm')?.classList.toggle('hidden', mode !== 'signin');
    document.getElementById('signUpForm')?.classList.toggle('hidden', mode !== 'signup');
    document.getElementById('verifyOtpForm')?.classList.toggle('hidden', mode !== 'otp');
    const tabs = document.getElementById('authModeTabs');
    if (tabs) tabs.classList.toggle('hidden', mode === 'otp');
    const title = document.getElementById('loginModalTitle');
    if (title) {
      title.textContent = mode === 'otp' ? 'Verify Your Email' : mode === 'signup' ? 'Create Account' : 'Sign In';
    }
    this.initLucide();
  }

  async sendEmailVerificationOtp(pending) {
    const code = this.generateOtpCode();
    pending.code = code;
    pending.expiresAt = Date.now() + 10 * 60 * 1000;
    pending.attempts = 0;
    this.pendingSignup = pending;

    let webhookSent = false;
    if (this.settings.webhookUrl) {
      try {
        const res = await fetch(this.settings.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'email_verification',
            to: pending.email,
            nickname: pending.nickname,
            code,
            expiresInMinutes: 10
          })
        });
        webhookSent = res.ok;
      } catch {}
    }

    const banner = document.getElementById('otpStatusBanner');
    if (banner) {
      if (webhookSent) {
        banner.innerHTML = `<strong>Verification code sent!</strong> Check <strong>${this.escapeHtml(pending.email)}</strong> for your 6-digit code.`;
      } else {
        banner.innerHTML = `<strong>Verification code generated for ${this.escapeHtml(pending.email)}.</strong><br><span style="font-size:0.76rem;opacity:0.9;">No email server/webhook is connected in Settings yet, so your code is shown here for local verification:</span><br><span class="otp-code-demo">${this.escapeHtml(code)}</span>`;
      }
    }
    this.otpCooldownUntil = Date.now() + 30 * 1000;
    this.setAuthMode('otp');
    const input = document.getElementById('otpCodeInput');
    if (input) { input.value = ''; input.focus(); }
  }

  initLoginSystem() {
    this.renderAvatarPicker('avatarPicker', this.selectedLoginAvatar, (id) => {
      this.selectedLoginAvatar = id;
      this.updateLoginPreview();
    });
    this.renderAvatarPicker('editAvatarPicker', this.selectedEditAvatar, (id) => {
      this.selectedEditAvatar = id;
    });

    // Show / hide password eye toggles
    document.querySelectorAll('[data-toggle-pw]').forEach(btn => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById(btn.getAttribute('data-toggle-pw'));
        if (!inp) return;
        inp.type = inp.type === 'password' ? 'text' : 'password';
      });
    });

    document.getElementById('authTabSignIn')?.addEventListener('click', () => this.setAuthMode('signin'));
    document.getElementById('authTabSignUp')?.addEventListener('click', () => this.setAuthMode('signup'));
    document.getElementById('loginNicknameInput')?.addEventListener('input', () => this.updateLoginPreview());
    document.getElementById('loginRoleSelect')?.addEventListener('change', () => this.updateLoginPreview());

    // SIGN IN (email + password verified against PBKDF2-SHA256 hash)
    document.getElementById('signInForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      this.hideAuthAlert();
      const email = (document.getElementById('signInEmailInput')?.value || '').trim().toLowerCase();
      const password = document.getElementById('signInPasswordInput')?.value || '';
      const account = this.users.find(u => u.email.toLowerCase() === email);
      if (!account) {
        return this.showAuthAlert('error', 'No account found with that email. Switch to <strong>Create Account</strong> to sign up.');
      }
      try {
        const ok = await this.verifyPassword(password, account);
        if (!ok) {
          return this.showAuthAlert('error', 'Incorrect password. Please try again.');
        }
      } catch (err) {
        return this.showAuthAlert('error', this.escapeHtml(err.message));
      }
      // Re-sync High Admin role with Owner-managed list
      if (!this.isOwner(account)) {
        const isAdm = this.highAdminEmails.some(e => String(e).toLowerCase() === email);
        if (isAdm) {
          account.role = 'High Admin';
        } else if (account.role === 'High Admin') {
          account.role = 'Community Spotter';
        }
      }
      this.currentUser = this.sanitizeUserForSession(account);
      this.persistCurrentUser();
      document.getElementById('signInPasswordInput').value = '';
      this.closeModal('loginModal');
      this.updateHeaderProfile();
      this.prefillUserFields();
      this.renderRoster();
      this.renderSightingsFeed();
      this.showToast(`Welcome back, ${account.nickname}!`, `Signed in as ${account.role}.`, 'success');
    });

    // CREATE ACCOUNT — STEP 1: Validate & send 6-digit email verification code
    document.getElementById('signUpForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      this.hideAuthAlert();
      const nickname = (document.getElementById('loginNicknameInput')?.value || '').trim();
      const role = document.getElementById('loginRoleSelect')?.value || 'Community Spotter';
      const email = (document.getElementById('loginEmailInput')?.value || '').trim().toLowerCase();
      const phone = (document.getElementById('loginPhoneInput')?.value || '').trim();
      const password = document.getElementById('signUpPasswordInput')?.value || '';
      const confirmPw = document.getElementById('signUpConfirmInput')?.value || '';

      if (nickname.length < 2) return this.showAuthAlert('error', 'Choose a nickname with at least 2 characters.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return this.showAuthAlert('error', 'Please enter a valid email address.');
      if (this.users.some(u => u.email.toLowerCase() === email)) {
        return this.showAuthAlert('error', 'An account with this email already exists. Switch to <strong>Sign In</strong>.');
      }
      if (password.length < 8) return this.showAuthAlert('error', 'Password must be at least 8 characters long.');
      if (password !== confirmPw) return this.showAuthAlert('error', 'Passwords do not match.');
      if (role === 'Owner' || role === 'High Admin') return this.showAuthAlert('error', 'That role cannot be self-selected.');

      const assignedRole = this.highAdminEmails.includes(email) ? 'High Admin' : role;
      await this.sendEmailVerificationOtp({
        nickname, role: assignedRole, email, phone, password, avatar: this.selectedLoginAvatar
      });
    });

    // CREATE ACCOUNT — STEP 2: Verify 6-digit code & create account with hashed password
    document.getElementById('verifyOtpForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      this.hideAuthAlert();
      const p = this.pendingSignup;
      if (!p) return this.setAuthMode('signup');
      if (Date.now() > p.expiresAt) {
        return this.showAuthAlert('error', 'Verification code expired. Click <strong>Resend Code</strong>.');
      }
      const entered = (document.getElementById('otpCodeInput')?.value || '').trim();
      if (entered !== p.code) {
        p.attempts = (p.attempts || 0) + 1;
        if (p.attempts >= 5) {
          this.pendingSignup = null;
          this.setAuthMode('signup');
          return this.showAuthAlert('error', 'Too many wrong attempts. Please request a new verification code.');
        }
        return this.showAuthAlert('error', `Incorrect code (${5 - p.attempts} attempts left).`);
      }

      try {
        const hashed = await this.hashPassword(p.password);
        const newAccount = {
          id: `usr-${Date.now()}`,
          nickname: p.nickname,
          email: p.email,
          phone: p.phone,
          role: p.role,
          avatar: p.avatar,
          emailVerified: true,
          passwordSalt: hashed.saltHex,
          passwordHash: hashed.hashHex,
          passwordIterations: hashed.iterations,
          verificationsCount: 0,
          createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        };
        this.users.push(newAccount);
        this.saveJSON('plant_patrol_accounts_v1', this.users);
        this.currentUser = this.sanitizeUserForSession(newAccount);
        this.pendingSignup = null;
        this.persistCurrentUser();
        ['signUpPasswordInput', 'signUpConfirmInput', 'otpCodeInput'].forEach(id => {
          const el = document.getElementById(id); if (el) el.value = '';
        });
        this.closeModal('loginModal');
        this.updateHeaderProfile();
        this.prefillUserFields();
        this.renderRoster();
        this.renderSightingsFeed();
        this.showToast(`Account created, ${newAccount.nickname}!`, `Email verified • ${newAccount.role}`, 'success');
      } catch (err) {
        return this.showAuthAlert('error', this.escapeHtml(err.message));
      }
    });

    document.getElementById('otpBackBtn')?.addEventListener('click', () => this.setAuthMode('signup'));
    document.getElementById('otpResendBtn')?.addEventListener('click', async () => {
      if (!this.pendingSignup) return;
      if (Date.now() < this.otpCooldownUntil) {
        const wait = Math.ceil((this.otpCooldownUntil - Date.now()) / 1000);
        return this.showToast('Please wait', `You can resend in ${wait}s.`, 'warn');
      }
      this.hideAuthAlert();
      await this.sendEmailVerificationOtp(this.pendingSignup);
      this.showToast('New code sent', `Generated a fresh code for ${this.pendingSignup.email}.`, 'info');
    });

    // PROFILE UPDATE
    document.getElementById('profileUpdateForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!this.currentUser) return;
      const newNick = (document.getElementById('editNicknameInput')?.value || '').trim();
      if (newNick.length < 2) {
        return this.showToast('Nickname too short', 'Use at least 2 characters.', 'warn');
      }
      this.currentUser.nickname = newNick;
      this.currentUser.avatar = this.selectedEditAvatar;
      this.persistCurrentUser();
      this.updateHeaderProfile();
      this.prefillUserFields();
      this.closeModal('loginModal');
      this.showToast('Profile saved', `Your nickname is now ${newNick}.`, 'success');
    });

    // OWNER: Grant High Admin by email
    document.getElementById('grantAdminBtn')?.addEventListener('click', () => {
      if (!this.isOwner()) {
        return this.showToast('Owner Only', 'Only the Owner can assign High Admins.', 'danger');
      }
      const inp = document.getElementById('grantAdminEmailInput');
      const email = (inp?.value || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        return this.showToast('Invalid email', 'Enter a valid email address.', 'warn');
      }
      if (email === OWNER_EMAIL) {
        return this.showToast('Already Owner', 'pradynekkare@gmail.com is already the Owner.', 'info');
      }
      if (!this.highAdminEmails.includes(email)) {
        this.highAdminEmails.push(email);
        this.saveJSON('plant_patrol_high_admins_v1', this.highAdminEmails);
      }
      const acct = this.users.find(u => u.email.toLowerCase() === email);
      if (acct) {
        acct.role = 'High Admin';
        this.saveJSON('plant_patrol_accounts_v1', this.users);
      }
      if (inp) inp.value = '';
      this.renderOwnerAdminPanel();
      this.showToast('High Admin granted', `${email} can now remove City Council & Rangers.`, 'success');
    });

    document.getElementById('signOutBtn')?.addEventListener('click', () => {
      const oldName = this.currentUser?.nickname || 'account';
      this.currentUser = null;
      localStorage.removeItem('plant_patrol_current_user_v4');
      this.updateHeaderProfile();
      this.renderRoster();
      this.renderSightingsFeed();
      this.closeModal('loginModal');
      this.showToast('Signed out', `See you soon, ${oldName}.`, 'info');
    });
  }

  persistCurrentUser() {
    if (!this.currentUser) return;
    const safe = this.sanitizeUserForSession(this.currentUser);
    this.saveJSON('plant_patrol_current_user_v4', safe);
    const idx = this.users.findIndex(u => u.email.toLowerCase() === safe.email.toLowerCase());
    if (idx >= 0) {
      this.users[idx] = { ...this.users[idx], nickname: safe.nickname, avatar: safe.avatar, verificationsCount: safe.verificationsCount || 0 };
      this.saveJSON('plant_patrol_accounts_v1', this.users);
    }
  }

  renderAvatarPicker(containerId, selectedId, onPick) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = AVATAR_PRESETS.map(a => `
      <button type="button" class="avatar-opt ${a.id === selectedId ? 'selected' : ''}" data-avatar-id="${a.id}" style="background:${a.bg};" aria-label="Badge ${a.id}">${a.icon}</button>
    `).join('');
    container.querySelectorAll('.avatar-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.avatar-opt').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        onPick(btn.getAttribute('data-avatar-id'));
      });
    });
  }

  updateLoginPreview() {
    const nick = (document.getElementById('loginNicknameInput')?.value || '').trim();
    const role = document.getElementById('loginRoleSelect')?.value || 'Community Spotter';
    const av = this.getAvatar(this.selectedLoginAvatar);
    const prevAv = document.getElementById('loginAvatarPreview');
    if (prevAv) { prevAv.textContent = av.icon; prevAv.style.background = av.bg; }
    const prevNick = document.getElementById('loginNickPreview');
    if (prevNick) prevNick.textContent = nick || 'Choose your nickname';
    const prevRole = document.getElementById('loginRolePreview');
    if (prevRole) prevRole.textContent = role;
  }

  openLoginModal(preferredMode = 'signin') {
    const formView = document.getElementById('loginFormView');
    const activeView = document.getElementById('profileActiveView');
    const title = document.getElementById('loginModalTitle');
    const ownerPanel = document.getElementById('ownerAdminPanel');

    if (this.currentUser) {
      formView?.classList.add('hidden');
      activeView?.classList.remove('hidden');
      if (title) title.textContent = 'Your Profile';
      const av = this.getAvatar(this.currentUser.avatar);
      const heroAv = document.getElementById('profileHeroAvatar');
      if (heroAv) { heroAv.textContent = av.icon; heroAv.style.background = av.bg; }
      const heroName = document.getElementById('profileHeroName');
      if (heroName) heroName.textContent = this.currentUser.nickname;
      const heroEmail = document.getElementById('profileHeroEmail');
      if (heroEmail) heroEmail.textContent = this.currentUser.email || '';
      const heroRole = document.getElementById('profileHeroRole');
      if (heroRole) {
        heroRole.textContent = this.currentUser.role;
        heroRole.className = this.isOwner() ? 'pill-chip owner-chip' : this.isHighAdmin() ? 'pill-chip soft-blue' : 'pill-chip emerald-chip';
      }
      const editInput = document.getElementById('editNicknameInput');
      if (editInput) editInput.value = this.currentUser.nickname;

      this.selectedEditAvatar = this.currentUser.avatar || AVATAR_PRESETS[0].id;
      this.renderAvatarPicker('editAvatarPicker', this.selectedEditAvatar, (id) => { this.selectedEditAvatar = id; });

      const mySightings = this.sightings.filter(s => s.reportedBy.toLowerCase() === this.currentUser.nickname.toLowerCase()).length;
      const sc = document.getElementById('profileSightingCount');
      if (sc) sc.textContent = mySightings;
      const vc = document.getElementById('profileVerifyCount');
      if (vc) vc.textContent = this.currentUser.verificationsCount || 0;

      if (ownerPanel) {
        ownerPanel.classList.toggle('hidden', !this.isOwner());
        if (this.isOwner()) this.renderOwnerAdminPanel();
      }
    } else {
      activeView?.classList.add('hidden');
      formView?.classList.remove('hidden');
      this.setAuthMode(preferredMode === 'signup' ? 'signup' : 'signin');
      this.updateLoginPreview();
    }

    document.getElementById('loginModal')?.classList.add('active');
    this.initLucide();
  }

  renderOwnerAdminPanel() {
    const list = document.getElementById('adminAccountsList');
    if (!list || !this.isOwner()) return;
    const allEmails = new Set([
      ...this.users.map(u => u.email.toLowerCase()),
      ...this.highAdminEmails.map(e => e.toLowerCase())
    ]);
    list.innerHTML = Array.from(allEmails).map(email => {
      const acct = this.users.find(u => u.email.toLowerCase() === email);
      const isOwn = email === OWNER_EMAIL;
      const isAdm = this.highAdminEmails.includes(email) || acct?.role === 'High Admin';
      const label = acct ? `${this.escapeHtml(acct.nickname)} • ${this.escapeHtml(email)}` : this.escapeHtml(email);
      const roleChip = isOwn
        ? '<span class="badge-chip owner-chip">Owner</span>'
        : isAdm
          ? '<span class="badge-chip soft-blue">High Admin</span>'
          : `<span class="badge-chip soft-neutral">${this.escapeHtml(acct?.role || 'User')}</span>`;
      const actionBtn = isOwn
        ? ''
        : `<button type="button" class="btn ${isAdm ? 'btn-danger-soft' : 'btn-secondary'} btn-sm" data-admin-email="${this.escapeHtml(email)}" data-admin-act="${isAdm ? 'revoke' : 'grant'}" style="height:28px;padding:0 10px;font-size:0.72rem;">${isAdm ? 'Revoke' : 'Make Admin'}</button>`;
      return `
        <div class="admin-row">
          <div style="min-width:0;overflow:hidden;">
            <div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${label}</div>
            <div style="margin-top:3px;">${roleChip}</div>
          </div>
          ${actionBtn}
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-admin-email]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!this.isOwner()) return;
        const email = btn.getAttribute('data-admin-email');
        const act = btn.getAttribute('data-admin-act');
        if (act === 'grant') {
          if (!this.highAdminEmails.includes(email)) this.highAdminEmails.push(email);
          const acct = this.users.find(u => u.email.toLowerCase() === email);
          if (acct) acct.role = 'High Admin';
        } else {
          this.highAdminEmails = this.highAdminEmails.filter(e => e !== email);
          const acct = this.users.find(u => u.email.toLowerCase() === email);
          if (acct && acct.role === 'High Admin') acct.role = 'Community Spotter';
        }
        this.saveJSON('plant_patrol_high_admins_v1', this.highAdminEmails);
        this.saveJSON('plant_patrol_accounts_v1', this.users);
        this.renderOwnerAdminPanel();
        this.showToast(act === 'grant' ? 'High Admin granted' : 'High Admin revoked', email, 'info');
      });
    });
  }

  updateHeaderProfile() {
    const guestGroup = document.getElementById('headerAuthGuest');
    const profileBtn = document.getElementById('openProfileBtn');
    const hAv = document.getElementById('headerAvatar');
    const hNick = document.getElementById('headerNickname');
    const sAv = document.getElementById('settingsAvatar');
    const sTitle = document.getElementById('settingsAccountTitle');
    const sDesc = document.getElementById('settingsAccountDesc');
    const sGuest = document.getElementById('settingsAuthGuest');
    const sManage = document.getElementById('settingsOpenLoginBtn');
    const shSignIn = document.getElementById('sheetSignInBtn');
    const shSignUp = document.getElementById('sheetCreateAccountBtn');
    const shProfile = document.getElementById('sheetProfileBtn');

    if (this.currentUser) {
      const av = this.getAvatar(this.currentUser.avatar);
      guestGroup?.classList.add('hidden');
      profileBtn?.classList.remove('hidden');
      if (hAv) { hAv.textContent = av.icon; hAv.style.background = av.bg; }
      if (hNick) hNick.textContent = this.currentUser.nickname;
      if (sAv) { sAv.textContent = av.icon; sAv.style.background = av.bg; }
      if (sTitle) sTitle.textContent = this.currentUser.nickname;
      if (sDesc) sDesc.textContent = `${this.currentUser.role}${this.currentUser.email ? ` • ${this.currentUser.email}` : ''}`;
      sGuest?.classList.add('hidden');
      sManage?.classList.remove('hidden');
      shSignIn?.classList.add('hidden');
      shSignUp?.classList.add('hidden');
      shProfile?.classList.remove('hidden');
    } else {
      guestGroup?.classList.remove('hidden');
      profileBtn?.classList.add('hidden');
      if (hAv) { hAv.innerHTML = '<i data-lucide="user"></i>'; hAv.style.background = 'var(--accent-soft)'; }
      if (hNick) hNick.textContent = 'Profile';
      if (sAv) { sAv.innerHTML = '<i data-lucide="user"></i>'; sAv.style.background = 'var(--accent-soft)'; }
      if (sTitle) sTitle.textContent = 'Not signed in';
      if (sDesc) sDesc.textContent = 'Sign in or create a verified account.';
      sGuest?.classList.remove('hidden');
      sManage?.classList.add('hidden');
      shSignIn?.classList.remove('hidden');
      shSignUp?.classList.remove('hidden');
      shProfile?.classList.add('hidden');
    }
    this.initLucide();
  }

  prefillUserFields() {
    if (!this.currentUser) return;
    const setIfEmpty = (id, val) => {
      const el = document.getElementById(id);
      if (el && val && !el.value) el.value = val;
    };
    setIfEmpty('subNameInput', this.currentUser.nickname);
    setIfEmpty('reviewNameInput', this.currentUser.nickname);
    setIfEmpty('subEmailInput', this.currentUser.email);
    setIfEmpty('subPhoneInput', this.currentUser.phone);
    if (this.currentUser.role && ['Townsperson', 'Park Ranger', 'City Councilmember'].includes(this.currentUser.role)) {
      const roleEl = document.getElementById('subRoleSelect');
      if (roleEl) roleEl.value = this.currentUser.role;
      this.syncSignupRoleUI();
    }
  }

  /* ---------- Settings Modal ---------- */
  initSettingsModal() {
    document.querySelectorAll('#themeSegmented .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => this.applyTheme(btn.getAttribute('data-theme-option')));
    });

    document.getElementById('settingsSignInBtn')?.addEventListener('click', () => {
      this.closeModal('settingsModal');
      this.openLoginModal('signin');
    });
    document.getElementById('settingsCreateAccountBtn')?.addEventListener('click', () => {
      this.closeModal('settingsModal');
      this.openLoginModal('signup');
    });
    document.getElementById('settingsOpenLoginBtn')?.addEventListener('click', () => {
      this.closeModal('settingsModal');
      this.openLoginModal('signin');
    });

    const autoAlert = document.getElementById('settingAutoAlert');
    if (autoAlert) {
      autoAlert.checked = this.settings.autoAlert;
      autoAlert.addEventListener('change', () => {
        this.settings.autoAlert = autoAlert.checked;
        this.saveSettings();
        this.showToast(autoAlert.checked ? 'Auto-alerts enabled' : 'Auto-alerts paused', '', 'info', null, null, 2200);
      });
    }

    const notifToggle = document.getElementById('settingBrowserNotif');
    if (notifToggle) {
      notifToggle.checked = this.settings.browserNotif && typeof Notification !== 'undefined' && Notification.permission === 'granted';
      notifToggle.addEventListener('change', async () => {
        if (!notifToggle.checked) {
          this.settings.browserNotif = false;
          this.saveSettings();
          return;
        }
        if (typeof Notification === 'undefined') {
          notifToggle.checked = false;
          this.showToast('Not supported', 'Browser notifications are unavailable here.', 'warn');
          return;
        }
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          this.settings.browserNotif = true;
          this.saveSettings();
          this.showToast('Notifications enabled', 'You will receive native alerts for dangerous plants.', 'success');
        } else {
          notifToggle.checked = false;
          this.settings.browserNotif = false;
          this.saveSettings();
          this.showToast('Permission denied', 'Enable notifications in your browser settings.', 'warn');
        }
      });
    }

    const webhookInput = document.getElementById('settingWebhookInput');
    if (webhookInput) webhookInput.value = this.settings.webhookUrl || '';
    document.getElementById('saveWebhookBtn')?.addEventListener('click', () => {
      const val = (webhookInput?.value || '').trim();
      if (val && !/^https?:\/\//i.test(val)) {
        this.showToast('Invalid URL', 'Webhook URL must start with https:// or http://', 'warn');
        return;
      }
      this.settings.webhookUrl = val;
      this.saveSettings();
      this.renderOutbox();
      this.showToast(val ? 'Webhook connected' : 'Webhook cleared', val ? 'Alerts will POST JSON to your endpoint.' : 'Using local Outbox delivery.', 'success');
    });

    const appStoreIn = document.getElementById('settingAppStoreInput');
    const playStoreIn = document.getElementById('settingPlayStoreInput');
    if (appStoreIn) appStoreIn.value = this.settings.appStoreUrl || '';
    if (playStoreIn) playStoreIn.value = this.settings.playStoreUrl || '';
    document.getElementById('saveStoreLinksBtn')?.addEventListener('click', () => {
      const aUrl = (appStoreIn?.value || '').trim();
      const pUrl = (playStoreIn?.value || '').trim();
      if ((aUrl && !/^https?:\/\//i.test(aUrl)) || (pUrl && !/^https?:\/\//i.test(pUrl))) {
        this.showToast('Invalid URL', 'Store URLs must start with https://', 'warn');
        return;
      }
      this.settings.appStoreUrl = aUrl;
      this.settings.playStoreUrl = pUrl;
      this.saveSettings();
      this.showToast('Store links saved', 'Mobile review buttons updated.', 'success');
    });

    document.getElementById('settingsInstallBtn')?.addEventListener('click', () => {
      this.closeModal('settingsModal');
      this.switchTab('mobile');
    });

    document.getElementById('resetDemoDataBtn')?.addEventListener('click', async () => {
      if (!confirm('Reload shared sightings and reset local roster/outbox cache?')) return;
      this.roster = INITIAL_ROSTER.map(x => ({ ...x }));
      this.outbox = [];
      this.verifiedOfficial = null;
      this.unreadAlerts = 0;
      this.saveJSON('plant_patrol_roster_v4', this.roster);
      this.saveJSON('plant_patrol_outbox_v3', this.outbox);
      localStorage.removeItem('plant_patrol_verified_v3');
      if (this.hasSupabase()) {
        await this.syncSightingsFromCloud();
      } else {
        this.sightings = INITIAL_SIGHTINGS.map(x => ({ ...x }));
        this.saveJSON('plant_patrol_sightings_v3', this.sightings);
        this.renderMapMarkers();
        this.renderSightingsFeed();
        this.updateStatsBar();
      }
      this.renderRoster();
      this.renderOutbox();
      this.renderVault();
      this.updateBadges();
      this.closeModal('settingsModal');
      this.showToast('Synced', 'Latest shared sightings loaded.', 'info');
    });
  }

  openSettingsModal() {
    const desc = document.getElementById('notifStatusDesc');
    if (desc) {
      if (typeof Notification === 'undefined') desc.textContent = 'Not supported in this browser.';
      else if (Notification.permission === 'granted') desc.textContent = 'Permission granted on this device.';
      else if (Notification.permission === 'denied') desc.textContent = 'Blocked in browser settings.';
      else desc.textContent = 'Show native pop-up alerts on this device.';
    }
    const webhookInput = document.getElementById('settingWebhookInput');
    if (webhookInput) webhookInput.value = this.settings.webhookUrl || '';
    document.getElementById('settingsModal')?.classList.add('active');
    this.initLucide();
  }

  /* ---------- Scanner, Gemini Vision & Live Internet Botanical AI ---------- */
  safeMediaUrl(url) {
    const s = String(url || '').trim();
    if (/^(https:\/\/|http:\/\/|data:image\/|assets\/)/i.test(s)) return s;
    return 'assets/leaf-mark.png';
  }

  safeExternalUrl(url) {
    const s = String(url || '').trim();
    return /^https?:\/\//i.test(s) ? s : '';
  }

  initScanner() {
    const dropzone = document.getElementById('dropzone');
    const fileInput = document.getElementById('fileInput');
    const previewArea = document.getElementById('previewArea');
    this.suggestReqSeq = 0;
    this.suggestTimer = null;

    document.getElementById('tabModeUpload')?.addEventListener('click', () => this.setScannerTab('upload'));
    document.getElementById('tabModeCamera')?.addEventListener('click', () => {
      this.setScannerTab('camera');
      this.startCamera();
    });
    document.getElementById('tabModeSearch')?.addEventListener('click', () => {
      this.setScannerTab('search');
      setTimeout(() => document.getElementById('plantSearchInput')?.focus(), 80);
    });

    if (dropzone && fileInput) {
      dropzone.addEventListener('click', (e) => { if (e.target !== fileInput) fileInput.click(); });
      fileInput.addEventListener('click', (e) => e.stopPropagation());
      fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) this.handleFileSelect(e.target.files[0]);
      });
      dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) this.handleFileSelect(e.dataTransfer.files[0]);
      });
    }

    document.getElementById('resetImageBtn')?.addEventListener('click', () => {
      this.selectedImageData = null;
      this.activeAnalysisResult = null;
      this.isPresetSample = false;
      previewArea?.classList.add('hidden');
      this.setScannerTab('upload');
    });

    document.getElementById('capturePhotoBtn')?.addEventListener('click', () => this.captureWebcamSnapshot());
    document.getElementById('runAnalysisBtn')?.addEventListener('click', () => this.runPlantAnalysis());

    // Live internet plant search (iNaturalist autocomplete + full enrichment)
    const searchInput = document.getElementById('plantSearchInput');
    const suggestList = document.getElementById('plantSuggestList');
    searchInput?.addEventListener('input', () => {
      clearTimeout(this.suggestTimer);
      const q = searchInput.value.trim();
      if (q.length < 2) {
        if (suggestList) { suggestList.innerHTML = ''; suggestList.classList.add('hidden'); }
        return;
      }
      this.suggestTimer = setTimeout(() => this.renderPlantSuggestions(q, suggestList, (picked) => {
        if (searchInput) searchInput.value = picked.preferred_common_name || picked.name;
        suggestList?.classList.add('hidden');
        this.runLivePlantLookup(picked.name || picked.preferred_common_name, {
          uploadedImageUrl: null,
          dispatchIfDanger: false,
          taxonHint: picked
        });
      }), 240);
    });

    document.getElementById('livePlantSearchForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = (searchInput?.value || '').trim();
      if (q.length < 2) return this.showToast('Enter a plant name', 'Type a common or scientific name.', 'warn');
      suggestList?.classList.add('hidden');
      this.runLivePlantLookup(q, { uploadedImageUrl: null, dispatchIfDanger: false });
    });

    document.querySelectorAll('#quickSpeciesChips [data-live-plant]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = btn.getAttribute('data-live-plant');
        if (searchInput) searchInput.value = q;
        suggestList?.classList.add('hidden');
        this.runLivePlantLookup(q, { uploadedImageUrl: null, dispatchIfDanger: false });
      });
    });
  }

  async renderPlantSuggestions(query, containerEl, onPick) {
    if (!containerEl) return;
    const seq = ++this.suggestReqSeq;
    try {
      const res = await fetch(`https://api.inaturalist.org/v1/taxa/autocomplete?q=${encodeURIComponent(query)}&iconic_taxa=Plantae&per_page=6`);
      if (!res.ok || seq !== this.suggestReqSeq) return;
      const data = await res.json();
      if (seq !== this.suggestReqSeq) return;
      const items = (data.results || []).filter(t => t && t.name);
      if (!items.length) {
        containerEl.innerHTML = `<div style="padding:10px 12px;font-size:0.8rem;color:var(--text-secondary);">No live matches for "${this.escapeHtml(query)}". Try a broader common or Latin name.</div>`;
        containerEl.classList.remove('hidden');
        return;
      }
      containerEl.innerHTML = items.map((t, idx) => {
        const common = t.preferred_common_name || t.name;
        const thumb = this.safeMediaUrl(t.default_photo?.square_url || t.default_photo?.medium_url || 'assets/leaf-mark.png');
        const rank = t.rank ? t.rank.charAt(0).toUpperCase() + t.rank.slice(1) : 'Taxon';
        return `
          <button type="button" class="plant-suggest-item" data-sug-idx="${idx}">
            <img src="${this.escapeHtml(thumb)}" alt="" class="plant-suggest-thumb" loading="lazy">
            <div class="plant-suggest-meta">
              <div class="plant-suggest-common">${this.escapeHtml(common)}</div>
              <div class="plant-suggest-sci">${this.escapeHtml(t.name)}</div>
            </div>
            <span class="plant-suggest-rank">${this.escapeHtml(rank)}</span>
          </button>
        `;
      }).join('');
      containerEl.classList.remove('hidden');
      containerEl.querySelectorAll('[data-sug-idx]').forEach(btn => {
        btn.addEventListener('click', () => onPick(items[Number(btn.getAttribute('data-sug-idx'))]));
      });
    } catch {
      if (seq === this.suggestReqSeq) containerEl.classList.add('hidden');
    }
  }

  setScannerTab(mode) {
    this.stopCamera();
    ['Upload', 'Camera', 'Search'].forEach(label => {
      document.getElementById(`tabMode${label}`)?.classList.toggle('active', label.toLowerCase() === mode);
    });
    document.getElementById('dropzone')?.classList.toggle('hidden', mode !== 'upload');
    document.getElementById('cameraContainer')?.classList.toggle('hidden', mode !== 'camera');
    document.getElementById('liveSearchPanel')?.classList.toggle('hidden', mode !== 'search');
    document.getElementById('previewArea')?.classList.add('hidden');
  }

  handleFileSelect(file) {
    this.selectedFileName = file?.name || '';
    this.isPresetSample = false;
    const reader = new FileReader();
    reader.onload = (e) => {
      this.selectedImageData = e.target.result;
      this.activeAnalysisResult = null;
      this.showPreview(e.target.result);
      const fi = document.getElementById('fileInput');
      if (fi) fi.value = '';
    };
    reader.readAsDataURL(file);
  }

  startCamera() {
    const video = document.getElementById('webcamVideo');
    if (!video || !navigator.mediaDevices?.getUserMedia) {
      this.showToast('Camera unavailable', 'Use photo upload or Search Live instead.', 'warn');
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      .then(stream => { this.webcamStream = stream; video.srcObject = stream; })
      .catch(() => this.showToast('Camera permission denied', 'Allow camera access or upload a photo.', 'warn'));
  }

  stopCamera() {
    if (this.webcamStream) {
      this.webcamStream.getTracks().forEach(t => t.stop());
      this.webcamStream = null;
    }
  }

  captureWebcamSnapshot() {
    const video = document.getElementById('webcamVideo');
    const canvas = document.getElementById('cameraCanvas');
    if (!video || !canvas) return;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    this.selectedImageData = canvas.toDataURL('image/jpeg', 0.9);
    this.selectedFileName = 'camera_capture.jpg';
    this.isPresetSample = false;
    this.activeAnalysisResult = null;
    this.stopCamera();
    document.getElementById('cameraContainer')?.classList.add('hidden');
    this.showPreview(this.selectedImageData);
  }

  showPreview(src) {
    document.getElementById('dropzone')?.classList.add('hidden');
    document.getElementById('cameraContainer')?.classList.add('hidden');
    document.getElementById('liveSearchPanel')?.classList.add('hidden');
    const img = document.getElementById('previewImage');
    if (img) img.src = src;
    document.getElementById('previewArea')?.classList.remove('hidden');
  }

  extractPlantQueryFromFilename(fileName = '') {
    const base = String(fileName).replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').replace(/\b(img|dsc|pxl|screenshot|photo|image|camera|capture|picture|download|untitled|final|copy|web|hd)\b/gi, ' ').replace(/\d+/g, ' ').replace(/\s+/g, ' ').trim();
    return base.length >= 3 ? base : '';
  }

  async runLivePlantLookup(query, { uploadedImageUrl = null, dispatchIfDanger = false, geminiData = null, taxonHint = null } = {}) {
    const loading = document.getElementById('aiLoading');
    const titleEl = document.getElementById('aiLoadingTitle');
    const descEl = document.getElementById('aiLoadingDesc');
    document.getElementById('previewArea')?.classList.add('hidden');
    document.getElementById('liveSearchPanel')?.classList.add('hidden');
    if (titleEl) titleEl.textContent = `Searching internet for "${query}"...`;
    if (descEl) descEl.textContent = 'Pulling real photos, scientific taxonomy, descriptions, and eradication or care instructions from iNaturalist, GBIF & Wikipedia.';
    loading?.classList.remove('hidden');

    let result = null;
    try {
      result = await this.fetchLivePlantIntel(query, { uploadedImageUrl, geminiData, taxonHint });
    } catch (err) {
      console.warn('Live plant lookup error:', err);
      result = geminiData ? { ...geminiData, imageUrl: uploadedImageUrl || geminiData.imageUrl || 'assets/leaf-mark.png' } : null;
    }

    loading?.classList.add('hidden');
    if (!result) {
      this.setScannerTab('search');
      this.showToast('No match found', `Could not find "${query}" in iNaturalist or Wikipedia. Try another common or Latin name.`, 'warn');
      return;
    }

    this.activeAnalysisResult = result;
    let dispatchRecord = null;
    if (dispatchIfDanger && this.isDangerous(result) && this.settings.autoAlert) {
      dispatchRecord = await this.dispatchDangerAlert(result, {
        source: 'AI Botanical Scan',
        locationText: 'Scanner Location (Pending Pin)',
        lat: 37.7749,
        lng: -122.4194
      });
    }

    this.closeModal('scannerModal');
    this.displayResultModal(result, dispatchRecord);
  }

  async runPlantAnalysis() {
    const loading = document.getElementById('aiLoading');
    const titleEl = document.getElementById('aiLoadingTitle');
    const descEl = document.getElementById('aiLoadingDesc');
    document.getElementById('previewArea')?.classList.add('hidden');
    if (titleEl) titleEl.textContent = 'Analyzing plant & pulling internet data...';
    if (descEl) descEl.textContent = 'Matching species taxonomy, photos, description, and eradicate or nurture guides.';
    loading?.classList.remove('hidden');

    let result = null;
    let dispatchRecord = null;
    let scanErrorReason = '';
    try {
      if (this.selectedImageData && AI_PROXY_URL) {
        const gemini = await this.analyzeWithGeminiAI(this.selectedImageData, this.selectedFileName);
        const query = gemini.scientific || gemini.species;
        try {
          result = await this.fetchLivePlantIntel(query, {
            uploadedImageUrl: this.selectedImageData,
            geminiData: gemini
          });
        } catch {
          result = gemini;
        }
      } else {
        const fileHint = this.extractPlantQueryFromFilename(this.selectedFileName);
        if (fileHint) {
          result = await this.fetchLivePlantIntel(fileHint, { uploadedImageUrl: this.selectedImageData });
        }
      }
    } catch (err) {
      console.warn('Gemini vision fallback:', err);
      scanErrorReason = err?.code === 'MISSING_GEMINI_SECRET'
        ? 'missing_secret'
        : String(err?.message || '');
      const fileHint = this.extractPlantQueryFromFilename(this.selectedFileName);
      if (fileHint) {
        try { result = await this.fetchLivePlantIntel(fileHint, { uploadedImageUrl: this.selectedImageData }); } catch {}
      }
    }

    loading?.classList.add('hidden');

    if (!result) {
      this.closeModal('scannerModal');
      this.displayUnmatchedPhotoModal(this.selectedImageData, scanErrorReason);
      return;
    }

    this.activeAnalysisResult = result;
    if (this.isDangerous(result) && this.settings.autoAlert) {
      dispatchRecord = await this.dispatchDangerAlert(result, {
        source: 'AI Botanical Scan',
        locationText: 'Scanner Location (Pending Pin)',
        lat: 37.7749,
        lng: -122.4194
      });
    }

    this.closeModal('scannerModal');
    this.displayResultModal(result, dispatchRecord);
  }

  async compressImageForVision(imageDataUrl, maxSide = 1024) {
    if (!imageDataUrl || !imageDataUrl.startsWith('data:image/')) return null;
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth || 800;
        const h = img.naturalHeight || 800;
        const scale = Math.min(1, maxSide / Math.max(w, h));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * scale));
        c.height = Math.max(1, Math.round(h * scale));
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        const dataUrl = c.toDataURL('image/jpeg', 0.85);
        resolve({ mimeType: 'image/jpeg', base64Data: dataUrl.replace(/^data:image\/jpeg;base64,/, '') });
      };
      img.onerror = () => resolve(null);
      img.src = imageDataUrl;
    });
  }

  async analyzeWithGeminiAI(imageDataUrl, fileName = '') {
    let mimeType = 'image/jpeg';
    let base64Data = '';

    const compressed = await this.compressImageForVision(imageDataUrl, 1024);
    if (compressed) {
      mimeType = compressed.mimeType;
      base64Data = compressed.base64Data;
    } else if (imageDataUrl.startsWith('data:')) {
      const m = imageDataUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (m) { mimeType = m[1]; base64Data = m[2]; }
    } else if (imageDataUrl.endsWith('.svg')) {
      base64Data = await this.svgToJpegBase64(imageDataUrl);
      mimeType = 'image/jpeg';
    } else {
      const res = await fetch(imageDataUrl);
      const blob = await res.blob();
      mimeType = blob.type || 'image/png';
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let bin = '';
      for (let i = 0; i < bytes.byteLength; i++) bin += String.fromCharCode(bytes[i]);
      base64Data = btoa(bin);
    }

    if (!AI_PROXY_URL) {
      throw new Error('AI proxy URL not configured.');
    }

    const headers = { 'Content-Type': 'application/json' };
    if (SUPABASE_KEY && AI_PROXY_URL.includes('.supabase.co')) {
      headers.apikey = SUPABASE_KEY;
    }

    const res = await fetch(`${AI_PROXY_URL}/analyze-plant`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ mimeType, base64Data, fileName })
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const err = new Error(errBody.error || `AI proxy HTTP ${res.status}`);
      if (errBody.code) err.code = errBody.code;
      throw err;
    }
    const parsed = await res.json();

    if (parsed.isWeed === false || parsed.dangerLevel === 'safe') {
      parsed.dangerLevel = 'safe';
      parsed.isWeed = false;
      parsed.threatScore = 0;
      if (!parsed.dangerTitle || /invasive|danger|toxic/i.test(parsed.dangerTitle)) {
        parsed.dangerTitle = 'Safe / Beneficial Plant';
      }
    }
    parsed.imageUrl = imageDataUrl;
    parsed.aiPoweredBy = 'Gemini 2.5 Flash Vision';
    return parsed;
  }

  svgToJpegBase64(svgUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth || 500;
        c.height = img.naturalHeight || 500;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0);
        resolve(c.toDataURL('image/jpeg', 0.9).replace(/^data:image\/jpeg;base64,/, ''));
      };
      img.onerror = reject;
      img.src = svgUrl;
    });
  }

  parseWikiSections(extractText = '') {
    const sections = { intro: '' };
    const lines = String(extractText || '').split('\n');
    let current = 'intro';
    const buf = [];
    const flush = () => {
      const joined = buf.join(' ').replace(/\s+/g, ' ').trim();
      if (joined) sections[current] = (sections[current] ? sections[current] + ' ' : '') + joined;
      buf.length = 0;
    };
    for (const line of lines) {
      const m = line.match(/^==+\s*(.+?)\s*==+\s*$/);
      if (m) {
        flush();
        current = m[1].trim().toLowerCase();
      } else {
        buf.push(line.trim());
      }
    }
    flush();
    return sections;
  }

  pickSentences(text, maxCount = 4, maxLen = 220) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    const parts = clean.match(/[^.!?]+[.!?]+/g) || [clean];
    const out = [];
    for (const p of parts) {
      const s = p.trim();
      if (s.length < 28 || /^see also|^further reading/i.test(s)) continue;
      out.push(s.length > maxLen ? `${s.slice(0, maxLen - 1).trim()}…` : s);
      if (out.length >= maxCount) break;
    }
    return out;
  }

  findWikiSectionText(sections, regex) {
    const hits = [];
    for (const [heading, text] of Object.entries(sections)) {
      if (heading !== 'intro' && regex.test(heading)) hits.push(text);
    }
    return hits.join(' ');
  }

  classifyLivePlant({ commonName, scientificName, sections, geminiData }) {
    if (geminiData && ['safe', 'invasive', 'toxic'].includes(geminiData.dangerLevel)) {
      return geminiData.dangerLevel;
    }
    const idText = `${scientificName} ${commonName}`.toLowerCase();
    if (KNOWN_TOXIC_TAXA.some(t => idText.includes(t))) return 'toxic';
    if (KNOWN_INVASIVE_TAXA.some(t => idText.includes(t))) return 'invasive';

    const intro = (sections.intro || '').toLowerCase();
    const invasiveSec = this.findWikiSectionText(sections, /invasive|noxious|weed|eradication|control/i).toLowerCase();
    const toxicSec = this.findWikiSectionText(sections, /toxic|poison|phototoxic|hazard|health/i).toLowerCase();
    const hasInvasiveHeading = Object.keys(sections).some(k => /as an invasive|invasive species|noxious weed|weed control|eradication/i.test(k));
    const hasToxicHeading = Object.keys(sections).some(k => /toxic|poison|phototoxic|health hazard/i.test(k));

    if (hasToxicHeading && /(severe burn|phytophotodermatitis|blister|urushiol|potentially lethal|fatal|highly toxic|poisonous to humans|severe skin)/i.test(`${intro} ${toxicSec}`)) {
      return 'toxic';
    }
    if (/(phytophotodermatitis|urushiol|severe blistering|causes severe skin burns)/i.test(intro)) {
      return 'toxic';
    }
    if (hasInvasiveHeading || /(highly invasive|aggressive invasive|noxious weed|declared invasive|invasive species in|listed as an invasive)/i.test(`${intro} ${invasiveSec.slice(0, 500)}`)) {
      return 'invasive';
    }
    return 'safe';
  }

  async fetchLivePlantIntel(query, { uploadedImageUrl = null, geminiData = null, taxonHint = null } = {}) {
    const cleanQ = String(query || '').trim();
    if (!cleanQ) return null;

    // 1. Query iNaturalist for real plant taxa + photos
    let taxon = taxonHint || null;
    if (!taxon || !taxon.id) {
      const searchRes = await fetch(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(cleanQ)}&iconic_taxa=Plantae&per_page=5`);
      if (searchRes.ok) {
        const sData = await searchRes.json();
        const cands = (sData.results || []).filter(t => t && t.name);
        const ql = cleanQ.toLowerCase();
        cands.sort((a, b) => {
          const score = (t) => {
            let s = 0;
            if ((t.name || '').toLowerCase() === ql) s += 1000;
            if ((t.preferred_common_name || '').toLowerCase() === ql) s += 900;
            if (t.rank === 'species') s += 100;
            if (t.default_photo) s += 50;
            s += Math.min((t.observations_count || 0) / 1000, 40);
            return s;
          };
          return score(b) - score(a);
        });
        taxon = cands[0] || null;
      }
    }

    // Fetch rich taxon details (gallery photos + full ancestor taxonomy)
    let taxonDetail = taxon;
    if (taxon?.id) {
      try {
        const dRes = await fetch(`https://api.inaturalist.org/v1/taxa/${taxon.id}`);
        if (dRes.ok) {
          const dJson = await dRes.json();
          if (dJson.results?.[0]) taxonDetail = dJson.results[0];
        }
      } catch {}
    }

    const scientific = taxonDetail?.name || geminiData?.scientific || cleanQ;
    const rawCommon = taxonDetail?.preferred_common_name || geminiData?.species || scientific;
    const commonName = rawCommon.replace(/\b\w/g, c => c.toUpperCase());

    // Extract Wikipedia title cleanly from iNaturalist wikipedia_url if available
    let wikiTitle = scientific;
    if (taxonDetail?.wikipedia_url) {
      const wm = taxonDetail.wikipedia_url.match(/\/wiki\/([^#?]+)/);
      if (wm) wikiTitle = decodeURIComponent(wm[1]);
    }

    // 2. Query GBIF Species Match + Wikipedia full article in parallel
    const [gbifRes, wikiRes] = await Promise.allSettled([
      fetch(`https://api.gbif.org/v1/species/match?name=${encodeURIComponent(scientific)}`).then(r => r.ok ? r.json() : null),
      fetch(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts|pageimages&piprop=thumbnail&pithumbsize=720&explaintext=1&redirects=1&titles=${encodeURIComponent(wikiTitle)}&format=json&origin=*`).then(r => r.ok ? r.json() : null)
    ]);

    const gbif = gbifRes.status === 'fulfilled' && gbifRes.value?.matchType !== 'NONE' ? gbifRes.value : null;
    const wikiPage = wikiRes.status === 'fulfilled' ? Object.values(wikiRes.value?.query?.pages || {})[0] : null;
    const hasWiki = wikiPage && !wikiPage.missing && wikiPage.extract;
    const sections = hasWiki ? this.parseWikiSections(wikiPage.extract) : { intro: '' };

    // Build real photo gallery from user upload + iNaturalist + Wikipedia
    const gallery = [];
    const seen = new Set();
    const pushPhoto = (url, credit) => {
      const safe = this.safeMediaUrl(url);
      if (!safe || safe === 'assets/leaf-mark.png' || seen.has(safe)) return;
      seen.add(safe);
      gallery.push({ url: safe, credit: credit || 'Reference photo' });
    };
    if (uploadedImageUrl) pushPhoto(uploadedImageUrl, 'Your uploaded photo');
    if (taxonDetail?.taxon_photos?.length) {
      for (const tp of taxonDetail.taxon_photos) {
        const p = tp.photo || {};
        pushPhoto(p.medium_url || p.large_url || p.url, p.attribution || 'iNaturalist contributor');
        if (gallery.length >= 7) break;
      }
    } else if (taxonDetail?.default_photo) {
      pushPhoto(taxonDetail.default_photo.medium_url || taxonDetail.default_photo.url, taxonDetail.default_photo.attribution || 'iNaturalist contributor');
    }
    if (wikiPage?.thumbnail?.source && gallery.length < 7) {
      pushPhoto(wikiPage.thumbnail.source, 'Wikipedia / Wikimedia Commons');
    }

    if (!taxonDetail && !gbif && !hasWiki && !geminiData) return null;

    // Build authoritative taxonomy tree
    const anc = {};
    for (const a of (taxonDetail?.ancestors || [])) {
      if (['kingdom', 'phylum', 'class', 'order', 'family', 'genus'].includes(a.rank)) {
        anc[a.rank] = a.name;
      }
    }
    const parts = scientific.split(/\s+/);
    const taxonomy = {
      scientificWithAuthor: gbif?.scientificName || scientific,
      canonical: gbif?.canonicalName || scientific,
      speciesEpithet: geminiData?.speciesEpithet || (parts.length >= 2 ? parts[1] : '—'),
      genus: gbif?.genus || anc.genus || geminiData?.genus || parts[0] || '—',
      family: gbif?.family || anc.family || geminiData?.family || '—',
      order: gbif?.order || anc.order || geminiData?.order || '—',
      class: gbif?.class || anc.class || '—',
      phylum: gbif?.phylum || anc.phylum || '—',
      kingdom: gbif?.kingdom || anc.kingdom || 'Plantae',
      status: gbif?.status || (taxonDetail ? 'VERIFIED TAXON' : 'LIVE LOOKUP'),
      observations: taxonDetail?.observations_count ? Number(taxonDetail.observations_count).toLocaleString() : '—'
    };

    const dangerLevel = this.classifyLivePlant({ commonName, scientificName: scientific, sections, geminiData });
    const isSafe = dangerLevel === 'safe';

    const descSentences = this.pickSentences(sections.intro, 3, 260);
    const description = geminiData?.description || descSentences.join(' ') || `${commonName} (${scientific}) is a plant species cataloged in iNaturalist and GBIF.`;

    const controlText = this.findWikiSectionText(sections, /control|eradication|management|removal|chemical|mechanical/i)
      || this.findWikiSectionText(sections, /invasive|impact/i);
    const careText = this.findWikiSectionText(sections, /cultivation|care|growing|horticulture|propagation|planting|uses/i);
    const toxicText = this.findWikiSectionText(sections, /toxic|poison|phototoxic|hazard|health|safety/i);
    const featureText = this.findWikiSectionText(sections, /description|morphology|identif/i);
    const lookalikeText = this.findWikiSectionText(sections, /similar species|confusion|look.?alike/i);
    const habitatText = this.findWikiSectionText(sections, /distribution|habitat|range|ecology/i);

    // Build concrete Kill / Eradicate vs Nurture / Care steps using live internet text + structured guidance
    let actionTitle = 'How to Nurture & Care For';
    let stopProtocol = [];
    let safetyWarnings = Array.isArray(geminiData?.safetyWarnings) ? [...geminiData.safetyWarnings] : [];
    let careSpecs = geminiData?.careSpecs || null;

    if (dangerLevel === 'invasive') {
      actionTitle = 'How to Kill & Eradicate';
      const wikiSteps = this.pickSentences(controlText, 3, 210);
      stopProtocol = geminiData?.stopProtocol?.length
        ? geminiData.stopProtocol
        : [
            ...wikiSteps,
            'Wear gloves and cut stems near ground level before seeds mature — never compost or scatter root/stem fragments.',
            'Bag all cut canes, seed heads, and dug-out rhizomes in heavy contractor bags for landfill disposal.',
            'Re-inspect monthly across the growing season to eliminate resprouts and replant cleared soil with local natives.'
          ].slice(0, 6);
      if (!safetyWarnings.length) {
        safetyWarnings.push('Do not mow or rototill rhizome-forming invasives; tiny fragments create new infestations.');
      }
    } else if (dangerLevel === 'toxic') {
      actionTitle = 'Safety Warnings & How to Kill / Remove';
      const wikiSteps = this.pickSentences(`${toxicText} ${controlText}`, 3, 210);
      stopProtocol = geminiData?.stopProtocol?.length
        ? geminiData.stopProtocol
        : [
            ...wikiSteps,
            'Wear long sleeves, waterproof gloves, and eye protection — avoid touching sap or foliage directly.',
            'Never burn or string-trim toxic species (smoke and flying sap droplets cause severe burns or respiratory injury).',
            'Sever roots below the crown, seal all material in labeled plastic bags, and wash skin/tools immediately with cool soapy water.'
          ].slice(0, 6);
      if (!safetyWarnings.length) {
        safetyWarnings.push('Keep children and pets away; seek medical attention immediately for severe skin or eye exposure.');
      }
    } else {
      actionTitle = 'How to Nurture & Care For';
      const wikiSteps = this.pickSentences(careText, 3, 210);
      stopProtocol = geminiData?.stopProtocol?.length
        ? geminiData.stopProtocol
        : [
            ...wikiSteps,
            'Provide appropriate light matching its natural habitat and keep soil well-drained (avoid waterlogged roots).',
            'Water deeply at the base when top 1–2 inches of soil dry out, and mulch around roots to retain moisture.',
            'Prune dead blooms or damaged foliage cleanly and avoid harsh broad-spectrum pesticides to support pollinators.'
          ].slice(0, 6);
      if (!careSpecs) {
        careSpecs = {
          sunlight: /full sun|sunny/i.test(careText + habitatText) ? 'Full Sun (6+ hrs/day)' : /shade|understory|forest/i.test(careText + habitatText) ? 'Partial to Full Shade' : 'Bright Indirect / Part Sun',
          water: /drought|dry|arid|desert/i.test(careText + habitatText) ? 'Low — Let soil dry thoroughly' : /wetland|moist|riparian|bog/i.test(careText + habitatText) ? 'High — Keep soil consistently moist' : 'Moderate — Top 1–2 in. dry between waterings',
          soil: /well-drained|well drained|sandy|loam/i.test(careText + habitatText) ? 'Well-drained loamy or sandy mix' : 'Rich, breathable well-draining soil',
          habitat: this.pickSentences(habitatText, 1, 110)[0] || 'Check local USDA hardiness zone'
        };
      }
    }

    const sources = [];
    if (taxonDetail?.id) sources.push({ label: 'iNaturalist', url: `https://www.inaturalist.org/taxa/${taxonDetail.id}` });
    if (hasWiki && wikiPage?.title) sources.push({ label: 'Wikipedia', url: `https://en.wikipedia.org/wiki/${encodeURIComponent(wikiPage.title.replace(/ /g, '_'))}` });
    else if (taxonDetail?.wikipedia_url) sources.push({ label: 'Wikipedia', url: this.safeExternalUrl(taxonDetail.wikipedia_url) });
    if (gbif?.usageKey) sources.push({ label: 'GBIF Taxonomy', url: `https://www.gbif.org/species/${gbif.usageKey}` });

    const botanicalFeatures = geminiData?.botanicalFeatures?.length
      ? geminiData.botanicalFeatures
      : this.pickSentences(featureText, 3, 190);
    const lookalikeWarning = geminiData?.lookalikeWarning || this.pickSentences(lookalikeText, 2, 210).join(' ');
    const habitatNote = geminiData?.habitat || this.pickSentences(habitatText, 2, 210).join(' ');

    const sourceNames = [
      geminiData ? 'Gemini 2.5' : null,
      taxonDetail ? 'iNaturalist' : null,
      gbif ? 'GBIF' : null,
      hasWiki ? 'Wikipedia' : null
    ].filter(Boolean);

    return {
      species: commonName,
      scientific: taxonomy.scientificWithAuthor,
      canonicalScientific: taxonomy.canonical,
      family: taxonomy.family,
      taxonomy,
      dangerLevel,
      dangerTitle: dangerLevel === 'invasive'
        ? 'Invasive — High Danger'
        : dangerLevel === 'toxic'
          ? 'Caution — Toxic Plant'
          : 'Safe / Beneficial Plant',
      threatScore: dangerLevel === 'invasive' ? (geminiData?.threatScore || 90) : dangerLevel === 'toxic' ? (geminiData?.threatScore || 86) : 0,
      confidenceScore: geminiData?.confidenceScore || (gbif?.confidence || (taxonDetail ? 96 : 82)),
      isWeed: !isSafe,
      isBeneficial: isSafe,
      description,
      actionTitle,
      stopProtocol,
      safetyWarnings,
      careSpecs,
      botanicalFeatures,
      lookalikeWarning,
      habitatNote,
      nativeAlternatives: geminiData?.nativeAlternatives || (isSafe ? 'Pollinator-friendly native perennials and companion herbs suited to your hardiness zone.' : 'Local native shrubs, grasses, and wildflowers recommended by your state extension service.'),
      imageUrl: gallery[0]?.url || 'assets/leaf-mark.png',
      gallery,
      sources: sources.filter(s => s.url),
      aiPoweredBy: sourceNames.join(' + ') || 'Live Botanical Lookup'
    };
  }

  displayUnmatchedPhotoModal(imageDataUrl, errorReason = '') {
    const body = document.getElementById('resultModalBody');
    if (!body) return;
    const isMissingSecret = errorReason === 'missing_secret';
    const noticeHtml = isMissingSecret
      ? `<strong>Almost ready!</strong> The Supabase <code>analyze-plant</code> Edge Function is live, but the private <code>GEMINI_API_KEY</code> secret hasn't been saved in the Supabase Dashboard yet. Once you save it under <strong>Edge Functions → Secrets</strong>, photo scanning works automatically with zero exposed keys. In the meantime, you can also search the plant below:`
      : errorReason
        ? `Automatic photo scanning returned an error (${this.escapeHtml(errorReason)}). You can retry or search your plant below to pull <strong>real photos, scientific species, taxonomy, descriptions, and how to kill or nurture it</strong> from iNaturalist, GBIF &amp; Wikipedia.`
        : `Could not auto-identify this photo. Search your plant below to pull <strong>real photos, scientific species, taxonomy, descriptions, and how to kill or nurture it</strong> straight from iNaturalist, GBIF &amp; Wikipedia.`;
    body.innerHTML = `
      <div class="result-top">
        <div class="result-media-col">
          <img src="${this.escapeHtml(this.safeMediaUrl(imageDataUrl))}" class="result-img" alt="Uploaded plant photo">
        </div>
        <div class="result-info">
          <div class="result-chips">
            <span class="badge-chip soft-warn">${isMissingSecret ? 'Server Secret Needed' : 'Needs Plant Name'}</span>
            <span class="badge-chip soft-neutral">Key Kept Server-Side</span>
          </div>
          <h2 class="result-species">${isMissingSecret ? 'Add GEMINI_API_KEY in Supabase' : 'Finish Identifying This Photo'}</h2>
          <div class="unmatched-banner">
            ${noticeHtml}
          </div>
          <form id="resultInlineSearchForm" class="plant-search-row">
            <div class="search-field full">
              <i data-lucide="search"></i>
              <input type="text" id="resultInlineSearchInput" placeholder="Type plant name (e.g. Giant Hogweed, Lavender, Poison Ivy)..." autocomplete="off">
            </div>
            <button type="submit" class="btn btn-primary btn-sm">Pull Live Data</button>
          </form>
          <div id="resultInlineSuggest" class="plant-suggest-list hidden" style="margin-top:8px;"></div>
        </div>
      </div>
      <div class="quick-species-wrap">
        <span class="quick-species-label">Popular lookups:</span>
        <div class="candidate-bar">
          ${['Japanese knotweed', 'Giant hogweed', 'Poison ivy', 'Kudzu', 'Asclepias syriaca', 'Lavandula angustifolia', 'Monstera deliciosa', 'Helianthus annuus']
            .map(n => `<button type="button" class="candidate-chip" data-unmatched-pick="${this.escapeHtml(n)}">${this.escapeHtml(n)}</button>`).join('')}
        </div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" id="resUnmatchedClose">Close</button>
      </div>
    `;
    const inp = body.querySelector('#resultInlineSearchInput');
    const sug = body.querySelector('#resultInlineSuggest');
    inp?.addEventListener('input', () => {
      clearTimeout(this.suggestTimer);
      const q = inp.value.trim();
      if (q.length < 2) { sug?.classList.add('hidden'); return; }
      this.suggestTimer = setTimeout(() => this.renderPlantSuggestions(q, sug, (picked) => {
        this.closeModal('resultModal');
        document.getElementById('scannerModal')?.classList.add('active');
        this.runLivePlantLookup(picked.name || picked.preferred_common_name, { uploadedImageUrl: imageDataUrl, dispatchIfDanger: false, taxonHint: picked });
      }), 240);
    });
    body.querySelector('#resultInlineSearchForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = (inp?.value || '').trim();
      if (q.length < 2) return;
      this.closeModal('resultModal');
      document.getElementById('scannerModal')?.classList.add('active');
      this.runLivePlantLookup(q, { uploadedImageUrl: imageDataUrl, dispatchIfDanger: false });
    });
    body.querySelectorAll('[data-unmatched-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.closeModal('resultModal');
        document.getElementById('scannerModal')?.classList.add('active');
        this.runLivePlantLookup(btn.getAttribute('data-unmatched-pick'), { uploadedImageUrl: imageDataUrl, dispatchIfDanger: false });
      });
    });
    body.querySelector('#resUnmatchedClose')?.addEventListener('click', () => this.closeModal('resultModal'));
    document.getElementById('resultModal')?.classList.add('active');
    this.initLucide();
  }

  displayResultModal(result, dispatchRecord = null) {
    const body = document.getElementById('resultModalBody');
    if (!body) return;
    const isSafe = result.dangerLevel === 'safe' || result.isWeed === false;
    const badgeCls = isSafe ? 'soft-safe' : result.dangerLevel === 'toxic' ? 'soft-warn' : 'soft-danger';
    const tax = result.taxonomy || {};
    const gallery = (result.gallery && result.gallery.length) ? result.gallery : [{ url: result.imageUrl || 'assets/leaf-mark.png', credit: '' }];

    const dispatchBanner = (!isSafe && dispatchRecord) ? `
      <div class="result-alert-dispatched">
        <div>
          <strong>Danger Alert Dispatched!</strong><br>
          <span>${dispatchRecord.recipients.length} verified subscriber${dispatchRecord.recipients.length === 1 ? '' : 's'} notified via Email &amp; SMS with clearance passcode.</span>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="resViewOutboxBtn">View Outbox</button>
      </div>
    ` : '';

    const safeBanner = isSafe ? `
      <div class="result-safe-banner">
        <i data-lucide="check-circle-2"></i>
        <div><strong>Beneficial / Non-Invasive Plant:</strong> Safe to keep and nurture. Follow the care guide below to help it thrive.</div>
      </div>
    ` : '';

    const warningBox = (!isSafe && (result.safetyWarnings || []).length) ? `
      <div class="result-box warn">
        <div class="result-box-head"><i data-lucide="triangle-alert"></i><span>Safety Warnings</span></div>
        <ul class="result-list">
          ${result.safetyWarnings.map(w => `<li>${this.escapeHtml(w)}</li>`).join('')}
        </ul>
      </div>
    ` : '';

    const careSpecsHtml = (isSafe && result.careSpecs) ? `
      <div class="care-specs-grid">
        ${result.careSpecs.sunlight ? `<div class="care-spec-item"><strong>Sunlight</strong>${this.escapeHtml(result.careSpecs.sunlight)}</div>` : ''}
        ${result.careSpecs.water ? `<div class="care-spec-item"><strong>Watering</strong>${this.escapeHtml(result.careSpecs.water)}</div>` : ''}
        ${result.careSpecs.soil ? `<div class="care-spec-item"><strong>Soil</strong>${this.escapeHtml(result.careSpecs.soil)}</div>` : ''}
        ${result.careSpecs.habitat ? `<div class="care-spec-item"><strong>Natural Habitat</strong>${this.escapeHtml(result.careSpecs.habitat)}</div>` : ''}
      </div>
    ` : '';

    body.innerHTML = `
      <div class="result-top">
        <div class="result-media-col">
          <img src="${this.escapeHtml(this.safeMediaUrl(gallery[0].url))}" class="result-img" id="resultHeroImg" alt="${this.escapeHtml(result.species)}">
          ${gallery.length > 1 ? `
            <div class="result-gallery">
              ${gallery.slice(0, 4).map((g, i) => `
                <button type="button" class="result-gallery-thumb ${i === 0 ? 'active' : ''}" data-gal-idx="${i}" title="${this.escapeHtml(g.credit || 'Reference photo')}">
                  <img src="${this.escapeHtml(this.safeMediaUrl(g.url))}" alt="" loading="lazy">
                </button>
              `).join('')}
            </div>
          ` : ''}
          <div class="result-photo-credit" id="resultPhotoCredit">${this.escapeHtml(gallery[0].credit || '')}</div>
        </div>
        <div class="result-info">
          <div class="result-chips">
            <span class="badge-chip ${badgeCls}">${this.escapeHtml(result.dangerTitle)}</span>
            <span class="badge-chip soft-blue">${this.escapeHtml(String(result.confidenceScore || 95))}% Confidence</span>
            <span class="badge-chip soft-neutral">${this.escapeHtml(result.aiPoweredBy || 'Live Lookup')}</span>
          </div>
          <h2 class="result-species">${this.escapeHtml(result.species)}</h2>
          <div class="result-sci">${this.escapeHtml(result.scientific)}${result.family ? ` • ${this.escapeHtml(result.family)}` : ''}</div>
          <div class="threat-box">
            <div class="threat-row">
              <span>Ecological Threat</span>
              <span>${isSafe ? '0% — Safe & Beneficial' : `${this.escapeHtml(result.threatScore)}% Threat`}</span>
            </div>
            <div class="threat-track">
              <div class="threat-fill ${result.dangerLevel}" style="width:${isSafe ? 4 : Math.max(result.threatScore || 70, 10)}%;"></div>
            </div>
          </div>
          <p style="font-size:0.84rem;color:var(--text-secondary);line-height:1.5;">${this.escapeHtml(result.description)}</p>
          ${(result.sources || []).length ? `
            <div class="result-sources-row">
              <span style="font-size:0.68rem;font-weight:700;color:var(--text-tertiary);text-transform:uppercase;">Live Sources:</span>
              ${result.sources.map(s => `<a href="${this.escapeHtml(this.safeExternalUrl(s.url))}" target="_blank" rel="noopener noreferrer" class="source-pill-link">${this.escapeHtml(s.label)} ↗</a>`).join('')}
            </div>
          ` : ''}
        </div>
      </div>

      ${dispatchBanner}
      ${safeBanner}

      <div class="result-box">
        <div class="result-box-head"><i data-lucide="dna"></i><span>Scientific Classification &amp; Species</span></div>
        <div class="taxonomy-grid">
          <div class="tax-cell"><div class="tax-label">Kingdom</div><div class="tax-value">${this.escapeHtml(tax.kingdom || 'Plantae')}</div></div>
          <div class="tax-cell"><div class="tax-label">Class</div><div class="tax-value">${this.escapeHtml(tax.class || '—')}</div></div>
          <div class="tax-cell"><div class="tax-label">Order</div><div class="tax-value">${this.escapeHtml(tax.order || '—')}</div></div>
          <div class="tax-cell"><div class="tax-label">Family</div><div class="tax-value">${this.escapeHtml(tax.family || result.family || '—')}</div></div>
          <div class="tax-cell"><div class="tax-label">Genus</div><div class="tax-value italic">${this.escapeHtml(tax.genus || '—')}</div></div>
          <div class="tax-cell"><div class="tax-label">Species</div><div class="tax-value italic">${this.escapeHtml(tax.speciesEpithet || '—')}</div></div>
          <div class="tax-cell"><div class="tax-label">Status</div><div class="tax-value">${this.escapeHtml(tax.status || 'VERIFIED')}</div></div>
          <div class="tax-cell"><div class="tax-label">iNat Sightings</div><div class="tax-value">${this.escapeHtml(tax.observations || '—')}</div></div>
        </div>
      </div>

      ${warningBox}

      <div class="result-box ${isSafe ? 'care' : 'stop'}">
        <div class="result-box-head">
          <i data-lucide="${isSafe ? 'sprout' : 'shield-alert'}"></i>
          <span>${this.escapeHtml(result.actionTitle || (isSafe ? 'How to Nurture & Care For' : 'How to Kill & Eradicate'))}</span>
        </div>
        <ul class="result-list">
          ${(result.stopProtocol || []).map(step => `<li>${this.escapeHtml(step)}</li>`).join('')}
        </ul>
        ${careSpecsHtml}
      </div>

      ${(result.botanicalFeatures || []).length ? `
        <div class="result-box">
          <div class="result-box-head"><i data-lucide="microscope"></i><span>Botanical Description &amp; Traits</span></div>
          <ul class="result-list">
            ${result.botanicalFeatures.map(f => `<li>${this.escapeHtml(f)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      ${(result.lookalikeWarning || result.habitatNote) ? `
        <div class="result-box">
          <div class="result-box-head"><i data-lucide="globe"></i><span>Habitat &amp; Lookalike Notes</span></div>
          ${result.habitatNote ? `<p style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:6px;line-height:1.48;"><strong>Distribution / Habitat:</strong> ${this.escapeHtml(result.habitatNote)}</p>` : ''}
          ${result.lookalikeWarning ? `<p style="font-size:0.82rem;color:var(--text-secondary);line-height:1.48;"><strong>Lookalikes:</strong> ${this.escapeHtml(result.lookalikeWarning)}</p>` : ''}
        </div>
      ` : ''}

      <div class="result-box">
        <div class="result-box-head"><i data-lucide="search"></i><span>Look Up Another Plant Live</span></div>
        <form id="resultQuickLookupForm" class="plant-search-row">
          <div class="search-field full">
            <i data-lucide="globe"></i>
            <input type="text" id="resultQuickLookupInput" placeholder="Search any plant name straight from the internet..." autocomplete="off">
          </div>
          <button type="submit" class="btn btn-secondary btn-sm">Search</button>
        </form>
      </div>

      <div class="form-actions">
        <button type="button" class="btn btn-secondary" id="resDismissBtn">Dismiss</button>
        ${(!isSafe && !dispatchRecord) ? `<button type="button" class="btn btn-danger-soft" id="resDispatchNowBtn"><i data-lucide="siren"></i> Send Danger Alert</button>` : ''}
        <button type="button" class="btn btn-primary" id="resTagMapBtn"><i data-lucide="map-pin"></i> Tag on Map</button>
      </div>
    `;

    // Gallery thumbnail switcher
    const heroImg = body.querySelector('#resultHeroImg');
    const creditEl = body.querySelector('#resultPhotoCredit');
    body.querySelectorAll('[data-gal-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-gal-idx'));
        const item = gallery[idx];
        if (!item || !heroImg) return;
        heroImg.src = this.safeMediaUrl(item.url);
        if (creditEl) creditEl.textContent = item.credit || '';
        body.querySelectorAll('[data-gal-idx]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    body.querySelector('#resDismissBtn')?.addEventListener('click', () => this.closeModal('resultModal'));
    body.querySelector('#resTagMapBtn')?.addEventListener('click', () => {
      this.closeModal('resultModal');
      this.openSightingFormWithCoords(37.7749, -122.4194);
    });
    body.querySelector('#resViewOutboxBtn')?.addEventListener('click', () => {
      this.closeModal('resultModal');
      this.switchTab('alerts');
      this.switchAlertsSubTab('outbox');
    });
    body.querySelector('#resDispatchNowBtn')?.addEventListener('click', async () => {
      const rec = await this.dispatchDangerAlert(result, {
        source: 'Manual Alert from Live Lookup',
        locationText: 'Pending Map Pin',
        lat: 37.7749,
        lng: -122.4194
      });
      this.displayResultModal(result, rec);
    });
    body.querySelector('#resultQuickLookupForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = (body.querySelector('#resultQuickLookupInput')?.value || '').trim();
      if (q.length < 2) return;
      this.closeModal('resultModal');
      document.getElementById('scannerModal')?.classList.add('active');
      this.runLivePlantLookup(q, { uploadedImageUrl: null, dispatchIfDanger: false });
    });

    document.getElementById('resultModal')?.classList.add('active');
    this.initLucide();
  }

  openSightingFormWithCoords(lat, lng, locationText = '') {
    if (!this.activeAnalysisResult) this.activeAnalysisResult = { ...SAMPLE_PLANT_PRESETS.kudzu };
    document.getElementById('sightingSpeciesInput').value = this.activeAnalysisResult.species;
    document.getElementById('sightingDangerInput').value = this.activeAnalysisResult.dangerTitle;
    document.getElementById('sightingLatInput').value = parseFloat(lat).toFixed(4);
    document.getElementById('sightingLngInput').value = parseFloat(lng).toFixed(4);
    const loc = document.getElementById('sightingLocationText');
    if (loc && locationText) loc.value = locationText;
    const rep = document.getElementById('sightingReporterInput');
    if (rep) rep.value = this.currentUser?.nickname || 'Patroller';
    document.getElementById('newSightingModal')?.classList.add('active');
  }

  async handleSightingSubmit(e) {
    e.preventDefault();
    const res = this.activeAnalysisResult || SAMPLE_PLANT_PRESETS.kudzu;
    const lat = parseFloat(document.getElementById('sightingLatInput').value) || 37.7749;
    const lng = parseFloat(document.getElementById('sightingLngInput').value) || -122.4194;
    const locationText = (document.getElementById('sightingLocationText').value || '').trim() || 'Reported Location';
    const reportedBy = (document.getElementById('sightingReporterInput').value || '').trim() || this.currentUser?.nickname || 'Patroller';

    const newSighting = {
      id: `sighting-${Date.now()}`,
      species: res.species,
      scientific: res.scientific,
      dangerLevel: res.dangerLevel,
      dangerTitle: res.dangerTitle,
      threatScore: res.threatScore,
      description: res.description,
      stopProtocol: res.stopProtocol || [],
      nativeAlternatives: res.nativeAlternatives || '',
      imageUrl: res.imageUrl,
      lat,
      lng,
      locationText,
      reportedBy,
      reportedAt: 'Just now',
      status: 'active',
      verifications: 1
    };

    this.sightings.unshift(newSighting);
    this.saveJSON('plant_patrol_sightings_v3', this.sightings);
    this.updateStatsBar();
    this.renderMapMarkers();
    this.renderSightingsFeed();
    this.closeModal('newSightingModal');
    this.switchTab('map');
    this.map?.setView([lat, lng], 14);

    if (this.hasSupabase()) {
      this.supabaseRest('/rest/v1/sightings', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: this.mapSightingToDbRow(newSighting)
      }).catch(err => {
        console.warn('Supabase insert failed:', err);
        this.showToast('Cloud sync warning', 'Saved locally, but could not sync to cloud database.', 'warn');
      });
    }

    if (this.isDangerous(newSighting) && this.settings.autoAlert) {
      await this.dispatchDangerAlert(newSighting, { source: 'Map Sighting Tagged', locationText, lat, lng });
    } else {
      this.showToast('Sighting published', `${newSighting.species} added to the map.`, 'success');
    }
  }

  /* ---------- Alerts, AI Townsperson Verification, Directory & Vault ---------- */
  initAlertsPortal() {
    document.querySelectorAll('#alertsSubNav .sub-tab').forEach(tab => {
      tab.addEventListener('click', () => this.switchAlertsSubTab(tab.getAttribute('data-subtab')));
    });

    document.getElementById('subRoleSelect')?.addEventListener('change', () => this.syncSignupRoleUI());
    this.syncSignupRoleUI();

    document.getElementById('alertSignupForm')?.addEventListener('submit', (e) => this.handleSubscriberSignup(e));
    document.getElementById('rosterSearchInput')?.addEventListener('input', () => this.renderRoster());
    document.querySelectorAll('#rosterRoleFilter .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#rosterRoleFilter .seg-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.rosterRoleFilter = btn.getAttribute('data-role');
        this.renderRoster();
      });
    });

    document.getElementById('exportRosterCsvBtn')?.addEventListener('click', () => this.exportRosterCSV());
    document.getElementById('manualBroadcastBtn')?.addEventListener('click', () => this.triggerManualBroadcast());
    document.getElementById('sendTestAlertBtn')?.addEventListener('click', () => {
      this.dispatchDangerAlert(SAMPLE_PLANT_PRESETS.hogweed, {
        source: 'Manual Test Alert',
        locationText: 'Twin Peaks East Trail (Test)',
        lat: 37.769,
        lng: -122.448
      });
    });
    document.getElementById('clearOutboxBtn')?.addEventListener('click', () => {
      if (!confirm('Clear all alert dispatch history?')) return;
      this.outbox = [];
      this.unreadAlerts = 0;
      this.saveJSON('plant_patrol_outbox_v3', this.outbox);
      this.renderOutbox();
      this.updateBadges();
    });

    document.getElementById('vaultGoVerifyBtn')?.addEventListener('click', () => this.switchAlertsSubTab('signup'));
    document.getElementById('copyAllCodesBtn')?.addEventListener('click', () => this.copyClearanceMemo());
    document.getElementById('printSlipBtn')?.addEventListener('click', () => window.print());
    document.getElementById('lockVaultBtn')?.addEventListener('click', () => {
      this.verifiedOfficial = null;
      localStorage.removeItem('plant_patrol_verified_v3');
      this.renderVault();
      this.showToast('Vault locked', 'Verify again to view clearance codes.', 'info');
    });

    this.prefillUserFields();
  }

  syncSignupRoleUI() {
    const role = document.getElementById('subRoleSelect')?.value || 'Townsperson';
    const label = document.getElementById('subProofLabel');
    const hint = document.getElementById('subProofHint');
    const badgeGroup = document.getElementById('subBadgeGroup');
    if (role === 'Townsperson') {
      if (label) label.textContent = 'Local Townsperson Verification Note';
      if (hint) hint.textContent = 'Name a nearby park, street intersection, zip code, or landmark. Gemini AI verifies genuine local residents and blocks spam/bots.';
      if (badgeGroup) badgeGroup.style.opacity = '0.6';
    } else {
      if (label) label.textContent = `${role} Agency & Patrol Jurisdiction`;
      if (hint) hint.textContent = `Requires an official government or municipal email (.gov, .us, sfgov.org, parks.ca.gov, nps.gov, etc.) plus valid ${role} badge ID.`;
      if (badgeGroup) badgeGroup.style.opacity = '1';
    }
  }

  setStepper(stepNum, done = false) {
    document.querySelectorAll('#verifyStepper .step-row').forEach(row => {
      const n = Number(row.getAttribute('data-step'));
      row.classList.remove('active', 'done');
      if (done || n < stepNum) row.classList.add('done');
      else if (n === stepNum) row.classList.add('active');
    });
  }

  async handleSubscriberSignup(e) {
    e.preventDefault();
    const banner = document.getElementById('signupAlertBanner');
    banner?.classList.add('hidden');

    const name = (document.getElementById('subNameInput')?.value || '').trim();
    const role = document.getElementById('subRoleSelect')?.value || 'Townsperson';
    const email = (document.getElementById('subEmailInput')?.value || '').trim().toLowerCase();
    const phoneRaw = (document.getElementById('subPhoneInput')?.value || '').trim();
    const town = (document.getElementById('subTownInput')?.value || '').trim();
    const badge = (document.getElementById('subBadgeInput')?.value || '').trim().toUpperCase();
    const proof = (document.getElementById('subProofInput')?.value || '').trim();
    const chEmail = Boolean(document.getElementById('subChannelEmail')?.checked);
    const chSms = Boolean(document.getElementById('subChannelSms')?.checked);
    const scope = document.getElementById('subScopeSelect')?.value || 'all_danger';
    const attest = Boolean(document.getElementById('subAttestCheck')?.checked);

    const showBanner = (type, msg) => {
      if (!banner) return;
      banner.className = `inline-alert ${type}`;
      banner.innerHTML = msg;
      banner.classList.remove('hidden');
    };

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    const phoneDigits = phoneRaw.replace(/\D/g, '');
    const phoneValid = phoneDigits.length >= 10 && phoneDigits.length <= 15 && !/^(\d)\1+$/.test(phoneDigits);

    if (!name || name.length < 2) return showBanner('error', 'Please enter your full name.');
    if (!emailValid) return showBanner('error', 'Please enter a valid email address.');
    if (!phoneValid) return showBanner('error', 'Please enter a valid mobile phone number (at least 10 real digits).');
    if (!town || town.length < 3) return showBanner('error', 'Please enter your town, city, or park jurisdiction.');
    if (!proof || proof.length < 8) return showBanner('error', 'Please add a short verification note (nearby park, street, zip, or agency).');
    if (!chEmail && !chSms) return showBanner('error', 'Select at least one alert channel (Email or Phone / SMS).');
    if (!attest) return showBanner('error', 'Please check the opt-in confirmation box.');

    // Switch AI Panel to loading
    document.getElementById('verifyIdleView')?.classList.add('hidden');
    document.getElementById('verifyResultView')?.classList.add('hidden');
    document.getElementById('verifyLoadingView')?.classList.remove('hidden');
    this.setStepper(1);

    await new Promise(r => setTimeout(r, 380));
    this.setStepper(2);

    const applicant = { name, role, email, phone: this.formatPhone(phoneRaw), town, badge, proof };
    let verdict;
    try {
      verdict = await this.verifySubscriberWithAI(applicant);
    } catch (err) {
      console.warn('AI townsperson check fallback:', err);
      verdict = this.verifySubscriberOffline(applicant);
    }

    this.setStepper(3);
    await new Promise(r => setTimeout(r, 350));
    this.setStepper(3, true);

    document.getElementById('verifyLoadingView')?.classList.add('hidden');
    const resultView = document.getElementById('verifyResultView');
    resultView?.classList.remove('hidden');

    if (verdict.verified) {
      let finalBadge = badge;
      if (!finalBadge && role !== 'Townsperson') {
        finalBadge = `${role.includes('Council') ? 'CC' : 'RGR'}-${Math.floor(1000 + Math.random() * 9000)}`;
      } else if (finalBadge && !finalBadge.includes('-') && role !== 'Townsperson') {
        finalBadge = `${role.includes('Council') ? 'CC' : 'RGR'}-${finalBadge}`;
      }

      const record = {
        id: `SUB-${Math.floor(1000 + Math.random() * 9000)}`,
        name,
        role,
        email,
        phone: applicant.phone,
        town,
        badge: finalBadge,
        proof,
        channels: { email: chEmail, sms: chSms },
        scope,
        aiVerified: true,
        aiClassification: verdict.classification,
        aiConfidence: verdict.confidenceScore,
        aiReason: verdict.reason,
        verifiedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      };

      const existingIdx = this.roster.findIndex(o => o.email.toLowerCase() === email);
      if (existingIdx >= 0) this.roster[existingIdx] = record;
      else this.roster.unshift(record);
      this.saveJSON('plant_patrol_roster_v4', this.roster);

      this.verifiedOfficial = record;
      this.saveJSON('plant_patrol_verified_v3', record);

      this.renderRoster();
      this.renderVault();
      this.updateBadges();

      showBanner('success', `<strong>Verified!</strong> ${this.escapeHtml(name)} added to the Email &amp; Phone alert list as <strong>${this.escapeHtml(role)}</strong>.`);
      this.showToast(`Verified as ${role}`, `${name} is now enrolled in danger alerts.`, 'success', 'View Roster', () => this.switchAlertsSubTab('directory'));
    } else {
      showBanner('error', `<strong>Verification Declined:</strong> ${this.escapeHtml(verdict.reason)}`);
      this.showToast('AI Verification Declined', verdict.reason, 'danger');
    }

    if (resultView) {
      resultView.innerHTML = `
        <div class="verdict-header">
          <div class="verdict-icon ${verdict.verified ? 'pass' : 'fail'}">
            <i data-lucide="${verdict.verified ? 'shield-check' : 'shield-x'}"></i>
          </div>
          <div>
            <div style="font-size:1rem;font-weight:700;">${verdict.verified ? `Verified ${this.escapeHtml(role)}` : 'Verification Declined'}</div>
            <div style="font-size:0.78rem;color:var(--text-secondary);">AI Confidence: ${this.escapeHtml(String(verdict.confidenceScore))}% • ${this.escapeHtml(verdict.engine || 'Gemini 2.5 Flash')}</div>
          </div>
        </div>
        <p style="font-size:0.83rem;color:var(--text-secondary);line-height:1.48;">${this.escapeHtml(verdict.reason)}</p>
        <div class="verdict-checks">
          ${(verdict.checks || []).map(c => `
            <div class="verdict-check-item ${c.passed ? 'ok' : 'bad'}">
              <i data-lucide="${c.passed ? 'check-circle-2' : 'x-circle'}"></i>
              <span>${this.escapeHtml(c.label)}</span>
            </div>
          `).join('')}
        </div>
        ${verdict.verified ? `
          <div class="roster-btns" style="margin-top:12px;">
            <button type="button" class="btn btn-primary btn-sm" id="verdictOpenVaultBtn"><i data-lucide="key-round"></i> View Clearance Vault</button>
            <button type="button" class="btn btn-secondary btn-sm" id="verdictOpenDirBtn"><i data-lucide="users"></i> Open Directory</button>
          </div>
        ` : ''}
      `;
      resultView.querySelector('#verdictOpenVaultBtn')?.addEventListener('click', () => this.switchAlertsSubTab('vault'));
      resultView.querySelector('#verdictOpenDirBtn')?.addEventListener('click', () => this.switchAlertsSubTab('directory'));
      this.initLucide();
    }
  }

  // Strict domain check helper for official roles
  checkAgencyEmail(email) {
    const domain = (email.split('@')[1] || '').toLowerCase();
    const consumer = ['gmail.com', 'googlemail.com', 'yahoo.com', 'ymail.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com', 'me.com', 'aol.com', 'protonmail.com', 'proton.me', 'mail.com', 'zoho.com', 'gmx.com'];
    if (consumer.includes(domain)) return { ok: false, domain, reason: `Public email provider (@${domain}) cannot verify official Ranger or Council status.` };
    const gov = domain.endsWith('.gov') || domain.endsWith('.us') || domain.endsWith('.mil') || /council|city|gov|parks|ranger|forest|county|municipal|conservation|wildlife|state/i.test(domain);
    return { ok: gov, domain, reason: gov ? `Official municipal/agency domain (@${domain}) recognized.` : `Domain @${domain} is not a recognized government or park agency domain.` };
  }

  async verifySubscriberWithAI(applicant) {
    const domainCheck = this.checkAgencyEmail(applicant.email);
    const requiresOfficial = applicant.role === 'Park Ranger' || applicant.role === 'City Councilmember';

    // Hard gate before AI: consumer emails cannot spoof Park Ranger / City Council
    if (requiresOfficial && !domainCheck.ok) {
      return {
        verified: false,
        classification: 'unverified',
        confidenceScore: 98,
        engine: 'Policy + Gemini Gate',
        reason: `${domainCheck.reason} Sign up as a Townsperson instead or use your official agency email.`,
        checks: [
          { label: 'Email & phone syntax valid', passed: true },
          { label: `Official ${applicant.role} email domain`, passed: false },
          { label: 'Role claim eligible', passed: false }
        ]
      };
    }

    if (!AI_PROXY_URL) {
      return this.verifySubscriberOffline(applicant);
    }

    const verifyHeaders = { 'Content-Type': 'application/json' };
    if (SUPABASE_KEY && AI_PROXY_URL.includes('.supabase.co')) {
      verifyHeaders.apikey = SUPABASE_KEY;
    }

    const res = await fetch(`${AI_PROXY_URL}/verify-applicant`, {
      method: 'POST',
      headers: verifyHeaders,
      body: JSON.stringify({ applicant, domainOk: domainCheck.ok })
    });

    if (!res.ok) throw new Error(`AI proxy HTTP ${res.status}`);
    const parsed = await res.json();
    parsed.engine = parsed.engine || 'Gemini 2.5 Flash (Secure Proxy)';

    // Double-check official badge rule client-side
    if (requiresOfficial && (!applicant.badge || applicant.badge.length < 3)) {
      parsed.verified = false;
      parsed.reason = `A valid ${applicant.role} Badge / Agency ID (at least 3 characters) is required.`;
    }
    return parsed;
  }

  verifySubscriberOffline(applicant) {
    const spamRe = /(asdf|qwer|test\b|hack|give password|spam|fake|idk|lol|none|n\/a|mars|nowhere)/i;
    const repeatedName = /^(.)\1{2,}$/.test(applicant.name.replace(/\s+/g, ''));
    const looksSpam = repeatedName || spamRe.test(`${applicant.name} ${applicant.town} ${applicant.proof}`);
    const domainCheck = this.checkAgencyEmail(applicant.email);
    const requiresOfficial = applicant.role === 'Park Ranger' || applicant.role === 'City Councilmember';

    if (requiresOfficial && !domainCheck.ok) {
      return {
        verified: false,
        classification: 'unverified',
        confidenceScore: 96,
        engine: 'Offline Verifier',
        reason: `${domainCheck.reason} Use a verified government email or register as a Townsperson.`,
        checks: [
          { label: 'Contact format valid', passed: true },
          { label: 'Official agency domain check', passed: false }
        ]
      };
    }
    if (requiresOfficial && (!applicant.badge || applicant.badge.length < 3)) {
      return {
        verified: false,
        classification: 'unverified',
        confidenceScore: 92,
        engine: 'Offline Verifier',
        reason: 'Please enter a valid municipal or ranger badge ID.',
        checks: [
          { label: 'Official domain valid', passed: true },
          { label: 'Badge / ID provided', passed: false }
        ]
      };
    }
    if (looksSpam || applicant.proof.length < 10) {
      return {
        verified: false,
        classification: 'suspicious',
        confidenceScore: 91,
        engine: 'Offline Verifier',
        reason: 'Verification note does not sufficiently demonstrate a genuine local townsperson or official.',
        checks: [
          { label: 'Contact format valid', passed: true },
          { label: 'Authentic local residency note', passed: false }
        ]
      };
    }

    const cls = applicant.role === 'Park Ranger' ? 'park_ranger' : applicant.role === 'City Councilmember' ? 'city_council' : 'townsperson';
    return {
      verified: true,
      classification: cls,
      confidenceScore: requiresOfficial ? 97.2 : 91.5,
      engine: 'Offline Verifier',
      reason: requiresOfficial ? `Official domain (@${domainCheck.domain}) and badge verified.` : 'Plausible resident details and local verification note passed checks.',
      checks: [
        { label: 'Email & phone format verified', passed: true },
        { label: requiresOfficial ? 'Official agency domain verified' : 'Local townsperson check passed', passed: true },
        { label: 'Enrolled for danger plant alerts', passed: true }
      ]
    };
  }

  /* ---------- Alert & Passcode Dispatch Engine ---------- */
  async dispatchDangerAlert(plant, context = {}) {
    const source = context.source || 'AI Vision Scan';
    const locationText = context.locationText || 'Reported Location';
    const threat = Number(plant.threatScore) || (plant.dangerLevel === 'toxic' ? 88 : 90);
    const coords = (context.lat && context.lng) ? `${Number(context.lat).toFixed(4)}, ${Number(context.lng).toFixed(4)}` : '37.7749, -122.4194';

    const recipients = this.roster.filter(sub => {
      if (!sub.aiVerified) return false;
      if (sub.scope === 'critical' && threat < 85) return false;
      return sub.channels?.email || sub.channels?.sms;
    });

    const emailCount = recipients.filter(r => r.channels?.email).length;
    const smsCount = recipients.filter(r => r.channels?.sms).length;

    const emailBody =
`PLANT PATROL — DANGEROUS PLANT ALERT
--------------------------------------------------
Species:      ${plant.species} (${plant.scientific || 'Unknown'})
Danger Level: ${plant.dangerTitle} (${threat}% Threat)
Detected Via: ${source}
Location:     ${locationText}
Coordinates:  ${coords}
Reported By:  ${this.currentUser?.nickname || 'Plant Patrol Scanner'}

Safety / Stop Protocol:
${(plant.stopProtocol || ['Avoid bare skin contact and report location.']).map((s, i) => `${i + 1}. ${s}`).join('\n')}

Authorized Clearance Passcode(s):
• Townspeople / Patrol Clearance: ${AUTHORIZED_PASSCODES.master}
• Park Ranger Biohazard Code:     ${AUTHORIZED_PASSCODES.biohazard}
• City Council Audit Code:        ${AUTHORIZED_PASSCODES.council}

Use your role's code when marking this hazard cleared in Plant Patrol:
${typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : 'Plant Patrol App'}`;

    const smsBody = `PLANT PATROL ALERT: ${plant.species} (${threat}% ${plant.dangerLevel.toUpperCase()}) at ${locationText} (${coords}). Avoid contact. Clearance code: ${AUTHORIZED_PASSCODES.master}. Ranger biohazard: ${AUTHORIZED_PASSCODES.biohazard}.`;

    const record = {
      id: `ALT-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
      species: plant.species,
      scientific: plant.scientific || '',
      dangerLevel: plant.dangerLevel,
      dangerTitle: plant.dangerTitle,
      threatScore: threat,
      source,
      locationText,
      coords,
      emailSubject: `[Plant Patrol Alert] ${plant.species} detected at ${locationText}`,
      emailBody,
      smsBody,
      emailCount,
      smsCount,
      webhookStatus: 'local',
      recipients: recipients.map(r => ({
        name: r.name,
        role: r.role,
        email: r.email,
        phone: r.phone,
        channels: r.channels,
        passcodes: this.getPasscodesForRole(r.role)
      }))
    };

    // Optional real webhook POST (Zapier / Make / Resend / Twilio function)
    if (this.settings.webhookUrl) {
      try {
        const wRes = await fetch(this.settings.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record)
        });
        record.webhookStatus = wRes.ok ? `delivered (${wRes.status})` : `error (${wRes.status})`;
      } catch {
        record.webhookStatus = 'failed (CORS/offline)';
      }
    }

    this.outbox.unshift(record);
    if (this.outbox.length > 40) this.outbox = this.outbox.slice(0, 40);
    this.unreadAlerts += 1;
    this.saveJSON('plant_patrol_outbox_v3', this.outbox);
    this.renderOutbox();
    this.updateBadges();

    // Native Browser Notification (if granted)
    if (this.settings.browserNotif && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification(`Danger Alert: ${plant.species}`, {
          body: `${recipients.length} notified • ${locationText}`,
          icon: 'assets/icon-192.png'
        });
      } catch {}
    }

    this.showToast(
      `Danger Alert Dispatched`,
      `${plant.species} • ${recipients.length} notified (${emailCount} email, ${smsCount} SMS)`,
      'danger',
      'Open Outbox',
      () => { this.switchTab('alerts'); this.switchAlertsSubTab('outbox'); },
      5600
    );

    return record;
  }

  triggerManualBroadcast() {
    const activeDanger = this.sightings.find(s => s.status === 'active' && this.isDangerous(s)) || SAMPLE_PLANT_PRESETS.kudzu;
    this.dispatchDangerAlert(activeDanger, {
      source: 'Manual Roster Broadcast',
      locationText: activeDanger.locationText || 'Community Patrol Zone',
      lat: activeDanger.lat || 37.7749,
      lng: activeDanger.lng || -122.4194
    });
  }

  /* ---------- Render Directory, Outbox & Vault ---------- */
  renderRoster() {
    const tbody = document.getElementById('rosterTableBody');
    if (!tbody) return;
    const q = (document.getElementById('rosterSearchInput')?.value || '').toLowerCase().trim();

    const filtered = this.roster.filter(sub => {
      if (this.rosterRoleFilter !== 'all' && sub.role !== this.rosterRoleFilter) return false;
      if (!q) return true;
      return `${sub.name} ${sub.email} ${sub.phone} ${sub.town} ${sub.badge} ${sub.role}`.toLowerCase().includes(q);
    });

    if (filtered.length === 0) {
      const msg = this.roster.length === 0
        ? '<h4>No verified subscribers yet</h4><p>Have townspeople, park rangers, or council members sign up on the first tab.</p>'
        : '<h4>No subscribers match</h4><p>Try clearing your search or role filter.</p>';
      tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><i data-lucide="users"></i>${msg}</div></td></tr>`;
      this.initLucide();
      return;
    }

    tbody.innerHTML = filtered.map(sub => {
      const roleCls = sub.role === 'Park Ranger' ? 'soft-safe' : sub.role === 'City Councilmember' ? 'soft-blue' : 'soft-neutral';
      const isNew = this.verifiedOfficial && this.verifiedOfficial.id === sub.id;
      return `
        <tr class="${isNew ? 'row-highlight' : ''}">
          <td>
            <div class="cell-primary">${this.escapeHtml(sub.name)}</div>
            <div style="margin-top:4px;display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
              <span class="badge-chip ${roleCls}">${this.escapeHtml(sub.role)}</span>
              ${sub.badge ? `<code>${this.escapeHtml(sub.badge)}</code>` : ''}
            </div>
          </td>
          <td>
            <div class="cell-primary">${this.escapeHtml(sub.email)}</div>
            <div class="cell-sub">${this.escapeHtml(sub.phone)}</div>
          </td>
          <td>
            <div class="cell-primary">${this.escapeHtml(sub.town)}</div>
            <div class="cell-sub">${this.escapeHtml(sub.verifiedAt || '')}</div>
          </td>
          <td>
            <div class="channel-tags">
              ${sub.channels?.email ? '<span class="badge-chip soft-blue">Email</span>' : ''}
              ${sub.channels?.sms ? '<span class="badge-chip soft-safe">SMS</span>' : ''}
            </div>
          </td>
          <td>
            <span class="badge-chip soft-safe">${this.escapeHtml(String(sub.aiConfidence || 95))}% Verified</span>
          </td>
          <td>
            <div class="row-actions">
              <button type="button" class="icon-btn-sm" data-open-vault="${this.escapeHtml(sub.id)}" title="Open Vault"><i data-lucide="key-round"></i></button>
              ${(() => {
                const isProtected = PROTECTED_ROLES.includes(sub.role);
                const blocked = isProtected && !this.canRemoveOfficial();
                return `<button type="button" class="icon-btn-sm ${blocked ? 'locked' : ''}" data-del-sub="${this.escapeHtml(sub.id)}" title="${blocked ? 'Owner or High Admin required' : 'Remove'}"><i data-lucide="${blocked ? 'lock' : 'trash-2'}"></i></button>`;
              })()}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-open-vault]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sub = this.roster.find(r => r.id === btn.getAttribute('data-open-vault'));
        if (!sub) return;
        this.verifiedOfficial = sub;
        this.saveJSON('plant_patrol_verified_v3', sub);
        this.renderVault();
        this.switchAlertsSubTab('vault');
      });
    });

    tbody.querySelectorAll('[data-del-sub]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-del-sub');
        const sub = this.roster.find(r => r.id === id);
        if (!sub) return;
        if (PROTECTED_ROLES.includes(sub.role) && !this.canRemoveOfficial()) {
          this.showToast(
            'Access Denied',
            `Only the Owner or a High Admin can remove ${sub.role}s.`,
            'danger',
            this.currentUser ? null : 'Sign In',
            this.currentUser ? null : () => this.openLoginModal()
          );
          return;
        }
        if (!confirm(`Remove ${sub.name} (${sub.role}) from the alert directory?`)) return;
        this.roster = this.roster.filter(r => r.id !== id);
        this.saveJSON('plant_patrol_roster_v4', this.roster);
        this.renderRoster();
        this.updateBadges();
        this.showToast('Subscriber removed', sub.name, 'info');
      });
    });

    this.initLucide();
  }

  renderOutbox() {
    const list = document.getElementById('outboxList');
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('outboxTotalAlerts', this.outbox.length);
    set('outboxEmailsSent', this.outbox.reduce((acc, a) => acc + (a.emailCount || 0), 0));
    set('outboxSmsSent', this.outbox.reduce((acc, a) => acc + (a.smsCount || 0), 0));
    set('outboxWebhookStatus', this.settings.webhookUrl ? 'Webhook Live' : 'Local Outbox');

    if (!list) return;
    if (this.outbox.length === 0) {
      list.innerHTML = `<div class="empty-state"><i data-lucide="inbox"></i><h4>No danger alerts dispatched yet</h4><p>Scan an invasive/toxic plant, tag a dangerous sighting on the map, or tap <strong>Send Test Alert</strong> above.</p></div>`;
      this.initLucide();
      return;
    }

    list.innerHTML = this.outbox.map(a => {
      const bccList = a.recipients.filter(r => r.channels?.email).map(r => r.email).join(',');
      const smsList = a.recipients.filter(r => r.channels?.sms).map(r => r.phone.replace(/[^\d+]/g, '')).join(',');
      const mailtoHref = `mailto:?bcc=${encodeURIComponent(bccList)}&subject=${encodeURIComponent(a.emailSubject)}&body=${encodeURIComponent(a.emailBody)}`;
      const smsHref = `sms:${smsList}?body=${encodeURIComponent(a.smsBody)}`;
      const badgeCls = a.dangerLevel === 'toxic' ? 'soft-warn' : 'soft-danger';

      return `
        <div class="dispatch-card">
          <div class="dispatch-top">
            <div>
              <div class="dispatch-title">
                <span>${this.escapeHtml(a.species)}</span>
                <span class="badge-chip ${badgeCls}">${this.escapeHtml(a.dangerTitle)}</span>
                <span class="badge-chip soft-neutral">${this.escapeHtml(String(a.threatScore))}%</span>
              </div>
              <div class="dispatch-meta">${this.escapeHtml(a.timestamp)} • ${this.escapeHtml(a.source)} • ${this.escapeHtml(a.locationText)}</div>
            </div>
            <span class="badge-chip ${a.webhookStatus.startsWith('delivered') ? 'soft-safe' : 'soft-blue'}">${this.escapeHtml(a.webhookStatus === 'local' ? 'Outbox Queued' : `Webhook: ${a.webhookStatus}`)}</span>
          </div>

          <div class="dispatch-stats">
            <span class="badge-chip soft-blue">${a.emailCount} Email</span>
            <span class="badge-chip soft-safe">${a.smsCount} SMS / Phone</span>
            <span class="badge-chip soft-neutral">ID: ${this.escapeHtml(a.id)}</span>
          </div>

          <div class="dispatch-recipients">
            ${a.recipients.slice(0, 8).map(r => `<span class="recip-chip">${this.escapeHtml(r.name)} (${this.escapeHtml(r.role)})</span>`).join('')}
            ${a.recipients.length > 8 ? `<span class="recip-chip">+${a.recipients.length - 8} more</span>` : ''}
          </div>

          <div class="dispatch-preview">${this.escapeHtml(a.emailBody)}</div>

          <div class="dispatch-actions">
            <a href="${mailtoHref}" class="btn btn-primary btn-sm"><i data-lucide="mail"></i> Open in Mail</a>
            <a href="${smsHref}" class="btn btn-secondary btn-sm"><i data-lucide="message-square"></i> Open in Messages</a>
            <button type="button" class="btn btn-secondary btn-sm" data-copy-alert="${this.escapeHtml(a.id)}"><i data-lucide="copy"></i> Copy Alert</button>
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-copy-alert]').forEach(btn => {
      btn.addEventListener('click', () => {
        const rec = this.outbox.find(x => x.id === btn.getAttribute('data-copy-alert'));
        if (!rec) return;
        this.copyText(rec.emailBody, 'Alert packet copied');
      });
    });

    this.initLucide();
  }

  renderVault() {
    const locked = document.getElementById('vaultLockedView');
    const unlocked = document.getElementById('vaultUnlockedView');
    const subtitle = document.getElementById('vaultSubtitle');
    const ribbon = document.getElementById('vaultVerifiedRibbon');
    const grid = document.getElementById('vaultCodesGrid');
    const slip = document.getElementById('credentialSlip');

    if (!this.verifiedOfficial) {
      locked?.classList.remove('hidden');
      unlocked?.classList.add('hidden');
      if (subtitle) subtitle.textContent = 'Verify your identity on the Sign Up tab to unlock authorized clearance codes.';
      return;
    }

    locked?.classList.add('hidden');
    unlocked?.classList.remove('hidden');

    const user = this.verifiedOfficial;
    const role = user.role || 'Townsperson';
    if (subtitle) subtitle.textContent = `Clearance keys issued for ${user.name} (${role}).`;
    if (ribbon) ribbon.innerHTML = `<i data-lucide="check-circle-2"></i><span>Verified ${this.escapeHtml(role)} — ${this.escapeHtml(user.email)} • ${this.escapeHtml(user.phone)}</span>`;

    const codeDefs = [
      { code: AUTHORIZED_PASSCODES.master, title: 'Patrol Clearance', tag: 'soft-danger', desc: 'Clears resolved invasive sightings on the live map and feed.', minRole: 'all' },
      { code: AUTHORIZED_PASSCODES.biohazard, title: 'Ranger Biohazard', tag: 'soft-warn', desc: 'Emergency quarantine & toxic species containment clearance.', minRole: 'ranger' },
      { code: AUTHORIZED_PASSCODES.council, title: 'Council Audit', tag: 'soft-blue', desc: 'Municipal oversight and quarterly environmental reporting key.', minRole: 'council' }
    ].filter(c => {
      if (c.minRole === 'all') return true;
      if (c.minRole === 'ranger') return role === 'Park Ranger' || role === 'City Councilmember';
      return role === 'City Councilmember';
    });

    if (grid) {
      grid.innerHTML = codeDefs.map(c => `
        <div class="pass-card">
          <span class="badge-chip ${c.tag}" style="align-self:flex-start;">${this.escapeHtml(c.title)}</span>
          <div class="pass-code">${this.escapeHtml(c.code)}</div>
          <p>${this.escapeHtml(c.desc)}</p>
          <button type="button" class="btn btn-secondary btn-sm" data-copy-code="${this.escapeHtml(c.code)}"><i data-lucide="copy"></i> Copy</button>
        </div>
      `).join('');
      grid.querySelectorAll('[data-copy-code]').forEach(btn => {
        btn.addEventListener('click', () => this.copyText(btn.getAttribute('data-copy-code'), 'Passcode copied'));
      });
    }

    if (slip) {
      slip.innerHTML = `
        <div class="slip-top"><span>PLANT PATROL CLEARANCE SLIP</span><span>${this.escapeHtml(user.id)}</span></div>
        <div class="slip-row"><span>Recipient</span><span>${this.escapeHtml(user.name)}</span></div>
        <div class="slip-row"><span>Role</span><span>${this.escapeHtml(role)}</span></div>
        <div class="slip-row"><span>Email</span><span>${this.escapeHtml(user.email)}</span></div>
        <div class="slip-row"><span>Phone</span><span>${this.escapeHtml(user.phone)}</span></div>
        <div class="slip-row"><span>Town / Agency</span><span>${this.escapeHtml(user.town)}${user.badge ? ` (${this.escapeHtml(user.badge)})` : ''}</span></div>
      `;
    }
    this.initLucide();
  }

  copyClearanceMemo() {
    if (!this.verifiedOfficial) return;
    const u = this.verifiedOfficial;
    const codes = this.getPasscodesForRole(u.role);
    const lines = codes.map(c => {
      if (c === AUTHORIZED_PASSCODES.master) return `• Patrol Clearance: ${c}`;
      if (c === AUTHORIZED_PASSCODES.biohazard) return `• Ranger Biohazard: ${c}`;
      return `• Council Audit:    ${c}`;
    }).join('\n');
    const memo = `PLANT PATROL CLEARANCE MEMO\nRecipient: ${u.name} (${u.role})\nEmail: ${u.email} | Phone: ${u.phone}\nJurisdiction: ${u.town}\n\nAuthorized Codes:\n${lines}`;
    this.copyText(memo, 'Clearance memo copied');
  }

  exportRosterCSV() {
    const headers = ['ID', 'Name', 'Role', 'Email', 'Phone', 'Town_Agency', 'Badge', 'Email_Alerts', 'SMS_Alerts', 'Scope', 'AI_Confidence', 'Verified_Date'];
    const rows = this.roster.map(r => [
      r.id, r.name, r.role, r.email, r.phone, r.town, r.badge || '', r.channels?.email ? 'Yes' : 'No', r.channels?.sms ? 'Yes' : 'No', r.scope, r.aiConfidence || '', r.verifiedAt || ''
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plant-patrol-roster-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    this.showToast('Roster exported', `${this.roster.length} rows saved as CSV.`, 'success');
  }

  copyText(text, successTitle = 'Copied') {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => this.showToast(successTitle, '', 'success', null, null, 2000))
        .catch(() => prompt('Copy text:', text));
    } else {
      prompt('Copy text:', text);
    }
  }

  /* ---------- Reviews & Store Redirects ---------- */
  initReviews() {
    const picker = document.getElementById('reviewStarPicker');
    const label = document.getElementById('reviewStarLabel');
    const paintStars = (val) => {
      picker?.querySelectorAll('.star-btn').forEach(btn => {
        btn.classList.toggle('active', Number(btn.getAttribute('data-star')) <= val);
      });
      if (label) label.textContent = STAR_LABELS[val] || '';
    };

    picker?.querySelectorAll('.star-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.selectedReviewStars = Number(btn.getAttribute('data-star')) || 5;
        paintStars(this.selectedReviewStars);
      });
      btn.addEventListener('mouseenter', () => paintStars(Number(btn.getAttribute('data-star')) || 5));
    });
    picker?.addEventListener('mouseleave', () => paintStars(this.selectedReviewStars));

    // Pre-select platform on mobile devices
    const platSel = document.getElementById('reviewPlatformSelect');
    if (platSel) {
      if (/iphone|ipad|ipod/i.test(navigator.userAgent)) platSel.value = 'iOS';
      else if (/android/i.test(navigator.userAgent)) platSel.value = 'Android';
    }

    document.querySelectorAll('#reviewFilterGroup .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#reviewFilterGroup .seg-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.reviewFilter = btn.getAttribute('data-rfilter');
        this.renderReviews();
      });
    });

    document.getElementById('reviewSortSelect')?.addEventListener('change', () => this.renderReviews());

    document.getElementById('reviewForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('reviewNameInput')?.value || '').trim() || this.currentUser?.nickname || 'Spotter';
      const platform = document.getElementById('reviewPlatformSelect')?.value || 'Web';
      const title = (document.getElementById('reviewTitleInput')?.value || '').trim();
      const body = (document.getElementById('reviewBodyInput')?.value || '').trim();
      if (!title || !body) {
        this.showToast('Missing details', 'Please enter a headline and review text.', 'warn');
        return;
      }
      const review = {
        id: `rev-${Date.now()}`,
        name,
        platform,
        rating: this.selectedReviewStars,
        title,
        body,
        helpful: 0,
        createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        ts: Date.now(),
        isOwn: true
      };
      this.reviews.unshift(review);
      this.saveJSON('plant_patrol_reviews_v2', this.reviews);
      document.getElementById('reviewTitleInput').value = '';
      document.getElementById('reviewBodyInput').value = '';
      this.selectedReviewStars = 5;
      paintStars(5);
      this.renderReviews();
      this.showToast('Review posted!', `Thanks for rating Plant Patrol ${review.rating}★.`, 'success');
    });

    const openStore = (store) => {
      const url = store === 'ios' ? this.settings.appStoreUrl : this.settings.playStoreUrl;
      const storeName = store === 'ios' ? 'Apple App Store' : 'Google Play Store';
      if (url && /^https?:\/\//i.test(url)) {
        window.open(url, '_blank', 'noopener');
      } else {
        this.showToast(
          `${storeName} link not set yet`,
          `Add your published ${storeName} URL in Settings → Store Review Links, or post a review right here!`,
          'info',
          'Open Settings',
          () => this.openSettingsModal(),
          5000
        );
      }
    };
    document.getElementById('rateAppStoreBtn')?.addEventListener('click', () => openStore('ios'));
    document.getElementById('ratePlayStoreBtn')?.addEventListener('click', () => openStore('android'));
  }

  renderReviews() {
    const grid = document.getElementById('reviewsGrid');
    const avgEl = document.getElementById('avgRatingNum');
    const starsEl = document.getElementById('avgRatingStars');
    const totalEl = document.getElementById('totalRatingsLbl');
    const barsEl = document.getElementById('ratingBars');

    const total = this.reviews.length;
    const avg = total ? (this.reviews.reduce((s, r) => s + r.rating, 0) / total) : 0;
    if (avgEl) avgEl.textContent = total ? avg.toFixed(1) : '—';
    if (starsEl) {
      const full = Math.round(avg);
      starsEl.textContent = total ? ('★'.repeat(full) + '☆'.repeat(Math.max(0, 5 - full))) : '☆☆☆☆☆';
    }
    if (totalEl) totalEl.textContent = total ? `${total} Review${total === 1 ? '' : 's'}` : 'No reviews yet';

    if (barsEl) {
      barsEl.innerHTML = [5, 4, 3, 2, 1].map(star => {
        const count = this.reviews.filter(r => r.rating === star).length;
        const pct = total ? Math.round((count / total) * 100) : 0;
        return `
          <div class="rbar-row">
            <span>${star}★</span>
            <div class="rbar-track"><div class="rbar-fill" style="width:${pct}%;"></div></div>
            <span class="rbar-count">${count}</span>
          </div>
        `;
      }).join('');
    }

    if (!grid) return;
    const sortMode = document.getElementById('reviewSortSelect')?.value || 'newest';
    let list = this.reviews.filter(r => {
      if (this.reviewFilter === '5') return r.rating === 5;
      if (this.reviewFilter === '4') return r.rating === 4;
      if (this.reviewFilter === 'low') return r.rating <= 3;
      return true;
    });
    if (sortMode === 'highest') list = [...list].sort((a, b) => b.rating - a.rating || b.ts - a.ts);
    else if (sortMode === 'helpful') list = [...list].sort((a, b) => b.helpful - a.helpful || b.ts - a.ts);
    else list = [...list].sort((a, b) => b.ts - a.ts);

    if (list.length === 0) {
      const emptyMsg = total === 0
        ? '<h4>No reviews yet</h4><p>Be the first real user to rate and review Plant Patrol above.</p>'
        : '<h4>No reviews match this filter</h4><p>Try another star filter or submit a new review above.</p>';
      grid.innerHTML = `<div class="surface-card empty-state" style="grid-column:1/-1;"><i data-lucide="star"></i>${emptyMsg}</div>`;
      this.initLucide();
      return;
    }

    grid.innerHTML = list.map(r => `
      <article class="review-card">
        <div class="review-card-top">
          <div class="review-stars" aria-label="${r.rating} out of 5 stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
          <span class="badge-chip soft-neutral">${this.escapeHtml(r.platform || 'Web')}</span>
        </div>
        <h3 class="review-title">${this.escapeHtml(r.title)}</h3>
        <p class="review-body">${this.escapeHtml(r.body)}</p>
        <div class="review-foot">
          <span><strong>${this.escapeHtml(r.name)}</strong> • ${this.escapeHtml(r.createdAt)}</span>
          <div class="row-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-helpful-rev="${this.escapeHtml(r.id)}" style="height:26px;padding:0 9px;font-size:0.72rem;">
              <i data-lucide="thumbs-up" style="width:12px;height:12px;"></i><span>${r.helpful || 0}</span>
            </button>
            ${r.isOwn ? `<button type="button" class="icon-btn-sm" data-del-rev="${this.escapeHtml(r.id)}" style="width:26px;height:26px;" title="Delete review"><i data-lucide="trash-2" style="width:12px;height:12px;"></i></button>` : ''}
          </div>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-helpful-rev]').forEach(btn => {
      btn.addEventListener('click', () => {
        const rev = this.reviews.find(x => x.id === btn.getAttribute('data-helpful-rev'));
        if (!rev) return;
        rev.helpful = (rev.helpful || 0) + 1;
        this.saveJSON('plant_patrol_reviews_v2', this.reviews);
        this.renderReviews();
      });
    });
    grid.querySelectorAll('[data-del-rev]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-del-rev');
        this.reviews = this.reviews.filter(x => x.id !== id);
        this.saveJSON('plant_patrol_reviews_v2', this.reviews);
        this.renderReviews();
        this.showToast('Review deleted', '', 'info', null, null, 2000);
      });
    });
    this.initLucide();
  }

  /* ---------- PWA & Mobile Install ---------- */
  initPWA() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(err => console.warn('SW register skipped:', err));
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      const btn = document.getElementById('installPwaBtn');
      if (btn) btn.querySelector('span').textContent = 'Install App Now';
    });

    document.getElementById('installPwaBtn')?.addEventListener('click', async () => {
      if (this.deferredInstallPrompt) {
        this.deferredInstallPrompt.prompt();
        const choice = await this.deferredInstallPrompt.userChoice;
        if (choice.outcome === 'accepted') this.showToast('Installing Plant Patrol', 'Check your home screen shortly.', 'success');
        this.deferredInstallPrompt = null;
      } else {
        this.showToast('Add to Home Screen', 'On iPhone Safari tap Share → Add to Home Screen. On Android Chrome tap ⋮ → Install app.', 'info', null, null, 5500);
      }
    });

    document.getElementById('downloadIpaBtn')?.addEventListener('click', async () => {
      try {
        const res = await fetch('PlantPatrol.ipa', { method: 'HEAD' });
        if (res.ok) {
          const a = document.createElement('a');
          a.href = 'PlantPatrol.ipa';
          a.download = 'PlantPatrol.ipa';
          document.body.appendChild(a);
          a.click();
          a.remove();
          return;
        }
      } catch {}
      document.getElementById('iosIpaModal')?.classList.add('active');
      this.initLucide();
    });

    document.getElementById('ipaTryPwaBtn')?.addEventListener('click', () => {
      this.closeModal('iosIpaModal');
      this.showToast('iPhone Home Screen Install', 'Open this site in Safari → tap Share → Add to Home Screen.', 'info', null, null, 5200);
    });

    document.getElementById('shareAppBtn')?.addEventListener('click', async () => {
      const shareData = { title: 'Plant Patrol', text: 'Spot invasive plants & get danger alerts.', url: `${window.location.origin}${window.location.pathname}` };
      if (navigator.share) {
        try { await navigator.share(shareData); return; } catch {}
      }
      this.copyText(shareData.url, 'App link copied');
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.plantApp = new PlantPatrolApp();
});

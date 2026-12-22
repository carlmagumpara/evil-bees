export const GAME_STATES = {
  TITLE: 'TITLE',
  TUTORIAL: 'TUTORIAL',
  LOADOUT: 'LOADOUT',
  PERMISSIONS: 'PERMISSIONS',
  COUNTDOWN: 'COUNTDOWN',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER',
  VICTORY: 'VICTORY'
};

export const GAME_MODES = {
  SURVIVAL: {
    id: 'SURVIVAL',
    name: 'Survival Protocol',
    tagline: 'Endless escalating waves of cyber-hornets',
    description: 'Survive relentless waves of mutant bees. Boss Queen attacks every 3rd wave. Victory unlocked after clearing Wave 6 or keep pushing for a high score!',
    badge: 'RECOMMENDED',
    color: 'from-amber-500 to-yellow-500',
    borderColor: 'border-amber-400/50',
    hasDamage: true,
    hasTimer: false,
    maxWaves: 6
  },
  TIME_ATTACK: {
    id: 'TIME_ATTACK',
    name: 'Time Blitz (90s)',
    tagline: 'High-octane extermination against the clock',
    description: 'Eliminate as many Evil Bees as possible in 90 seconds. Chain combos and multi-kills to maximize your tactical score before time expires.',
    badge: 'FAST PACE',
    color: 'from-cyan-500 to-blue-500',
    borderColor: 'border-cyan-400/50',
    hasDamage: true,
    hasTimer: true,
    durationSeconds: 90
  },
  BOSS_BATTLE: {
    id: 'BOSS_BATTLE',
    name: 'Queen Hive Assault',
    tagline: 'Direct showdown with Giant Guards & The Dread Queen',
    description: 'Jump straight into high-threat encounters against armored Giant Bees and the colossal Cyber Queen Bee with multi-phase swarm attacks.',
    badge: 'EXTREME',
    color: 'from-red-500 to-rose-600',
    borderColor: 'border-red-500/50',
    hasDamage: true,
    hasTimer: false,
    maxWaves: 3
  },
  PRACTICE: {
    id: 'PRACTICE',
    name: 'Holo-Sim Practice',
    tagline: 'Zero-damage target range & weapon testing',
    description: 'Test all 5 sci-fi weapons, calibrate gyroscope or touch aiming, and practice hitting agile bees with infinite health and rapid power-up drops.',
    badge: 'INVINCIBLE',
    color: 'from-emerald-500 to-teal-500',
    borderColor: 'border-emerald-400/50',
    hasDamage: false,
    hasTimer: false,
    maxWaves: 99
  }
};

export const BEE_TYPES = {
  WORKER: {
    id: 'WORKER',
    name: 'Worker Drone',
    maxHp: 35,
    speed: 3.1,
    scale: 0.58,
    damage: 8,
    score: 100,
    hitRadius: 0.72,
    bodyColor: '#facc15',
    stripeColor: '#18181b',
    eyeColor: '#ef4444',
    glowColor: '#f59e0b',
    buzzFreq: 210,
    description: 'Fast, erratic scout that attacks in coordinated swarms.'
  },
  GIANT: {
    id: 'GIANT',
    name: 'Goliath Hornet',
    maxHp: 150,
    speed: 1.55,
    scale: 1.15,
    damage: 18,
    score: 300,
    hitRadius: 1.25,
    bodyColor: '#f97316',
    stripeColor: '#09090b',
    eyeColor: '#ff0040',
    glowColor: '#ea580c',
    buzzFreq: 115,
    description: 'Heavily armored tank bee requiring sustained fire to bring down.'
  },
  EXPLOSIVE: {
    id: 'EXPLOSIVE',
    name: 'Volatile Stinger',
    maxHp: 45,
    speed: 3.6,
    scale: 0.75,
    damage: 26,
    score: 220,
    hitRadius: 0.88,
    explosionRadius: 3.6,
    explosionDamageToBees: 95,
    bodyColor: '#ef4444',
    stripeColor: '#1f2937',
    eyeColor: '#fde047',
    glowColor: '#dc2626',
    buzzFreq: 280,
    description: 'Unstable plasma-core bee. Detonates on defeat, damaging nearby bees!'
  },
  BOSS: {
    id: 'BOSS',
    name: 'Empress Vespira (Queen)',
    maxHp: 1100,
    speed: 1.2,
    scale: 2.15,
    damage: 24,
    score: 2500,
    hitRadius: 2.1,
    bodyColor: '#a855f7',
    stripeColor: '#09090b',
    eyeColor: '#ff0055',
    glowColor: '#c084fc',
    buzzFreq: 78,
    description: 'Colossal Hive Sovereign with royal crown, energy shields, and swarm summons.'
  }
};

export const WEAPONS = {
  BUG_BLASTER: {
    id: 'BUG_BLASTER',
    name: 'Bug Blaster MK-I',
    shortName: 'Blaster',
    damage: 28,
    fireRateMs: 190,
    maxAmmo: Infinity,
    reloadTimeMs: 0,
    spread: 0.65,
    color: '#facc15',
    beamColor: '#fde047',
    icon: 'Crosshair',
    special: 'Infinite Ammo • Balanced Rapid Pulse',
    description: 'Reliable standard-issue plasma pulse rifle with unlimited energy cells.'
  },
  LASER_GUN: {
    id: 'LASER_GUN',
    name: 'Hyperion Rail Laser',
    shortName: 'Rail Laser',
    damage: 90,
    fireRateMs: 520,
    maxAmmo: 12,
    reloadTimeMs: 1400,
    heatPerShot: 30,
    cooldownRate: 28,
    spread: 0.35,
    color: '#ef4444',
    beamColor: '#f87171',
    icon: 'Zap',
    special: 'Pinpoint Precision • High Crit Damage',
    description: 'High-intensity thermal beam that pierces armor with instant velocity.'
  },
  FREEZE_CANNON: {
    id: 'FREEZE_CANNON',
    name: 'Cryo-Stasis Cannon',
    shortName: 'Cryo Gun',
    damage: 34,
    fireRateMs: 360,
    maxAmmo: 18,
    reloadTimeMs: 1500,
    SplashRadius: 2.8,
    slowDurationMs: 4500,
    slowFactor: 0.35,
    spread: 1.15,
    color: '#06b6d4',
    beamColor: '#67e8f9',
    icon: 'Snowflake',
    special: 'Chills & Slows Nearby Bees by 65%',
    description: 'Sub-zero mist projector that freezes wing motors in an area of effect.'
  },
  ELECTRIC_BLASTER: {
    id: 'ELECTRIC_BLASTER',
    name: 'Tesla Arc Caster',
    shortName: 'Arc Caster',
    damage: 42,
    chainDamage: 26,
    maxChains: 3,
    chainRadius: 4.5,
    fireRateMs: 320,
    maxAmmo: 20,
    reloadTimeMs: 1550,
    spread: 0.9,
    color: '#a855f7',
    beamColor: '#d8b4fe',
    icon: 'Sparkles',
    special: 'Chains Lightning Across up to 4 Bees',
    description: 'Discharges high-voltage arcs that leap between clustered swarm drones.'
  },
  MEGA_BOMB: {
    id: 'MEGA_BOMB',
    name: 'Nova Hive Nuke',
    shortName: 'Mega Bomb',
    damage: 260,
    bossDamage: 320,
    fireRateMs: 1100,
    maxAmmo: 3,
    reloadTimeMs: 2400,
    blastRadius: 12.0,
    spread: 2.5,
    color: '#f97316',
    beamColor: '#fb923c',
    icon: 'Bomb',
    special: 'Screen-Wide Shockwave • Clears Swarms',
    description: 'Detonates an electromagnetic shockwave that incinerates entire bee clusters.'
  }
};

export const POWERUP_TYPES = {
  RAPID_FIRE: {
    id: 'RAPID_FIRE',
    name: 'Overclock Rapid Fire',
    shortLabel: 'RAPID FIRE!',
    durationMs: 7500,
    color: '#facc15',
    description: 'Doubles weapon fire rate and prevents laser overheat'
  },
  SHIELD: {
    id: 'SHIELD',
    name: 'Aegis Nano-Shield',
    shortLabel: '+50 SHIELD!',
    amount: 50,
    color: '#06b6d4',
    description: 'Restores 50 points of kinetic barrier protection'
  },
  BONUS_SCORE: {
    id: 'BONUS_SCORE',
    name: 'Royal Jelly Data Core',
    shortLabel: '+500 PTS!',
    scoreBonus: 500,
    color: '#a855f7',
    description: 'Instant 500 tactical score boost + combo surge'
  },
  EXTRA_AMMO: {
    id: 'EXTRA_AMMO',
    name: 'Max Ammo & Mega Cell',
    shortLabel: 'MAX AMMO!',
    color: '#22c55e',
    description: 'Refills all weapon magazines and adds +1 Mega Bomb charge'
  },
  HEALTH_PACK: {
    id: 'HEALTH_PACK',
    name: 'Med-Gel Injector',
    shortLabel: '+35 HEALTH!',
    amount: 35,
    color: '#ef4444',
    description: 'Repairs suit integrity by 35 HP'
  }
};

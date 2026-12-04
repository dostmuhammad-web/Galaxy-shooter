export const TOTAL_LEVELS = 700
export const CHAPTER_SIZE = 7
export const BOSS_INTERVAL = CHAPTER_SIZE

export function chapterInfo(level) {
  const safe = Math.max(1, Math.min(TOTAL_LEVELS, Number(level) || 1))
  const stage = ((safe - 1) % CHAPTER_SIZE) + 1
  const chapter = Math.floor((safe - 1) / CHAPTER_SIZE) + 1
  const totalChapters = Math.ceil(TOTAL_LEVELS / CHAPTER_SIZE)
  return { stage, chapter, totalChapters, isBossStage: stage === CHAPTER_SIZE }
}

export const PLANES = [
  {
    id: 'interceptor',
    name: 'INTERCEPTOR',
    cost: 0,
    speed: 480,
    fireRate: 0.2,
    damage: 1,
    maxHp: 3,
    bulletSpeed: 720,
    color: '#7cff6b',
    desc: 'Balanced starter fighter.'
  },
  {
    id: 'falcon',
    name: 'FALCON',
    cost: 450,
    speed: 530,
    fireRate: 0.13,
    damage: 1,
    maxHp: 4,
    bulletSpeed: 800,
    color: '#6ef3ff',
    desc: 'Rapid-fire speedster.'
  },
  {
    id: 'titan',
    name: 'TITAN',
    cost: 1400,
    speed: 430,
    fireRate: 0.22,
    damage: 2,
    maxHp: 8,
    bulletSpeed: 700,
    color: '#ffb86b',
    desc: 'Heavy armor, double damage.'
  },
  {
    id: 'phantom',
    name: 'PHANTOM',
    cost: 3200,
    speed: 610,
    fireRate: 0.12,
    damage: 2,
    maxHp: 6,
    bulletSpeed: 860,
    color: '#c08bff',
    desc: 'Blinding speed and firepower.'
  },
  {
    id: 'nova',
    name: 'NOVA',
    cost: 6500,
    speed: 560,
    fireRate: 0.1,
    damage: 3,
    maxHp: 9,
    bulletSpeed: 920,
    color: '#ff4d9a',
    desc: 'Elite war machine.'
  },
  {
    id: 'omni',
    name: 'OMNI-X',
    cost: 14000,
    speed: 650,
    fireRate: 0.08,
    damage: 4,
    maxHp: 13,
    bulletSpeed: 1000,
    color: '#ffe66d',
    desc: 'The ultimate defender.'
  }
]

export const UPGRADES = [
  { id: 'damage', name: 'DAMAGE', stat: '+1 damage', max: 8, baseCost: 150, costStep: 130 },
  { id: 'fireRate', name: 'FIRE RATE', stat: 'Faster shooting', max: 8, baseCost: 180, costStep: 150 },
  { id: 'hull', name: 'HULL', stat: '+1 max health', max: 10, baseCost: 200, costStep: 160 },
  { id: 'magnet', name: 'MAGNET', stat: 'Pull powerups closer', max: 6, baseCost: 120, costStep: 110 },
  { id: 'shieldStart', name: 'SHIELD CORE', stat: 'Start with shield', max: 5, baseCost: 260, costStep: 220 }
]

export const ENEMY_TYPES = {
  drone: { hp: 1, w: 34, h: 26, score: 90, coins: 2, minLevel: 1, speed: 70, weight: 10 },
  scout: { hp: 1, w: 28, h: 22, score: 120, coins: 2, minLevel: 3, speed: 130, weight: 8 },
  shooter: { hp: 3, w: 36, h: 30, score: 180, coins: 4, minLevel: 4, speed: 60, weight: 6 },
  tank: { hp: 9, w: 54, h: 46, score: 340, coins: 9, minLevel: 8, speed: 42, weight: 4 },
  kamikaze: { hp: 2, w: 30, h: 30, score: 220, coins: 5, minLevel: 10, speed: 150, weight: 5 },
  sniper: { hp: 4, w: 34, h: 34, score: 260, coins: 6, minLevel: 15, speed: 55, weight: 4 }
}

export function planeById(id) {
  return PLANES.find((p) => p.id === id) || PLANES[0]
}

export function upgradeById(id) {
  return UPGRADES.find((u) => u.id === id) || null
}

export function upgradeCost(upgrade, currentLevel) {
  if (!upgrade) return Infinity
  return upgrade.baseCost + upgrade.costStep * currentLevel
}

export function levelConfig(level) {
  const bossLevel = level % BOSS_INTERVAL === 0
  const enemyCount = bossLevel ? 0 : Math.min(48, 6 + Math.floor(level * 1.35))
  const hpBonus = Math.floor(level / 7)
  const speedMul = 1 + Math.min(1.6, level * 0.012)
  const fireMul = 1 + Math.min(2.4, level * 0.02)
  const coinMul = 1 + Math.floor(level / 15) * 0.18
  const spawnInterval = Math.max(0.42, 1.5 - level * 0.01)

  const unlocked = Object.keys(ENEMY_TYPES).filter(
    (kind) => level >= ENEMY_TYPES[kind].minLevel
  )

  const bossHp = Math.round((35 + level * 5) * (1 + hpBonus * 0.05))
  const bossSpeed = 80 + Math.min(140, level * 2.2)

  return {
    bossLevel,
    enemyCount,
    hpBonus,
    speedMul,
    fireMul,
    coinMul,
    spawnInterval,
    unlocked,
    bossHp,
    bossSpeed
  }
}

export function pickEnemyType(level) {
  const pool = Object.keys(ENEMY_TYPES).filter(
    (kind) => level >= ENEMY_TYPES[kind].minLevel
  )
  if (pool.length === 0) return 'drone'
  let total = 0
  for (const kind of pool) total += ENEMY_TYPES[kind].weight
  let roll = Math.random() * total
  for (const kind of pool) {
    roll -= ENEMY_TYPES[kind].weight
    if (roll <= 0) return kind
  }
  return pool[pool.length - 1]
}

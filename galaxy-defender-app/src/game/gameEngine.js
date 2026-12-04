import { levelConfig, pickEnemyType, ENEMY_TYPES, planeById, TOTAL_LEVELS } from './config.js'

const W = 900
const H = 600

function rand(min, max) {
  return Math.random() * (max - min) + min
}

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v))
}

function rectHit(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by
}

export function computeLoadout(planeId, upgrades) {
  const plane = planeById(planeId)
  const u = upgrades || {}
  return {
    planeId: plane.id,
    name: plane.name,
    color: plane.color,
    speed: plane.speed,
    fireRate: Math.max(0.05, plane.fireRate - (u.fireRate || 0) * 0.012),
    damage: plane.damage + (u.damage || 0),
    maxHp: plane.maxHp + (u.hull || 0),
    bulletSpeed: plane.bulletSpeed,
    magnet: 70 + (u.magnet || 0) * 40,
    shield: (u.shieldStart || 0) > 0 ? 1 : 0
  }
}

function makeStars() {
  return Array.from({ length: 160 }, () => ({
    x: rand(0, W),
    y: rand(0, H),
    r: rand(0.4, 2.4),
    a: rand(0.25, 1),
    s: rand(30, 140),
    layer: Math.random() < 0.5 ? 1 : 2
  }))
}

export function initGameState(level, loadout) {
  const safeLevel = clamp(Number(level) || 1, 1, TOTAL_LEVELS)
  const cfg = levelConfig(safeLevel)
  const l = loadout || computeLoadout('interceptor', {})

  return {
    w: W,
    h: H,
    level: safeLevel,
    cfg,
    player: {
      x: W / 2,
      y: H - 70,
      w: 46,
      h: 36,
      speed: l.speed,
      fireRate: l.fireRate,
      fireCd: 0,
      damage: l.damage,
      bulletSpeed: l.bulletSpeed,
      maxHp: l.maxHp,
      hp: l.maxHp,
      magnet: l.magnet,
      shield: l.shield,
      invuln: 1,
      spread: false,
      spreadTimer: 0,
      color: l.color
    },
    bullets: [],
    enemyBullets: [],
    enemies: [],
    powerups: [],
    particles: [],
    stars: makeStars(),
    score: 0,
    coins: 0,
    combo: 0,
    comboTimer: 0,
    shake: 0,
    bombFlash: 0,
    levelTime: 0,
    toSpawn: cfg.enemyCount,
    spawnTimer: 0.6,
    bossSpawned: false,
    levelClear: false,
    levelBonus: 0,
    gameOver: false,
    abilities: { bombCd: 0, slowCd: 0, slowTimer: 0 }
  }
}

function spawnParticles(state, x, y, color, count = 18) {
  for (let i = 0; i < count; i++) {
    const a = rand(0, Math.PI * 2)
    const sp = rand(60, 320)
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: rand(0.25, 0.8),
      ttl: rand(0.25, 0.8),
      size: rand(2, 5),
      color
    })
  }
}

function spawnPowerup(state, x, y) {
  const roll = Math.random()
  let type = 'rapid'
  if (roll < 0.26) type = 'rapid'
  else if (roll < 0.48) type = 'shield'
  else if (roll < 0.66) type = 'spread'
  else if (roll < 0.82) type = 'heal'
  else if (roll < 0.92) type = 'coin'
  else type = 'bomb'
  state.powerups.push({ x, y, vy: 120, type, r: 13, phase: rand(0, 6.28) })
}

function spawnEnemy(state, kind, x, y) {
  const def = ENEMY_TYPES[kind]
  const cfg = state.cfg
  const hp = def.hp + cfg.hpBonus
  const dir = Math.random() < 0.5 ? -1 : 1
  const e = {
    kind,
    x,
    y,
    w: def.w,
    h: def.h,
    hp,
    maxHp: hp,
    vx: dir * def.speed * cfg.speedMul * rand(0.5, 1.1),
    vy: 0,
    phase: rand(0, Math.PI * 2),
    shootCd: rand(0.6, 1.8),
    score: def.score,
    coins: def.coins
  }
  if (kind === 'drone') e.vy = 34 * cfg.speedMul
  else if (kind === 'scout') e.vy = 58 * cfg.speedMul
  else if (kind === 'shooter') e.vy = 26 * cfg.speedMul
  else if (kind === 'tank') e.vy = 20 * cfg.speedMul
  else if (kind === 'kamikaze') e.vy = 90 * cfg.speedMul
  else if (kind === 'sniper') {
    e.vy = 46 * cfg.speedMul
    e.hoverY = rand(110, 190)
  }
  state.enemies.push(e)
}

function spawnBatch(state) {
  const batch = Math.min(state.toSpawn, 1 + Math.floor(Math.random() * 3))
  for (let i = 0; i < batch; i++) {
    const kind = pickEnemyType(state.level)
    const x = rand(60, state.w - 60)
    spawnEnemy(state, kind, x, -40 - i * 34)
  }
  state.toSpawn -= batch
  state.spawnTimer = state.cfg.spawnInterval
}

function spawnBoss(state) {
  const cfg = state.cfg
  const hp = cfg.bossHp
  state.enemies.push({
    kind: 'boss',
    x: state.w / 2,
    y: 130,
    w: 140,
    h: 90,
    hp,
    maxHp: hp,
    vx: cfg.bossSpeed * (Math.random() < 0.5 ? -1 : 1),
    vy: 0,
    phase: 0,
    shootCd: 1.1,
    attackIndex: 0,
    score: 3000 + state.level * 40,
    coins: 120 + state.level * 8
  })
}

function fireAimed(state, e, speed, count, spread) {
  const p = state.player
  const ang = Math.atan2(p.y - e.y, p.x - e.x)
  for (let i = 0; i < count; i++) {
    const a = ang + (i - (count - 1) / 2) * spread
    state.enemyBullets.push({
      x: e.x,
      y: e.y + e.h / 2,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      r: 4
    })
  }
}

function fireFan(state, e, count, speed, spreadAngle) {
  for (let i = 0; i < count; i++) {
    const a = Math.PI / 2 + (i - (count - 1) / 2) * spreadAngle
    state.enemyBullets.push({
      x: e.x,
      y: e.y + e.h / 2,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      r: 4
    })
  }
}

function updateBoss(state, e, edt) {
  e.x += e.vx * edt
  if (e.x < 120) {
    e.x = 120
    e.vx = Math.abs(e.vx)
  }
  if (e.x > state.w - 120) {
    e.x = state.w - 120
    e.vx = -Math.abs(e.vx)
  }
  e.y = 130 + Math.sin(e.phase * 0.8) * 16
  const frac = e.hp / Math.max(1, e.maxHp)
  const rage = frac < 0.33 ? 1.7 : frac < 0.66 ? 1.3 : 1
  e.shootCd -= edt * rage * state.cfg.fireMul
  if (e.shootCd > 0) return
  e.attackIndex = (e.attackIndex + 1) % 3
  const speed = 240 + state.level * 2
  if (e.attackIndex === 0) {
    e.shootCd = 1.1
    const n = 14
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      state.enemyBullets.push({
        x: e.x,
        y: e.y + 20,
        vx: Math.cos(a) * speed * 0.7,
        vy: Math.sin(a) * speed * 0.7,
        r: 5,
        color: '#ff4d9a'
      })
    }
  } else if (e.attackIndex === 1) {
    e.shootCd = 0.8
    fireAimed(state, e, speed + 60, 3, 0.14)
  } else {
    e.shootCd = 0.9
    fireFan(state, e, 7, speed, 0.18)
  }
  state.shake = Math.max(state.shake, 0.2)
}

function damageEnemy(state, e, dmg) {
  if (e._dead) return
  e.hp -= dmg
  if (e.hp <= 0) {
    killEnemy(state, e)
  } else {
    spawnParticles(state, e.x, e.y, '#ffe66d', 6)
    state.shake = Math.max(state.shake, 0.06)
  }
}

function killEnemy(state, e) {
  if (e._dead) return
  e._dead = true
  const comboBonus = Math.min(200, (state.combo || 1) * 6)
  state.score += e.score + comboBonus
  const gained = Math.max(1, Math.round(e.coins * state.cfg.coinMul))
  state.coins += gained
  const boss = e.kind === 'boss'
  spawnParticles(state, e.x, e.y, boss ? '#ffb86b' : e.kind === 'shooter' ? '#ff4d9a' : '#55f7ff', boss ? 90 : 22)
  state.shake = Math.max(state.shake, boss ? 0.8 : 0.18)
  const dropChance = boss ? 1 : 0.22
  if (boss) {
    spawnPowerup(state, e.x - 30, e.y)
    spawnPowerup(state, e.x + 30, e.y)
  } else if (Math.random() < dropChance) {
    spawnPowerup(state, e.x, e.y)
  }
}

function triggerBomb(state) {
  state.abilities.bombCd = 15
  state.bombFlash = 0.5
  state.enemyBullets = []
  const dmg = 6 + state.player.damage * 3
  for (const e of state.enemies) damageEnemy(state, e, dmg)
  spawnParticles(state, state.w / 2, state.h / 2, '#ffe66d', 40)
  state.shake = Math.max(state.shake, 0.6)
}

function hitPlayer(state, amount = 1) {
  const p = state.player
  if (p.invuln > 0) return
  if (p.shield > 0) {
    p.shield = 0
    p.invuln = 0.7
    spawnParticles(state, p.x, p.y, '#6ef3ff', 26)
    state.shake = Math.max(state.shake, 0.3)
    return
  }
  p.hp -= amount
  p.invuln = 1.2
  state.combo = 0
  state.comboTimer = 0
  spawnParticles(state, p.x, p.y, '#ff5c5c', 30)
  state.shake = Math.max(state.shake, 0.45)
  if (p.hp <= 0) {
    p.hp = 0
    state.gameOver = true
  }
}

function applyPowerup(state, pu) {
  const p = state.player
  if (pu.type === 'rapid') p.fireRate = Math.max(0.05, p.fireRate * 0.75)
  if (pu.type === 'shield') p.shield = 1
  if (pu.type === 'spread') {
    p.spread = true
    p.spreadTimer = 9
  }
  if (pu.type === 'heal') p.hp = Math.min(p.maxHp, p.hp + 1)
  if (pu.type === 'coin') state.coins += 25
  if (pu.type === 'bomb') state.abilities.bombCd = 0
  spawnParticles(state, pu.x, pu.y, '#b9ff66', 16)
  state.score += 25
}

export function stepGame(state, input, dt) {
  if (state.gameOver || state.levelClear) return snap(state)
  const keys = input || {}

  state.levelTime += dt

  for (const s of state.stars) {
    s.y += s.s * dt * (s.layer || 1)
    if (s.y > state.h) {
      s.y = -2
      s.x = rand(0, state.w)
    }
  }

  const p = state.player
  if (keys.left) p.x -= p.speed * dt
  if (keys.right) p.x += p.speed * dt
  p.x = Math.max(26, Math.min(state.w - 26, p.x))
  if (p.invuln > 0) p.invuln -= dt
  if (p.spreadTimer > 0) {
    p.spreadTimer -= dt
    if (p.spreadTimer <= 0) p.spread = false
  }

  const ab = state.abilities
  ab.bombCd = Math.max(0, ab.bombCd - dt)
  ab.slowCd = Math.max(0, ab.slowCd - dt)
  if (ab.slowTimer > 0) ab.slowTimer -= dt
  if (keys.bomb && ab.bombCd <= 0) {
    keys.bomb = false
    triggerBomb(state)
  }
  if (keys.slow && ab.slowCd <= 0 && ab.slowTimer <= 0) {
    keys.slow = false
    ab.slowCd = 20
    ab.slowTimer = 4
  }
  const slow = ab.slowTimer > 0 ? 0.45 : 1
  const edt = dt * slow

  p.fireCd -= dt
  if (keys.fire && p.fireCd <= 0) {
    p.fireCd = p.fireRate
    const dmg = p.damage
    if (p.spread) {
      state.bullets.push({ x: p.x - 16, y: p.y - 20, vx: -80, vy: -p.bulletSpeed, r: 4, damage: dmg })
      state.bullets.push({ x: p.x, y: p.y - 24, vx: 0, vy: -p.bulletSpeed, r: 4.5, damage: dmg })
      state.bullets.push({ x: p.x + 16, y: p.y - 20, vx: 80, vy: -p.bulletSpeed, r: 4, damage: dmg })
    } else {
      const r = 4 + Math.min(3, dmg * 0.4)
      state.bullets.push({ x: p.x, y: p.y - 22, vx: 0, vy: -p.bulletSpeed, r, damage: dmg })
    }
  }

  state.bullets = state.bullets.filter((b) => {
    b.x += (b.vx || 0) * dt
    b.y += b.vy * dt
    return b.y > -30 && b.x > -30 && b.x < state.w + 30
  })
  state.enemyBullets = state.enemyBullets.filter((b) => {
    b.x += (b.vx || 0) * edt
    b.y += (b.vy || 0) * edt
    return b.y < state.h + 30 && b.x > -40 && b.x < state.w + 40
  })

  if (state.cfg.bossLevel) {
    if (!state.bossSpawned && state.levelTime > 1) {
      spawnBoss(state)
      state.bossSpawned = true
    }
  } else if (state.toSpawn > 0) {
    state.spawnTimer -= dt
    if (state.spawnTimer <= 0) spawnBatch(state)
  }

  for (const e of state.enemies) {
    if (e._dead) continue
    e.phase += edt
    if (e.kind === 'boss') {
      updateBoss(state, e, edt)
      continue
    }
    if (e.kind === 'kamikaze') {
      const dx = p.x - e.x
      e.vx += Math.sign(dx) * 150 * edt
      e.vx = clamp(e.vx, -300, 300)
      e.vy += 30 * edt
      e.x += e.vx * edt
      e.y += e.vy * edt
    } else {
      e.x += e.vx * edt
      if (e.kind === 'scout') e.x += Math.sin(e.phase * 3) * 44 * edt
      if (e.kind === 'sniper') {
        if (e.y < e.hoverY) e.y += e.vy * edt
        else e.y += Math.sin(e.phase * 2) * 6 * edt
      } else {
        e.y += e.vy * edt
      }
    }
    const halfW = e.w / 2
    if (e.x < halfW) {
      e.x = halfW
      e.vx = Math.abs(e.vx)
    }
    if (e.x > state.w - halfW) {
      e.x = state.w - halfW
      e.vx = -Math.abs(e.vx)
    }

    if (e.kind === 'shooter' || e.kind === 'scout' || e.kind === 'sniper' || e.kind === 'tank') {
      e.shootCd -= edt * state.cfg.fireMul
      if (e.shootCd <= 0) {
        if (e.kind === 'tank') {
          e.shootCd = rand(1.6, 2.4)
          fireFan(state, e, 3, 170 + state.level, 0.3)
        } else if (e.kind === 'sniper') {
          e.shootCd = rand(1.1, 1.8)
          fireAimed(state, e, 330 + state.level, 1, 0)
        } else if (e.kind === 'shooter') {
          e.shootCd = rand(1.2, 2)
          fireAimed(state, e, 200 + state.level, 1, 0)
        } else {
          e.shootCd = rand(1.8, 2.8)
          fireAimed(state, e, 190 + state.level, 1, 0)
        }
      }
    }
  }

  for (const b of state.bullets) {
    if (b._dead) continue
    for (const e of state.enemies) {
      if (e._dead) continue
      if (rectHit(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2, e.x - e.w / 2, e.y - e.h / 2, e.w, e.h)) {
        b._dead = true
        state.combo = (state.combo || 0) + 1
        state.comboTimer = 2.2
        damageEnemy(state, e, b.damage || 1)
        break
      }
    }
  }
  state.bullets = state.bullets.filter((b) => !b._dead)

  for (const b of state.enemyBullets) {
    const dx = b.x - p.x
    const dy = b.y - (p.y - 4)
    if (Math.sqrt(dx * dx + dy * dy) < 18) {
      b._dead = true
      hitPlayer(state)
    }
  }
  state.enemyBullets = state.enemyBullets.filter((b) => !b._dead)

  for (const e of state.enemies) {
    if (e._dead) continue
    if (e.kind !== 'boss' && e.y - e.h / 2 > state.h - 40) {
      e._dead = true
      hitPlayer(state)
      spawnParticles(state, e.x, state.h - 30, '#ff4d9a', 18)
      continue
    }
    if (rectHit(p.x - 18, p.y - 18, 36, 36, e.x - e.w / 2, e.y - e.h / 2, e.w, e.h)) {
      hitPlayer(state, e.kind === 'kamikaze' ? 2 : 1)
      e._dead = true
      spawnParticles(state, e.x, e.y, '#ff4d9a', 16)
    }
  }
  state.enemies = state.enemies.filter((e) => !e._dead)

  state.powerups = state.powerups.filter((pu) => {
    const dx = p.x - pu.x
    const dy = p.y - pu.y
    const d = Math.sqrt(dx * dx + dy * dy)
    if (d < p.magnet && d > 0) {
      pu.x += (dx / d) * 240 * dt
      pu.y += (dy / d) * 240 * dt
    } else {
      pu.y += pu.vy * dt
    }
    if (rectHit(pu.x - pu.r, pu.y - pu.r, pu.r * 2, pu.r * 2, p.x - 20, p.y - 20, 40, 40)) {
      applyPowerup(state, pu)
      return false
    }
    return pu.y < state.h + 40
  })

  state.particles = state.particles.filter((pt) => {
    pt.life -= dt
    pt.x += pt.vx * dt
    pt.y += pt.vy * dt
    pt.vx *= 0.97
    pt.vy *= 0.97
    return pt.life > 0
  })

  if (state.comboTimer > 0) {
    state.comboTimer -= dt
    if (state.comboTimer <= 0) state.combo = 0
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 1.2)
  if (state.bombFlash > 0) state.bombFlash = Math.max(0, state.bombFlash - dt * 1.6)

  if (!state.gameOver && !state.levelClear) {
    const done = state.cfg.bossLevel
      ? state.bossSpawned && state.enemies.length === 0
      : state.toSpawn <= 0 && state.enemies.length === 0
    if (done) {
      state.levelClear = true
      const bossBonus = state.cfg.bossLevel ? 200 + state.level * 12 : 0
      state.levelBonus = 40 + state.level * 6 + bossBonus
      state.coins += state.levelBonus
      state.score += state.levelBonus
    }
  }

  return snap(state)
}

function snap(state) {
  const boss = state.enemies.find((e) => e.kind === 'boss' && !e._dead)
  return {
    score: state.score,
    coins: state.coins,
    hp: state.player.hp,
    maxHp: state.player.maxHp,
    level: state.level,
    levelClear: state.levelClear,
    levelBonus: state.levelBonus,
    gameOver: state.gameOver,
    combo: state.combo || 0,
    shield: state.player.shield,
    bombCd: state.abilities.bombCd,
    slowCd: state.abilities.slowCd,
    slowTimer: state.abilities.slowTimer,
    boss: boss ? { hp: boss.hp, maxHp: boss.maxHp } : null
  }
}

export { W as GAME_W, H as GAME_H }

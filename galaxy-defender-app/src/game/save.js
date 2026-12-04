import { PLANES, UPGRADES, TOTAL_LEVELS } from './config.js'

const KEY = 'gd_save_v2'

function defaults() {
  return {
    coins: 0,
    level: 1,
    bestScore: 0,
    selectedPlane: 'interceptor',
    unlockedPlanes: ['interceptor'],
    upgrades: {},
    totalKills: 0
  }
}

export function loadSave() {
  const base = defaults()
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return base
    const parsed = JSON.parse(raw)
    const upgrades = {}
    for (const u of UPGRADES) {
      const val = parsed.upgrades && Number(parsed.upgrades[u.id])
      upgrades[u.id] = Math.max(0, Math.min(u.max, val || 0))
    }
    const unlocked = Array.isArray(parsed.unlockedPlanes)
      ? parsed.unlockedPlanes.filter((id) => PLANES.some((p) => p.id === id))
      : []
    if (!unlocked.includes('interceptor')) unlocked.unshift('interceptor')
    const selectedPlane = PLANES.some((p) => p.id === parsed.selectedPlane)
      ? parsed.selectedPlane
      : 'interceptor'
    return {
      coins: Math.max(0, Number(parsed.coins) || 0),
      level: Math.max(1, Math.min(TOTAL_LEVELS, Number(parsed.level) || 1)),
      bestScore: Math.max(0, Number(parsed.bestScore) || 0),
      selectedPlane: unlocked.includes(selectedPlane) ? selectedPlane : 'interceptor',
      unlockedPlanes: unlocked,
      upgrades,
      totalKills: Math.max(0, Number(parsed.totalKills) || 0)
    }
  } catch {
    return base
  }
}

export function persistSave(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save))
  } catch {
    return
  }
}

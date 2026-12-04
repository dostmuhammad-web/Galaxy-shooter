import React, { useEffect, useRef, useState, useCallback } from 'react'
import GameCanvas from './components/GameCanvas.jsx'
import HUD from './components/HUD.jsx'
import MenuScreen from './components/MenuScreen.jsx'
import GameOverScreen from './components/GameOverScreen.jsx'
import LevelClearScreen from './components/LevelClearScreen.jsx'
import ShopScreen from './components/ShopScreen.jsx'
import TouchControls from './components/TouchControls.jsx'
import { initGameState, stepGame, computeLoadout } from './game/gameEngine.js'
import { loadSave, persistSave } from './game/save.js'
import { PLANES, UPGRADES, upgradeCost, TOTAL_LEVELS, chapterInfo, CHAPTER_SIZE } from './game/config.js'

const EMPTY_HUD = {
  score: 0,
  coins: 0,
  hp: 3,
  maxHp: 3,
  level: 1,
  combo: 0,
  bombCd: 0,
  slowCd: 0,
  slowTimer: 0,
  boss: null
}

export default function App() {
  const [screen, setScreen] = useState('menu')
  const [save, setSave] = useState(loadSave)
  const [hud, setHud] = useState(EMPTY_HUD)
  const [session, setSession] = useState(null)
  const [paused, setPaused] = useState(false)
  const stateRef = useRef(null)
  const inputRef = useRef({ left: false, right: false, fire: false, bomb: false, slow: false })
  const rafRef = useRef(0)
  const settledRef = useRef(false)
  const shopReturnRef = useRef('menu')

  useEffect(() => {
    persistSave(save)
  }, [save])

  const startLevel = useCallback((level) => {
    const loadout = computeLoadout(save.selectedPlane, save.upgrades)
    stateRef.current = initGameState(level, loadout)
    inputRef.current = { left: false, right: false, fire: false, bomb: false, slow: false }
    settledRef.current = false
    setHud({ ...EMPTY_HUD, hp: loadout.maxHp, maxHp: loadout.maxHp, level })
    setPaused(false)
    setScreen('playing')
  }, [save])

  const finishLevel = useCallback((won, result) => {
    if (settledRef.current) return
    settledRef.current = true
    const level = stateRef.current ? stateRef.current.level : 1
    setSession({
      level,
      won,
      coins: result.coins,
      bonus: result.levelBonus || 0,
      score: result.score
    })
    setSave((prev) => {
      const next = {
        ...prev,
        coins: prev.coins + result.coins,
        bestScore: Math.max(prev.bestScore, result.score)
      }
      if (won) next.level = Math.min(TOTAL_LEVELS, level + 1)
      return next
    })
    setScreen(won ? 'clear' : 'over')
  }, [])

  const onInput = useCallback((key, down) => {
    if (key in inputRef.current) inputRef.current[key] = down
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (screen !== 'playing') return
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) {
        e.preventDefault()
        onInput('left', true)
      }
      if (['ArrowRight', 'd', 'D'].includes(e.key)) {
        e.preventDefault()
        onInput('right', true)
      }
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault()
        onInput('fire', true)
      }
      if (['b', 'B'].includes(e.key) && !e.repeat) onInput('bomb', true)
      if ((e.key === 'Shift' || e.key === 'f' || e.key === 'F') && !e.repeat) onInput('slow', true)
      if (['p', 'P', 'Escape'].includes(e.key) && !e.repeat) {
        e.preventDefault()
        setPaused((v) => !v)
      }
    }
    const onKeyUp = (e) => {
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) onInput('left', false)
      if (['ArrowRight', 'd', 'D'].includes(e.key)) onInput('right', false)
      if (e.key === ' ' || e.key === 'Spacebar') onInput('fire', false)
      if (['b', 'B'].includes(e.key)) onInput('bomb', false)
      if (e.key === 'Shift' || e.key === 'f' || e.key === 'F') onInput('slow', false)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [screen, onInput])

  useEffect(() => {
    if (screen !== 'playing' || paused) return
    let last = performance.now()
    let stopped = false

    const loop = (now) => {
      if (stopped) return
      const dt = Math.min(0.033, (now - last) / 1000)
      last = now
      const result = stepGame(stateRef.current, inputRef.current, dt)
      setHud({
        score: result.score,
        coins: result.coins,
        hp: result.hp,
        maxHp: result.maxHp,
        level: result.level,
        combo: result.combo,
        bombCd: result.bombCd,
        slowCd: result.slowCd,
        slowTimer: result.slowTimer,
        boss: result.boss
      })

      if (result.gameOver) {
        stopped = true
        finishLevel(false, result)
        return
      }
      if (result.levelClear) {
        stopped = true
        finishLevel(true, result)
        return
      }
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => {
      stopped = true
      cancelAnimationFrame(rafRef.current)
    }
  }, [screen, paused, finishLevel])

  const handleStart = useCallback(() => startLevel(save.level), [startLevel, save.level])
  const handleNext = useCallback(() => {
    if (!session) return
    if (session.level >= TOTAL_LEVELS) {
      setScreen('menu')
      return
    }
    startLevel(Math.min(TOTAL_LEVELS, session.level + 1))
  }, [session, startLevel])
  const handleRetry = useCallback(() => {
    if (!session) return
    startLevel(session.level)
  }, [session, startLevel])

  const openShop = useCallback((from) => {
    shopReturnRef.current = from
    setScreen('shop')
  }, [])
  const closeShop = useCallback(() => {
    setScreen(shopReturnRef.current)
  }, [])

  const buyPlane = useCallback((id) => {
    setSave((prev) => {
      const plane = PLANES.find((p) => p.id === id)
      if (!plane) return prev
      if (prev.unlockedPlanes.includes(id)) return prev
      if (prev.coins < plane.cost) return prev
      return {
        ...prev,
        coins: prev.coins - plane.cost,
        unlockedPlanes: [...prev.unlockedPlanes, id],
        selectedPlane: id
      }
    })
  }, [])

  const selectPlane = useCallback((id) => {
    setSave((prev) => {
      if (!prev.unlockedPlanes.includes(id)) return prev
      return { ...prev, selectedPlane: id }
    })
  }, [])

  const buyUpgrade = useCallback((id) => {
    setSave((prev) => {
      const upg = UPGRADES.find((u) => u.id === id)
      if (!upg) return prev
      const lvl = prev.upgrades[id] || 0
      if (lvl >= upg.max) return prev
      const cost = upgradeCost(upg, lvl)
      if (prev.coins < cost) return prev
      return {
        ...prev,
        coins: prev.coins - cost,
        upgrades: { ...prev.upgrades, [id]: lvl + 1 }
      }
    })
  }, [])

  const displayLevel = screen === 'playing' ? hud.level : save.level
  const topInfo = chapterInfo(displayLevel)

  return (
    <div className="gd-root">
      <div className="gd-bg-grid" aria-hidden="true" />
      <div className="gd-wrap">
        <header className="gd-titlebar">
          <div className="gd-brand">
            <span className="gd-brand-mark">◆</span>
            <span>GALAXY DEFENDER</span>
          </div>
          <div className="gd-titlebar-right">
            <span className="gd-chip gd-chip-gold">◈ {save.coins.toLocaleString()}</span>
            <span className="gd-chip">
              CH {topInfo.chapter} · ST {topInfo.stage}/{CHAPTER_SIZE}
            </span>
            <span className="gd-chip">LVL {displayLevel} / {TOTAL_LEVELS}</span>
          </div>
        </header>

        {screen === 'playing' && <HUD hud={hud} />}
        <div className="gd-stage">
          <GameCanvas gameStateRef={stateRef} active={screen === 'playing'} />
          {screen === 'playing' && !paused && (
            <button
              className="gd-pause-btn"
              onClick={() => setPaused(true)}
              aria-label="Pause game"
              title="Pause"
            >
              ❚❚
            </button>
          )}
          {screen === 'menu' && (
            <MenuScreen save={save} onStart={handleStart} onShop={() => openShop('menu')} />
          )}
          {screen === 'clear' && session && (
            <LevelClearScreen
              session={session}
              totalCoins={save.coins}
              onNext={handleNext}
              onShop={() => openShop('clear')}
              onMenu={() => setScreen('menu')}
            />
          )}
          {screen === 'over' && session && (
            <GameOverScreen
              session={session}
              bestScore={save.bestScore}
              onRetry={handleRetry}
              onShop={() => openShop('over')}
              onMenu={() => setScreen('menu')}
            />
          )}
          {screen === 'shop' && (
            <ShopScreen
              save={save}
              onBuyPlane={buyPlane}
              onSelectPlane={selectPlane}
              onBuyUpgrade={buyUpgrade}
              onBack={closeShop}
            />
          )}
          {screen === 'playing' && paused && (
            <div className="gd-overlay">
              <div className="gd-panel gd-pause-panel">
                <p className="gd-kicker">SYSTEM HOLD</p>
                <h2 className="gd-panel-title gd-panel-title-sm">PAUSED</h2>
                <div className="gd-pause-actions">
                  <button className="gd-btn gd-btn-primary" onClick={() => setPaused(false)}>
                    RESUME
                  </button>
                  <button className="gd-btn gd-btn-ghost" onClick={() => setScreen('menu')}>
                    QUIT
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {screen === 'playing' && !paused && (
          <TouchControls
            onLeftDown={() => onInput('left', true)}
            onLeftUp={() => onInput('left', false)}
            onRightDown={() => onInput('right', true)}
            onRightUp={() => onInput('right', false)}
            onFireDown={() => onInput('fire', true)}
            onFireUp={() => onInput('fire', false)}
            onBombDown={() => onInput('bomb', true)}
            onBombUp={() => onInput('bomb', false)}
            onSlowDown={() => onInput('slow', true)}
            onSlowUp={() => onInput('slow', false)}
            bombReady={hud.bombCd <= 0}
            slowReady={hud.slowCd <= 0 && hud.slowTimer <= 0}
          />
        )}
      </div>
    </div>
  )
}

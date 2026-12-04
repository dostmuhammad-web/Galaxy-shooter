import React from 'react'
import { chapterInfo, CHAPTER_SIZE } from '../game/config.js'

export default function HUD({ hud }) {
  const hpPct = hud.maxHp > 0 ? Math.max(0, Math.min(1, hud.hp / hud.maxHp)) * 100 : 0
  const bombReady = hud.bombCd <= 0
  const slowReady = hud.slowCd <= 0 && hud.slowTimer <= 0
  const info = chapterInfo(hud.level)

  return (
    <div className="gd-hud-wrap">
      <div className="gd-hud">
        <div className={`gd-hud-box gd-stage-box ${info.isBossStage ? 'boss' : ''}`}>
          <span className="gd-hud-label">STAGE</span>
          <span className="gd-hud-value">
            {info.stage}<em>/{CHAPTER_SIZE}</em>
          </span>
          <div className="gd-stage-pips">
            {Array.from({ length: CHAPTER_SIZE }).map((_, i) => (
              <i
                key={i}
                className={`${i < info.stage ? 'on' : ''} ${i === CHAPTER_SIZE - 1 ? 'boss' : ''}`}
              />
            ))}
          </div>
        </div>
        <div className="gd-hud-box">
          <span className="gd-hud-label">SCORE</span>
          <span className="gd-hud-value">{hud.score.toString().padStart(6, '0')}</span>
        </div>
        <div className="gd-hud-box">
          <span className="gd-hud-label">COINS</span>
          <span className="gd-hud-value gd-gold">◈ {hud.coins}</span>
        </div>
        <div className="gd-hud-box">
          <span className="gd-hud-label">HULL</span>
          <div className="gd-hpbar">
            <div
              className="gd-hpfill"
              style={{ width: `${hpPct}%`, background: hpPct < 30 ? '#ff5c5c' : undefined }}
            />
          </div>
          <span className="gd-hp-text">{hud.hp} / {hud.maxHp}</span>
        </div>
      </div>

      {hud.boss && (
        <div className="gd-bossbar">
          <div className="gd-bossbar-label">BOSS</div>
          <div className="gd-bossbar-track">
            <div
              className="gd-bossbar-fill"
              style={{ width: `${Math.max(0, (hud.boss.hp / Math.max(1, hud.boss.maxHp)) * 100)}%` }}
            />
          </div>
        </div>
      )}

      <div className="gd-abilities">
        <span className={`gd-ability ${bombReady ? 'ready' : ''}`}>
          [B] BOMB {bombReady ? 'READY' : `${Math.ceil(hud.bombCd)}s`}
        </span>
        <span className={`gd-ability ${slowReady ? 'ready' : ''}`}>
          [SHIFT] SLOW {hud.slowTimer > 0 ? `${hud.slowTimer.toFixed(1)}s` : slowReady ? 'READY' : `${Math.ceil(hud.slowCd)}s`}
        </span>
      </div>
    </div>
  )
}

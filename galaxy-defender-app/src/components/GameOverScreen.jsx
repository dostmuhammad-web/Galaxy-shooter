import React from 'react'
import { chapterInfo, CHAPTER_SIZE } from '../game/config.js'

export default function GameOverScreen({ session, bestScore, onRetry, onShop, onMenu }) {
  const isNew = session.score >= bestScore && session.score > 0
  const info = chapterInfo(session.level)

  return (
    <div className="gd-overlay">
      <div className="gd-panel gd-panel-over">
        <p className="gd-kicker gd-kicker-danger">MISSION FAILED</p>
        <h2 className="gd-panel-title gd-panel-title-sm">GAME OVER</h2>
        <p className="gd-panel-sub">
          Chapter {info.chapter} • Stage {info.stage}/{CHAPTER_SIZE} (level {session.level})
        </p>
        {isNew && <div className="gd-newhs">NEW HIGH SCORE!</div>}

        <div className="gd-score-row">
          <div>
            <span className="gd-hud-label">SCORE</span>
            <div className="gd-big-num">{session.score.toString().padStart(6, '0')}</div>
          </div>
          <div>
            <span className="gd-hud-label">COINS EARNED</span>
            <div className="gd-big-num gd-gold">◈ {session.coins}</div>
          </div>
          <div>
            <span className="gd-hud-label">BEST</span>
            <div className="gd-big-num gd-big-num-dim">{bestScore.toString().padStart(6, '0')}</div>
          </div>
        </div>

        <div className="gd-menu-actions">
          <button className="gd-btn gd-btn-primary" onClick={onRetry}>
            RETRY STAGE {info.stage}/{CHAPTER_SIZE}
          </button>
          <button className="gd-btn gd-btn-ghost" onClick={onShop}>
            SPEND COINS
          </button>
          <button className="gd-btn gd-btn-ghost" onClick={onMenu}>
            MENU
          </button>
        </div>
      </div>
    </div>
  )
}

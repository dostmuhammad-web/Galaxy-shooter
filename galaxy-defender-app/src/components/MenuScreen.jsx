import React from 'react'
import { TOTAL_LEVELS, chapterInfo, CHAPTER_SIZE } from '../game/config.js'

export default function MenuScreen({ save, onStart, onShop }) {
  const info = chapterInfo(save.level)
  return (
    <div className="gd-overlay">
      <div className="gd-panel">
        <p className="gd-kicker">ARCADE PROTOCOL</p>
        <h1 className="gd-panel-title">GALAXY<br />DEFENDER</h1>
        <p className="gd-panel-sub">
          {CHAPTER_SIZE} stages per chapter, a boss on stage {CHAPTER_SIZE}.{' '}
          {info.totalChapters} chapters — {TOTAL_LEVELS} levels total.
        </p>

        <div className="gd-stat-row">
          <div className="gd-stat">
            <span>CHAPTER / STAGE</span>
            <strong>{info.chapter}<em> • {info.stage}/{CHAPTER_SIZE}</em></strong>
          </div>
          <div className="gd-stat">
            <span>COINS</span>
            <strong className="gd-gold">◈ {save.coins.toLocaleString()}</strong>
          </div>
          <div className="gd-stat">
            <span>BEST</span>
            <strong>{save.bestScore.toString().padStart(6, '0')}</strong>
          </div>
        </div>

        <div className="gd-controls-box">
          <p className="gd-controls-title">CONTROLS</p>
          <div className="gd-controls-grid">
            <span>MOVE</span><span>← / A  •  → / D</span>
            <span>FIRE</span><span>SPACE</span>
            <span>BOMB</span><span>B</span>
            <span>SLOW-MO</span><span>SHIFT</span>
            <span>PAUSE</span><span>⏸ button / P / ESC</span>
          </div>
          <p className="gd-mobile-note">Mobile: use on-screen controls</p>
        </div>

        <div className="gd-menu-actions">
          <button className="gd-btn gd-btn-primary" onClick={onStart}>
            {save.level > 1
              ? `CONTINUE — CHAPTER ${info.chapter}, STAGE ${info.stage}`
              : 'START MISSION'}
          </button>
          <button className="gd-btn gd-btn-ghost" onClick={onShop}>
            SHOP &amp; UPGRADES
          </button>
        </div>
      </div>
    </div>
  )
}

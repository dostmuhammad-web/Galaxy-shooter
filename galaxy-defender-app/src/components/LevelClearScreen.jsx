import React from 'react'
import { TOTAL_LEVELS, chapterInfo, CHAPTER_SIZE } from '../game/config.js'

export default function LevelClearScreen({ session, totalCoins, onNext, onShop, onMenu }) {
  const isFinal = session.level >= TOTAL_LEVELS
  const info = chapterInfo(session.level)
  const chapterDone = info.isBossStage
  const nextInfo = chapterInfo(session.level + 1)

  let kicker = 'SECTOR CLEARED'
  if (isFinal) kicker = 'GALAXY SECURED'
  else if (chapterDone) kicker = 'BOSS DEFEATED'

  let title = `STAGE ${info.stage} CLEAR`
  if (isFinal) title = 'YOU WIN!'
  else if (chapterDone) title = `CHAPTER ${info.chapter} CLEAR`

  let nextLabel = `NEXT STAGE → ${nextInfo.stage}/${CHAPTER_SIZE}`
  if (chapterDone && !isFinal) nextLabel = `NEXT CHAPTER → ${nextInfo.chapter}`

  return (
    <div className="gd-overlay">
      <div className="gd-panel gd-panel-clear">
        <p className="gd-kicker gd-kicker-good">{kicker}</p>
        <h2 className="gd-panel-title gd-panel-title-sm">{title}</h2>

        {chapterDone && !isFinal && (
          <p className="gd-panel-sub">
            7 stages down — chapter {info.chapter} of {info.totalChapters} complete.
          </p>
        )}

        <div className="gd-reward">
          <span className="gd-reward-label">COINS EARNED</span>
          <span className="gd-reward-value gd-gold">◈ {session.coins}</span>
          <span className="gd-reward-sub">includes +{session.bonus} clear bonus</span>
        </div>

        <div className="gd-score-row gd-clear-stats">
          <div>
            <span className="gd-hud-label">SCORE</span>
            <div className="gd-big-num">{session.score.toString().padStart(6, '0')}</div>
          </div>
          <div>
            <span className="gd-hud-label">TOTAL COINS</span>
            <div className="gd-big-num gd-gold">◈ {totalCoins.toLocaleString()}</div>
          </div>
          <div>
            <span className="gd-hud-label">OVERALL LEVEL</span>
            <div className="gd-big-num gd-big-num-dim">{session.level}<em>/{TOTAL_LEVELS}</em></div>
          </div>
        </div>

        <div className="gd-menu-actions">
          {!isFinal && (
            <button className="gd-btn gd-btn-primary" onClick={onNext}>
              {nextLabel}
            </button>
          )}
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

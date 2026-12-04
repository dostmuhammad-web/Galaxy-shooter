import React from 'react'

export default function TouchControls({
  onLeftDown, onLeftUp, onRightDown, onRightUp, onFireDown, onFireUp,
  onBombDown, onBombUp, onSlowDown, onSlowUp, bombReady, slowReady
}) {
  return (
    <div className="gd-touch">
      <div className="gd-touch-move">
        <button
          className="gd-touch-btn"
          onPointerDown={onLeftDown}
          onPointerUp={onLeftUp}
          onPointerLeave={onLeftUp}
          aria-label="Move left"
        >◀</button>
        <button
          className="gd-touch-btn"
          onPointerDown={onRightDown}
          onPointerUp={onRightUp}
          onPointerLeave={onRightUp}
          aria-label="Move right"
        >▶</button>
      </div>

      <div className="gd-touch-abilities">
        <button
          className={`gd-touch-btn gd-touch-ability ${bombReady ? 'ready' : ''}`}
          onPointerDown={onBombDown}
          onPointerUp={onBombUp}
          onPointerLeave={onBombUp}
          aria-label="Bomb"
        >BOMB</button>
        <button
          className={`gd-touch-btn gd-touch-ability ${slowReady ? 'ready' : ''}`}
          onPointerDown={onSlowDown}
          onPointerUp={onSlowUp}
          onPointerLeave={onSlowUp}
          aria-label="Slow motion"
        >SLOW</button>
      </div>

      <button
        className="gd-touch-btn gd-touch-fire"
        onPointerDown={onFireDown}
        onPointerUp={onFireUp}
        onPointerLeave={onFireUp}
        aria-label="Fire"
      >FIRE</button>
    </div>
  )
}

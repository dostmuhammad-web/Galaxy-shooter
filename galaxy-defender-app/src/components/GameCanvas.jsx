import React, { useEffect, useRef } from 'react'
import { GAME_W, GAME_H } from '../game/gameEngine.js'
import { chapterInfo, CHAPTER_SIZE } from '../game/config.js'

const POWERUP_STYLE = {
  rapid: { color: '#b9ff66', label: 'R' },
  shield: { color: '#6ef3ff', label: 'S' },
  spread: { color: '#ffb86b', label: 'X' },
  heal: { color: '#ff6fb1', label: '+' },
  coin: { color: '#ffe66d', label: '$' },
  bomb: { color: '#ffe66d', label: 'B' }
}

function drawEnemy(ctx, e, levelTime) {
  const bob = Math.sin(e.phase) * (e.kind === 'boss' ? 4 : 2)
  ctx.save()
  ctx.translate(e.x, e.y + bob)

  if (e.kind === 'boss') {
    const frac = e.hp / Math.max(1, e.maxHp)
    const rage = frac < 0.33
    const glow = rage ? '#ff4d9a' : '#ffb86b'
    ctx.shadowColor = glow
    ctx.shadowBlur = 28
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.moveTo(0, -42)
    ctx.lineTo(72, 34)
    ctx.lineTo(28, 16)
    ctx.lineTo(0, 30)
    ctx.lineTo(-28, 16)
    ctx.lineTo(-72, 34)
    ctx.closePath()
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.fillStyle = '#1a1028'
    ctx.fillRect(-38, 4, 76, 14)
    ctx.fillStyle = rage ? '#ff4d9a' : '#ffe66d'
    const pulse = 4 + Math.sin(levelTime * 6) * 2
    ctx.beginPath()
    ctx.arc(0, -4, pulse, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(0,0,0,0.55)'
    ctx.fillRect(-60, -56, 120, 9)
    ctx.fillStyle = rage ? '#ff4d9a' : '#ffb86b'
    ctx.fillRect(-60, -56, 120 * Math.max(0, frac), 9)
    ctx.restore()
    return
  }

  if (e.kind === 'tank') {
    ctx.fillStyle = '#ffb86b'
    ctx.shadowColor = '#ffb86b'
    ctx.shadowBlur = 14
    ctx.beginPath()
    const r = 26
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 2
      const x = Math.cos(a) * r
      const y = Math.sin(a) * r * 0.85
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.fillStyle = '#1a1028'
    ctx.fillRect(-14, -6, 28, 14)
    ctx.fillStyle = '#ffe66d'
    ctx.fillRect(-18, -34, 36 * Math.max(0, e.hp / e.maxHp), 4)
  } else if (e.kind === 'kamikaze') {
    const scale = 1 + Math.sin(e.phase * 6) * 0.12
    ctx.scale(scale, scale)
    ctx.fillStyle = '#ff5c5c'
    ctx.shadowColor = '#ff5c5c'
    ctx.shadowBlur = 16
    ctx.beginPath()
    ctx.moveTo(0, -17)
    ctx.lineTo(15, 0)
    ctx.lineTo(0, 17)
    ctx.lineTo(-15, 0)
    ctx.closePath()
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.fillStyle = '#ffe66d'
    ctx.beginPath()
    ctx.arc(0, 0, 4, 0, Math.PI * 2)
    ctx.fill()
  } else if (e.kind === 'sniper') {
    ctx.fillStyle = '#c08bff'
    ctx.shadowColor = '#c08bff'
    ctx.shadowBlur = 14
    ctx.beginPath()
    ctx.moveTo(0, 17)
    ctx.lineTo(16, -13)
    ctx.lineTo(0, -6)
    ctx.lineTo(-16, -13)
    ctx.closePath()
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.strokeStyle = '#ffe66d'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(0, 0, 5, 0, Math.PI * 2)
    ctx.stroke()
  } else if (e.kind === 'shooter') {
    ctx.fillStyle = '#ff4d9a'
    ctx.shadowColor = '#ff4d9a'
    ctx.shadowBlur = 12
    ctx.beginPath()
    ctx.moveTo(0, -14)
    ctx.lineTo(18, 12)
    ctx.lineTo(-18, 12)
    ctx.closePath()
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.fillStyle = '#0b1022'
    ctx.fillRect(-6, 2, 12, 6)
  } else if (e.kind === 'scout') {
    ctx.fillStyle = '#b9ff66'
    ctx.shadowColor = '#b9ff66'
    ctx.shadowBlur = 12
    ctx.beginPath()
    ctx.arc(0, 0, 12, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.fillStyle = '#0b1022'
    ctx.beginPath()
    ctx.arc(0, 0, 4, 0, Math.PI * 2)
    ctx.fill()
  } else {
    ctx.fillStyle = '#55f7ff'
    ctx.shadowColor = '#55f7ff'
    ctx.shadowBlur = 12
    ctx.beginPath()
    ctx.moveTo(0, -14)
    ctx.lineTo(18, 12)
    ctx.lineTo(-18, 12)
    ctx.closePath()
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.fillStyle = '#0b1022'
    ctx.fillRect(-6, 2, 12, 6)
  }
  ctx.restore()
}

export default function GameCanvas({ gameStateRef, active }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let raf = 0

    const draw = () => {
      const state = gameStateRef.current
      if (!state) {
        raf = requestAnimationFrame(draw)
        return
      }

      const w = GAME_W
      const h = GAME_H
      ctx.save()
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      if (state.shake > 0) {
        const sx = (Math.random() - 0.5) * state.shake * 20
        const sy = (Math.random() - 0.5) * state.shake * 20
        ctx.translate(sx, sy)
      }

      ctx.fillStyle = '#050713'
      ctx.fillRect(-30, -30, w + 60, h + 60)

      for (const s of state.stars) {
        ctx.globalAlpha = s.a
        ctx.fillStyle = s.layer === 2 ? '#cde7ff' : '#7fb7ff'
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      for (const pu of state.powerups) {
        const style = POWERUP_STYLE[pu.type] || POWERUP_STYLE.rapid
        const wobble = Math.sin(pu.phase + performance.now() / 400) * 2
        ctx.fillStyle = style.color
        ctx.shadowColor = style.color
        ctx.shadowBlur = 16
        ctx.beginPath()
        ctx.arc(pu.x, pu.y + wobble, pu.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.fillStyle = '#061018'
        ctx.font = 'bold 10px Orbitron, sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(style.label, pu.x, pu.y + wobble + 1)
      }

      for (const e of state.enemies) drawEnemy(ctx, e, state.levelTime)

      const p = state.player
      ctx.save()
      ctx.translate(p.x, p.y)
      if (p.invuln > 0 && Math.floor(performance.now() / 80) % 2 === 0) {
        ctx.globalAlpha = 0.35
      }
      if (p.shield > 0) {
        ctx.strokeStyle = '#6ef3ff'
        ctx.shadowColor = '#6ef3ff'
        ctx.shadowBlur = 20
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.arc(0, 0, 28, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.shadowBlur = 16
      ctx.shadowColor = p.color
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.moveTo(0, -22)
      ctx.lineTo(22, 16)
      ctx.lineTo(9, 10)
      ctx.lineTo(-9, 10)
      ctx.lineTo(-22, 16)
      ctx.closePath()
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = '#08131a'
      ctx.fillRect(-6, -3, 12, 10)
      ctx.restore()

      for (const b of state.enemyBullets) {
        const color = b.color || '#ff6b6b'
        ctx.fillStyle = color
        ctx.shadowColor = color
        ctx.shadowBlur = 10
        ctx.beginPath()
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        ctx.fill()
      }
      for (const b of state.bullets) {
        ctx.fillStyle = '#ffe66d'
        ctx.shadowColor = '#ffe66d'
        ctx.shadowBlur = 10
        ctx.beginPath()
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.shadowBlur = 0

      for (const pt of state.particles) {
        const k = pt.life / pt.ttl
        ctx.globalAlpha = k
        ctx.fillStyle = pt.color
        ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size)
      }
      ctx.globalAlpha = 1

      if (state.abilities.slowTimer > 0) {
        const grad = ctx.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, h * 0.75)
        grad.addColorStop(0, 'rgba(110, 243, 255, 0)')
        grad.addColorStop(1, 'rgba(110, 243, 255, 0.22)')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, w, h)
      }

      if (state.bombFlash > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.7, state.bombFlash)})`
        ctx.fillRect(0, 0, w, h)
      }

      if (state.levelTime < 2) {
        const info = chapterInfo(state.level)
        const alpha = state.levelTime < 1.4 ? 1 : Math.max(0, (2 - state.levelTime) / 0.6)
        ctx.globalAlpha = alpha
        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 40px "Press Start 2P", monospace'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.shadowColor = info.isBossStage ? '#ff4d9a' : '#6ef3ff'
        ctx.shadowBlur = 24
        ctx.fillText(`STAGE ${info.stage}/${CHAPTER_SIZE}`, w / 2, h / 2 - 20)
        ctx.font = 'bold 16px Orbitron, sans-serif'
        ctx.fillStyle = info.isBossStage ? '#ff8fb8' : '#8fb3c9'
        ctx.fillText(
          info.isBossStage ? `CHAPTER ${info.chapter} — BOSS INCOMING` : `CHAPTER ${info.chapter} — ENGAGE`,
          w / 2,
          h / 2 + 26
        )
        ctx.shadowBlur = 0
        ctx.globalAlpha = 1
      }

      if ((state.combo || 0) > 2) {
        ctx.fillStyle = 'rgba(255, 230, 109, 0.95)'
        ctx.font = 'bold 22px Orbitron, sans-serif'
        ctx.textAlign = 'left'
        ctx.fillText(`COMBO x${state.combo}`, 16, 34)
      }

      ctx.restore()
      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [gameStateRef, active])

  return (
    <canvas
      ref={canvasRef}
      width={GAME_W}
      height={GAME_H}
      className="gd-canvas"
      aria-label="Galaxy Defender game canvas"
    />
  )
}

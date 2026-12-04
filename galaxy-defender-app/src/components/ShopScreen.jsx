import React from 'react'
import { PLANES, UPGRADES, upgradeCost } from '../game/config.js'

export default function ShopScreen({ save, onBuyPlane, onSelectPlane, onBuyUpgrade, onBack }) {
  return (
    <div className="gd-overlay gd-shop-overlay">
      <div className="gd-panel gd-shop-panel">
        <div className="gd-shop-head">
          <div>
            <p className="gd-kicker">HANGAR</p>
            <h2 className="gd-panel-title gd-panel-title-sm">SHOP</h2>
          </div>
          <span className="gd-chip gd-chip-gold">◈ {save.coins.toLocaleString()}</span>
        </div>

        <div className="gd-shop-body">
          <h3 className="gd-shop-h">SHIPS</h3>
          <div className="gd-plane-grid">
            {PLANES.map((p) => {
              const owned = save.unlockedPlanes.includes(p.id)
              const selected = save.selectedPlane === p.id
              return (
                <div
                  key={p.id}
                  className={`gd-plane-card ${selected ? 'selected' : ''} ${owned ? '' : 'locked'}`}
                >
                  <div className="gd-plane-top">
                    <span className="gd-plane-name" style={{ color: p.color }}>{p.name}</span>
                    {selected && <span className="gd-tag">EQUIPPED</span>}
                    {!owned && <span className="gd-tag gd-tag-lock">LOCKED</span>}
                  </div>
                  <p className="gd-plane-desc">{p.desc}</p>
                  <div className="gd-plane-stats">
                    <span>DMG {p.damage}</span>
                    <span>RATE {(1 / p.fireRate).toFixed(1)}/s</span>
                    <span>HULL {p.maxHp}</span>
                    <span>SPD {p.speed}</span>
                  </div>
                  {owned ? (
                    <button
                      className="gd-btn gd-btn-small"
                      disabled={selected}
                      onClick={() => onSelectPlane(p.id)}
                    >
                      {selected ? 'EQUIPPED' : 'EQUIP'}
                    </button>
                  ) : (
                    <button
                      className="gd-btn gd-btn-small gd-btn-primary"
                      disabled={save.coins < p.cost}
                      onClick={() => onBuyPlane(p.id)}
                    >
                      BUY ◈ {p.cost}
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          <h3 className="gd-shop-h">UPGRADES</h3>
          <div className="gd-upgrade-list">
            {UPGRADES.map((u) => {
              const lvl = save.upgrades[u.id] || 0
              const maxed = lvl >= u.max
              const cost = upgradeCost(u, lvl)
              return (
                <div key={u.id} className="gd-upgrade-row">
                  <div className="gd-upgrade-info">
                    <span className="gd-upgrade-name">{u.name}</span>
                    <span className="gd-upgrade-stat">{u.stat}</span>
                  </div>
                  <div className="gd-upgrade-pips">
                    {Array.from({ length: u.max }).map((_, i) => (
                      <i key={i} className={i < lvl ? 'on' : ''} />
                    ))}
                  </div>
                  <button
                    className="gd-btn gd-btn-small"
                    disabled={maxed || save.coins < cost}
                    onClick={() => onBuyUpgrade(u.id)}
                  >
                    {maxed ? 'MAX' : `◈ ${cost}`}
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        <button className="gd-btn gd-btn-primary gd-shop-back" onClick={onBack}>
          BACK
        </button>
      </div>
    </div>
  )
}

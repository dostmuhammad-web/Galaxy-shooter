# Galaxy Defender

Neon arcade space shooter built with **React (hooks)**, **HTML5 Canvas**, **requestAnimationFrame**, and **plain CSS**.

## Run
```bash
cd galaxy-defender-app
npm install
npm run dev
```

Build:
```bash
npm run build
npm run preview
```

## Controls
- Desktop: `← / A`, `→ / D` move, `Space` fire, `B` bomb, `Shift` slow-motion, `P / Esc` pause
- Mobile: on-screen controls, plus the pause button in the top-right corner

## Structure
- **700 levels** total, grouped into **100 chapters of 7 stages**.
- Every **stage 7 is a boss** with multiple attack patterns and an enrage phase.
- Clearing a stage awards coins; clearing a stage gives a bonus (larger on boss stages).

## Enemies
Six enemy types unlock as levels rise — drones, scouts, shooters, tanks, kamikazes and snipers — each with its own movement and firing behaviour.

## Progression & shop
- Coins and progress are saved in `localStorage` (`gd_save_v2`).
- The shop sells **6 ships** (speed, fire rate, damage, hull) and **5 upgrade tracks** (damage, fire rate, hull, magnet, shield core).

## Extra features
1. HP / hull system with shields
2. Smart bomb that clears enemy fire and damages everything
3. Slow-motion ability
4. Six enemy behaviours
5. Bosses with attack phases (fan, aimed, radial)
6. Powerup magnet (upgrade)
7. Persistent ship + upgrade shop

## Files
- `src/game/config.js` — ships, upgrades, enemy types, level scaling
- `src/game/save.js` — persistent save data
- `src/game/gameEngine.js` — game loop, physics, spawning, combat
- `src/components/GameCanvas.jsx` — Canvas 2D rendering
- `src/App.jsx` — screen flow (menu, play, clear, game over, shop, pause)

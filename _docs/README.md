# EVIL BEES: AR INVASION

An Augmented Reality (AR) first-person arcade shooter built with **React + Vite**, **Three.js / React Three Fiber**, **Tailwind CSS**, **Framer Motion**, and a **Web Audio API** procedural synthesizer.

## Features

- **AR Camera & Spatial Modes (`src/hooks/useARCamera.js`)**
  - Requests rear-facing camera (`facingMode: { ideal: 'environment' }`) via `getUserMedia()`.
  - Detects WebXR `immersive-ar` session capability and clearly distinguishes between `WEBXR SPATIAL AR`, `LIVE CAMERA AR`, and `HOLO-GRID SIM AR`.
  - Automatically falls back to a 3D Cyber-Grid AR Simulation when camera permission is denied, unavailable, or interrupted.
- **4 Distinct 3D Evil Bee Enemies (`src/components/BeeModel3D.jsx`, `src/constants/gameData.js`)**
  - **Worker Drone:** Fast, erratic flyers that attack in groups.
  - **Goliath Hornet (Giant Bee):** Heavily armored tank requiring sustained hits.
  - **Volatile Stinger (Explosive Bee):** Detonates on defeat, dealing splash damage to nearby bees.
  - **Empress Vespira (Boss Queen):** Massive royal bee with a dedicated HUD health bar, crown, and periodic minion summons.
- **5 Unlockable Sci-Fi Weapons & Shootable Power-Up Crates**
  - **Bug Blaster MK-I:** Infinite-ammo plasma rifle.
  - **Hyperion Rail Laser:** High-damage precision beam with thermal heat & cooldown gauge.
  - **Cryo-Stasis Cannon (Freeze Cannon):** Slows hit and nearby bees by 65%.
  - **Tesla Arc Caster (Electric Blaster):** Chains lightning across up to 4 clustered bees.
  - **Nova Hive Nuke (Mega Bomb):** Screen-wide shockwave that clears swarms.
  - **Power-Up Crates:** Shoot floating 3D octahedron crates in the arena for *Rapid Fire (2x)*, *Shield (+50)*, *Health (+35)*, *Bonus Score (+500)*, and *Max Ammo*.
- **4 Game Modes**
  - **Survival Protocol**, **Time Blitz (90s)**, **Queen Hive Assault (Boss Battle)**, and **Holo-Sim Practice (Invincible)**.

---

## Setup & Commands

```bash
# 1. Install dependencies
npm install

# 2. Start local development server (exposed on --host for mobile testing)
npm run dev

# 3. Build for production
npm run build

# 4. Preview production build
npm run preview
```

> **Note for Mobile Camera Testing:** Mobile browsers require a secure context (`https://` or `localhost`) to grant `navigator.mediaDevices.getUserMedia` camera access.

---

## Testing Checklist

- [ ] **Camera Permissions & Fallback:** Test granting rear camera access (`LIVE CAMERA AR`) as well as denying permission or clicking *Play in 3D Holo-Simulated AR* (`HOLO-GRID SIM AR`).
- [ ] **Aiming & Gyroscope:** Drag on screen to pan 3D camera yaw/pitch, click **CENTER** to reset view, and test **GYRO ON/OFF** on mobile devices.
- [ ] **Shooting & Hit Detection:** Aim the center reticle at bees and tap **FIRE** (or press `Spacebar` on desktop). Verify critical hits (bullseye), hit markers, muzzle flashes, and floating score popups.
- [ ] **Weapons & Power-Ups:** Switch between all 5 weapons in the bottom dock (or keys `1`-`5`), test reloading (`R`), and shoot floating Power-Up Crates.
- [ ] **Performance & Tab Visibility:** Switch browser tabs during active combat and verify the game automatically pauses and silences spatial buzzing.

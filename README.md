# EVIL BEES: AR INVASION

**How to Play**

Evil Bees: AR Invasion is an augmented-reality first-person arcade shooter. Cybernetically mutated bees swarm out of dimensional rifts, and it is your job to track them with your device's camera (or the built-in 3D Holo-Grid simulator) and wipe out the hive with a growing arsenal of sci-fi weapons.

---

## Quick Start

```bash
# Install dependencies
npm install

# Start the dev server (http://localhost:5173, also exposed on your local network)
npm run dev

# Build for production and preview the build
npm run build
npm run preview
```

- **Recommended:** play on a phone or tablet for live rear-camera AR and gyroscope aiming.
- **Desktop works too:** the game automatically uses the 3D Holo-Grid AR Simulator, and you can play entirely with mouse drag + keyboard.
- Camera and motion-sensor access require a secure context (`https://` or `localhost`). When testing on a phone over your local network, serve the app over HTTPS or use a tunnel if the browser blocks camera access.

---

## Step-by-Step: From Title Screen to Battle

1. **Deploy** - Press **DEPLOY TO AR BATTLE** on the title screen (or **HOW TO PLAY** for the in-game briefing).
2. **Pick a mode and starting weapon** - Choose a combat mode and your primary starting weapon. Do not worry: all five weapons remain available during the match from the weapon dock.
3. **Launch AR** - Press **INITIALIZE AR CAMERA & LAUNCH**.
   - **ENABLE LIVE AR CAMERA** grants rear-camera access and overlays the 3D swarm on your real surroundings.
   - **PLAY IN 3D HOLO-SIMULATED AR** skips the camera and drops you into the neon Cyber-Grid arena (always works, including on desktop). If camera access is denied or unavailable, the game falls back to this mode automatically.
   - Allow motion/orientation access if your browser asks, so gyroscope aiming can work.
4. **Wait for the countdown** - Once the 3-2-1 finishes, the first swarm spawns. Move your view to find the bees and open fire.

---

## Controls

### Touch and Mouse

| Action | How |
|---|---|
| **Aim / look around** | Drag anywhere on the battlefield. The center reticle is where you shoot. |
| **Fire** | Tap the large **FIRE** button in the bottom-right corner. |
| **Reload** | Tap **RELOAD** next to the ammo readout (non-infinite weapons only). |
| **Switch weapons** | Tap a weapon in the bottom dock. |
| **Recenter aim** | Tap **CENTER** in the top-right. |
| **Gyroscope aiming** | Tap **GYRO ON / GYRO OFF** in the top-right (only shown if your device supports it). Tilt and rotate your phone to aim. |
| **Mute / Pause** | Use the speaker and pause buttons in the top-right. |

### Keyboard (Desktop)

| Key | Action |
|---|---|
| `Space` | Fire |
| `R` | Reload |
| `1` | Bug Blaster MK-I |
| `2` | Hyperion Rail Laser |
| `3` | Cryo-Stasis Cannon |
| `4` | Tesla Arc Caster |
| `5` | Nova Hive Nuke (Mega Bomb) |
| `P` or `Esc` | Pause |

The game also pauses automatically if you switch away from the browser tab.

---

## Weapons

| # | Weapon | Damage | Ammo | Fire Rate | Special |
|---|---|---|---|---|---|
| 1 | **Bug Blaster MK-I** | 28 | Infinite | Fast (0.19 s) | Unlimited ammo, reliable pulse rifle. Great default and fallback. |
| 2 | **Hyperion Rail Laser** | 90 | 12 rounds | Slow (0.52 s) | Pinpoint accuracy and high crit damage. Each shot builds **heat**; at 100% the laser overheats and must cool down (or reload). |
| 3 | **Cryo-Stasis Cannon** | 34 | 18 rounds | Medium (0.36 s) | Chills the target and nearby bees, slowing them by 65% for 4.5 seconds. Excellent against bosses and swarms. |
| 4 | **Tesla Arc Caster** | 42 | 20 rounds | Medium (0.32 s) | Lightning arcs from the target to up to 3 more nearby bees (26 damage each). Shreds clustered swarms. |
| 5 | **Nova Hive Nuke (Mega Bomb)** | 260 | 3 charges | Very slow (1.1 s) | Detonates a screen-wide shockwave that damages every active bee (320 to a boss). Reloads like other weapons (2.4 s). Use it to save yourself or clear a wave. |

**Reload tips**

- Reloading refills the current weapon's magazine to full (non-infinite weapons only; the Mega Bomb reload takes 2.4 seconds).
- The Bug Blaster never needs reloading.
- If you try to fire an empty weapon it reloads automatically.
- Reloading the Rail Laser also resets its heat.
- Every non-infinite weapon, including the Mega Bomb, is refilled by the **Max Ammo** power-up, which also grants +1 extra Mega Bomb charge (up to 5).

---

## Power-Up Crates

Floating, rotating **octahedron crates** (color-coded by the power-up inside) appear in the arena. **Shoot a crate** with any weapon to grab its power-up. Crates spawn periodically (every 14 seconds, at most two at a time) and can also drop from defeated bees (22% chance, guaranteed from the Boss Queen).

| Power-Up | Effect |
|---|---|
| **Overclock Rapid Fire** | Doubles your fire rate and prevents Rail Laser heat build-up for 7.5 seconds. |
| **Aegis Nano-Shield** | Restores +50 shield (up to 100). |
| **Med-Gel Injector** | Repairs +35 HP (up to 100). |
| **Royal Jelly Data Core** | Instantly awards 500 score multiplied by your current combo, and raises your combo by 1. |
| **Max Ammo & Mega Cell** | Refills every weapon magazine and adds +1 Mega Bomb charge. |

---

## Enemies

| Enemy | Threat | What to Know |
|---|---|---|
| **Worker Drone** (yellow) | 35 HP, 8 damage | Fast and erratic; attacks in groups. |
| **Goliath Hornet** (orange) | 150 HP, 18 damage | Heavily armored tank. Sustained fire or heavy weapons bring it down. |
| **Volatile Stinger** (red) | 45 HP, 26 damage | Unstable. It **explodes on defeat**, damaging nearby bees, and it detonates on contact with you. Shoot it while it is still far away, or pop it next to a swarm for a chain blast. |
| **Empress Vespira, the Boss Queen** (purple) | 1100+ HP, 24 damage | Colossal boss with a dedicated health bar at the top of the screen. She summons extra Worker and Explosive bees every few seconds, and always drops a power-up crate. |

Bees approach from a distance and strafe around you. When a bee reaches its strike distance it attacks on a timer. **Shield absorbs damage first, then HP.** When HP reaches 0, it is game over (except in Practice mode, where you are invincible).

The **Swarm Radar** in the bottom-left shows nearby bees as colored blips so you can track flankers. The **CENTER** button resets your aim if you get turned around.

---

## Game Modes

| Mode | Timer | Rules |
|---|---|---|
| **Survival Protocol** (Recommended) | None | Survive escalating waves against a 100 HP / 50 shield suit. Every 3rd wave includes Empress Vespira. Clear Wave 6 to win, then optionally continue into endless Overdrive waves. |
| **Time Blitz (90s)** | 90 seconds | Score as many kills and combos as possible before time runs out. The game ends in victory when the clock hits zero. |
| **Queen Hive Assault** | None | A short, extreme boss-focused gauntlet: the Queen arrives immediately with Giant guards, workers, and Explosive bees. Clear all 3 waves to win. |
| **Holo-Sim Practice** | None | Invincible target range with rapid power-up drops. Experiment with all five weapons and calibrate touch or gyroscope aiming. Not available as a win/lose score chase. |

---

## Scoring, Combos, and Critical Hits

- **Score** comes from defeating bees (Worker 100, Goliath 300, Volatile 220, Boss Queen 2500), multiplied by your current **combo**.
- **Combos** rise every time you defeat any bee, up to **x10**. Any successful hit keeps the combo timer alive; the combo resets to x1 after about 4 seconds without a hit or whenever you take damage.
- **Critical hits:** keeping a bee dead-center in your reticle triggers a bullseye crit, dealing **1.5x damage** and **1.5x score** if it finishes the bee off. A red hit marker means a crit; amber means a normal hit.
- The results screen reports final score, waves reached, kills, boss queens defeated, max combo, and targeting accuracy.

### Tips for Surviving the Swarm

- Keep the target near the center dot of the reticle. Constantly drag to re-center rather than chasing bees at the edges of the screen.
- **Cryo-Stasis** first, then **Rail Laser** headshots or **Arc Caster** chains is a strong combo against bosses and clumps.
- Use the **Mega Bomb** when a boss summon or a wave is about to overwhelm you, or to clear several Volatile Stingers at once.
- Shoot crates eagerly. Rapid Fire + Rail Laser and extra shield are often the difference between a new high score and a game over.
- On mobile, try **GYRO ON** for natural aiming and use **CENTER** whenever you change position.

---

## Pause and Results

- The pause menu lets you **Resume Combat**, **Restart Wave 1**, or **Exit to Main Menu**.
- After a victory or a game over you can **Play Again**, return to the **Main Menu**, or (after winning a non-timed mode) choose **Continue Endless Overdrive Waves**.

---

## Troubleshooting

- **Camera prompt never appears / camera unavailable:** the browser requires HTTPS or `localhost`. You can still play by choosing **PLAY IN 3D HOLO-SIMULATED AR**.
- **No gyro button:** your browser or device does not report device orientation. Drag-to-aim works everywhere.
- **Gyroscope permission denied:** enable motion/sensor access for your browser in system settings, then reload.
- **Audio is silent:** tap once on the screen first (mobile browsers require a user gesture before audio starts), then check the speaker button in the top-right.
- **The game pauses by itself:** it auto-pauses when the tab becomes hidden. Tap **Resume Combat** to continue.

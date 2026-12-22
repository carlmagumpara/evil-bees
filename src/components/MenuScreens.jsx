import React from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  Crosshair,
  ShieldAlert,
  Sparkles,
  Play,
  HelpCircle,
  Zap,
  Snowflake,
  Bomb,
  Trophy,
  RotateCcw,
  Home,
  CheckCircle2,
  Smartphone,
  Video,
  Cpu
} from 'lucide-react';
import { GAME_MODES, WEAPONS, BEE_TYPES } from '../constants/gameData';
import { CAMERA_STATUS } from '../hooks/useARCamera';

export function TitleScreen({ onStartSetup, onOpenTutorial }) {
  return (
    <div className="fixed inset-0 z-30 overflow-y-auto overscroll-contain touch-pan-y p-4 sm:p-6 flex flex-col">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-xl w-full m-auto hud-glass rounded-3xl p-6 sm:p-9 border-2 border-amber-400/40 shadow-[0_0_60px_rgba(245,158,11,0.22)] text-center"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 text-xs font-extrabold tracking-widest uppercase mb-4">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          AUGMENTED REALITY FIRST-PERSON SHOOTER
        </div>

        <h1 className="font-display text-4xl sm:text-6xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 via-amber-400 to-red-500 drop-shadow-sm">
          EVIL BEES
        </h1>
        <p className="font-display text-lg sm:text-2xl font-bold tracking-[0.22em] text-cyan-300 mt-1">
          AR INVASION
        </p>

        <p className="mt-4 text-sm sm:text-base text-zinc-300 leading-relaxed">
          Turn your real-world surroundings into a sci-fi battlefield! Cybernetically mutated hornets
          and Empress Vespira are swarming through dimensional rifts. Aim with your phone, lock on,
          and obliterate the hive.
        </p>

        {/* Enemy Threat Preview Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-6 text-left">
          {Object.values(BEE_TYPES).map((bee) => (
            <div
              key={bee.id}
              className="rounded-xl bg-zinc-900/80 border border-zinc-700/80 p-2.5 flex flex-col justify-between"
            >
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: bee.bodyColor }}
                />
                <span className="text-xs font-extrabold text-white truncate">{bee.name}</span>
              </div>
              <span className="text-[11px] text-zinc-400 mt-1 line-clamp-2">{bee.description}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={onStartSetup}
            className="w-full sm:w-auto flex-1 py-4 px-7 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-500 text-zinc-950 font-display font-black text-base sm:text-lg tracking-wider shadow-[0_0_25px_rgba(250,204,21,0.45)] hover:brightness-110 active:scale-98 transition flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5 fill-current" />
            DEPLOY TO AR BATTLE
          </button>

          <button
            type="button"
            onClick={onOpenTutorial}
            className="w-full sm:w-auto py-4 px-5 rounded-2xl bg-zinc-900/90 hover:bg-zinc-800 text-amber-300 font-display font-bold text-sm border border-amber-400/30 transition flex items-center justify-center gap-2"
          >
            <HelpCircle className="w-5 h-5" />
            HOW TO PLAY
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export function TutorialModal({ onContinue, onBack }) {
  const steps = [
    {
      icon: Camera,
      title: '1. Live AR Camera & Spatial Fallback',
      desc: 'Grant rear-camera permission so Evil Bees spawn directly over your room. On desktops or if permission is denied, our Cyber-Grid 3D AR Simulator activates seamlessly.'
    },
    {
      icon: Smartphone,
      title: '2. Aim by Moving or Dragging',
      desc: 'Pan your view by dragging anywhere on the screen or toggle the GYRO button in the top-right to aim by physically tilting and rotating your phone.'
    },
    {
      icon: Crosshair,
      title: '3. Lock On & Fire',
      desc: 'Align the center sci-fi crosshair over incoming bees and tap the large FIRE button (or Spacebar on desktop). Shoot floating Octahedron Crates to grab instant Power-Ups!'
    },
    {
      icon: Zap,
      title: '4. Switch Between 5 Sci-Fi Weapons',
      desc: 'Use the Bug Blaster (∞ ammo), Rail Laser (high crit), Cryo-Cannon (slows swarms), Tesla Arc Caster (chain lightning), or Nova Mega Bomb (screen wipe).'
    }
  ];

  return (
    <div className="fixed inset-0 z-30 overflow-y-auto overscroll-contain touch-pan-y p-4 sm:p-6 flex flex-col">
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl w-full m-auto hud-glass rounded-3xl p-6 sm:p-8 border border-cyan-400/40"
      >
        <div className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">
          TACTICAL BRIEFING
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-black text-white mt-1">
          HOW TO EXTERMINATE THE SWARM
        </h2>

        <div className="space-y-3.5 my-5">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <div
                key={i}
                className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-zinc-900/80 border border-zinc-800"
              >
                <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30 shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm sm:text-base text-white">
                    {s.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300 mt-0.5 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-3 rounded-xl bg-zinc-900 text-zinc-300 font-bold text-sm border border-zinc-700"
          >
            BACK
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-zinc-950 font-display font-black text-sm sm:text-base tracking-wider"
          >
            SELECT MODE & LOADOUT →
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export function LoadoutScreen({
  selectedModeId,
  onSelectMode,
  selectedWeaponId,
  onSelectWeapon,
  onProceedToAR,
  onBack
}) {
  return (
    <div className="fixed inset-0 z-30 overflow-y-auto overscroll-contain touch-pan-y p-4 sm:p-6 flex flex-col">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl w-full m-auto hud-glass rounded-3xl p-5 sm:p-7 border border-amber-400/35"
      >
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-400">
              MISSION CONFIGURATION
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-black text-white">
              CHOOSE GAME MODE & STARTING WEAPON
            </h2>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-bold text-zinc-300"
          >
            ← TITLE
          </button>
        </div>

        {/* Game Modes Grid */}
        <div className="mb-5">
          <div className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
            1. Select Combat Mode
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {Object.values(GAME_MODES).map((mode) => {
              const active = selectedModeId === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onSelectMode(mode.id)}
                  className={`text-left p-3.5 rounded-2xl border transition flex flex-col justify-between ${
                    active
                      ? 'bg-amber-500/20 border-amber-400 shadow-lg'
                      : 'bg-zinc-900/75 border-zinc-800 hover:border-zinc-600'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-black text-sm sm:text-base text-white">
                        {mode.name}
                      </span>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-zinc-950/90 text-amber-300 border border-amber-400/30">
                        {mode.badge}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 mt-1 leading-relaxed">{mode.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Starting Weapon Selection (All 5 remain switchable mid-match!) */}
        <div className="mb-6">
          <div className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
            2. Select Primary Starting Weapon (All 5 Weapons Accessible in HUD)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {Object.values(WEAPONS).map((w) => {
              const active = selectedWeaponId === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onSelectWeapon(w.id)}
                  className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                    active
                      ? 'bg-cyan-500/20 border-cyan-400 text-white'
                      : 'bg-zinc-900/75 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <div>
                    <div className="font-display font-bold text-xs" style={{ color: w.color }}>
                      {w.shortName}
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5 line-clamp-2">
                      {w.special}
                    </div>
                  </div>
                  <div className="mt-2 text-[10px] font-bold text-zinc-200">
                    DMG: {w.damage} • {w.maxAmmo === Infinity ? '∞ AMMO' : `${w.maxAmmo} RDS`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onProceedToAR}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-500 text-zinc-950 font-display font-black text-base sm:text-lg tracking-wider shadow-lg hover:brightness-110 transition flex items-center justify-center gap-2"
        >
          <Camera className="w-5 h-5" />
          INITIALIZE AR CAMERA & LAUNCH
        </button>
      </motion.div>
    </div>
  );
}

export function CameraPermissionModal({
  cameraStatus,
  cameraError,
  webXRSupported,
  onRequestCamera,
  onStartSimulatedAR,
  onBack
}) {
  const isRequesting = cameraStatus === CAMERA_STATUS.REQUESTING;

  return (
    <div className="fixed inset-0 z-30 overflow-y-auto overscroll-contain touch-pan-y p-4 sm:p-6 flex flex-col">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-lg w-full m-auto hud-glass rounded-3xl p-6 sm:p-8 border border-amber-400/40 text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center mx-auto mb-4 text-amber-300">
          <Video className="w-8 h-8" />
        </div>

        <h2 className="font-display text-2xl font-black text-white">
          AR CAMERA CALIBRATION
        </h2>

        <p className="text-xs sm:text-sm text-zinc-300 mt-2 leading-relaxed">
          To project Evil Bees onto your real-world environment, allow access to your device&apos;s
          rear-facing camera. Your camera stream stays 100% on-device and is never recorded.
        </p>

        <div className="mt-4 p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 text-left text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">WebXR Spatial Tracking:</span>
            <span className={webXRSupported ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
              {webXRSupported ? 'Supported on Device' : 'Camera Overlay + 3D World Anchors'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Fallback Mode:</span>
            <span className="text-cyan-300 font-bold">3D Cyber-Grid AR Simulator Ready</span>
          </div>
        </div>

        {cameraError && (
          <div className="mt-4 p-3.5 rounded-2xl bg-red-950/80 border border-red-500/60 text-left text-xs text-red-200 flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-red-300 mb-0.5">Camera Notice</div>
              {cameraError}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2.5 mt-6">
          <button
            type="button"
            disabled={isRequesting}
            onClick={onRequestCamera}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 disabled:opacity-50 text-zinc-950 font-display font-black text-sm sm:text-base tracking-wider flex items-center justify-center gap-2 shadow-lg"
          >
            <Camera className="w-5 h-5" />
            {isRequesting ? 'REQUESTING REAR CAMERA...' : 'ENABLE LIVE AR CAMERA'}
          </button>

          <button
            type="button"
            onClick={onStartSimulatedAR}
            className="w-full py-3.5 px-6 rounded-2xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 font-display font-bold text-xs sm:text-sm tracking-wider flex items-center justify-center gap-2 transition"
          >
            <Cpu className="w-4 h-4" />
            PLAY IN 3D HOLO-SIMULATED AR (NO CAMERA NEEDED)
          </button>

          <button
            type="button"
            onClick={onBack}
            className="mt-1 text-xs font-bold text-zinc-400 hover:text-zinc-200 py-1.5"
          >
            ← Back to Mode & Weapon Loadout
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export function CountdownOverlay({ count, modeName, wave }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center bg-black/35 backdrop-blur-[2px]">
      <div className="text-xs sm:text-sm font-display font-bold uppercase tracking-[0.25em] text-amber-300 mb-2">
        {modeName} • WAVE #{wave}
      </div>
      <motion.div
        key={count}
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1.15, opacity: 1 }}
        exit={{ scale: 1.6, opacity: 0 }}
        transition={{ duration: 0.45 }}
        className="font-display text-7xl sm:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-amber-400 to-red-500 drop-shadow-[0_0_35px_rgba(250,204,21,0.75)]"
      >
        {count > 0 ? count : 'SWARM INCOMING!'}
      </motion.div>
    </div>
  );
}

export function PauseModal({ onResume, onRestart, onExitToMenu, arTrackingMode }) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="max-w-sm w-full hud-glass rounded-3xl p-6 text-center border border-amber-400/40"
      >
        <div className="text-xs font-bold uppercase tracking-widest text-amber-400">
          SYSTEM PAUSED
        </div>
        <h2 className="font-display text-2xl font-black text-white mt-1">MISSION ON HOLD</h2>
        <p className="text-xs text-zinc-400 mt-1">
          Active Display: {arTrackingMode === 'HOLO_SIM_AR' ? '3D Cyber-Grid AR Sim' : 'Live Rear Camera AR'}
        </p>

        <div className="flex flex-col gap-2.5 mt-6">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-zinc-950 font-display font-black text-sm tracking-wider"
          >
            RESUME COMBAT
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-display font-bold text-sm border border-zinc-700 flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> RESTART WAVE 1
          </button>
          <button
            type="button"
            onClick={onExitToMenu}
            className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-red-950/60 text-red-300 font-display font-bold text-sm border border-red-500/30 flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" /> EXIT TO MAIN MENU
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export function ResultScreen({ isVictory, stats, onRestart, onContinueEndless, onExitToMenu }) {
  const accuracy =
    stats.shotsFired > 0 ? Math.round((stats.shotsHit / stats.shotsFired) * 100) : 0;

  return (
    <div className="fixed inset-0 z-30 overflow-y-auto overscroll-contain touch-pan-y p-4 sm:p-6 flex flex-col bg-black/75 backdrop-blur-md">
      <motion.div
        initial={{ y: 25, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className={`max-w-md w-full m-auto hud-glass rounded-3xl p-6 sm:p-8 text-center border-2 ${
          isVictory ? 'border-emerald-400/60' : 'border-red-500/60'
        }`}
      >
        <div className="w-16 h-16 rounded-2xl mx-auto mb-3 flex items-center justify-center bg-zinc-900 border border-zinc-700">
          {isVictory ? (
            <Trophy className="w-9 h-9 text-yellow-400" />
          ) : (
            <ShieldAlert className="w-9 h-9 text-red-500" />
          )}
        </div>

        <div
          className={`text-xs font-extrabold uppercase tracking-widest ${
            isVictory ? 'text-emerald-400' : 'text-red-400'
          }`}
        >
          {isVictory ? 'QUEEN HIVE ELIMINATED' : 'SUIT INTEGRITY DEPLETED'}
        </div>

        <h2 className="font-display text-3xl sm:text-4xl font-black text-white mt-1">
          {isVictory ? 'VICTORY!' : 'GAME OVER'}
        </h2>

        <div className="my-5 p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-2.5 text-sm">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
            <span className="text-zinc-400">Final Score</span>
            <span className="font-display text-xl font-black text-amber-400">
              {stats.score.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Waves Reached</span>
            <span className="font-display font-bold text-white">Wave #{stats.wave}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Evil Bees Eliminated</span>
            <span className="font-display font-bold text-emerald-400">{stats.kills}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Boss Queens Defeated</span>
            <span className="font-display font-bold text-purple-400">{stats.bossesDefeated}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Max Combo Streak</span>
            <span className="font-display font-bold text-yellow-300">x{stats.maxCombo}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Targeting Accuracy</span>
            <span className="font-display font-bold text-cyan-300">
              {accuracy}% ({stats.shotsHit}/{stats.shotsFired})
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          {isVictory && onContinueEndless && (
            <button
              type="button"
              onClick={onContinueEndless}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 text-zinc-950 font-display font-black text-sm tracking-wider flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" /> CONTINUE ENDLESS OVERDRIVE WAVES
            </button>
          )}

          <button
            type="button"
            onClick={onRestart}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-zinc-950 font-display font-black text-sm tracking-wider flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> PLAY AGAIN
          </button>

          <button
            type="button"
            onClick={onExitToMenu}
            className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-display font-bold text-sm border border-zinc-700 flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" /> MAIN MENU
          </button>
        </div>
      </motion.div>
    </div>
  );
}

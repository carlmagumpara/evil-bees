import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Crosshair,
  Zap,
  Snowflake,
  Sparkles,
  Bomb,
  Shield,
  Heart,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Compass,
  Flame,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { WEAPONS } from '../constants/gameData';

const WEAPON_ICONS = {
  BUG_BLASTER: Crosshair,
  LASER_GUN: Zap,
  FREEZE_CANNON: Snowflake,
  ELECTRIC_BLASTER: Sparkles,
  MEGA_BOMB: Bomb
};

export function GameHUD({
  hudState,
  selectedWeaponId,
  onSelectWeapon,
  onFire,
  onReload,
  onPause,
  onRecenterAim,
  gyroEnabled,
  gyroSupported,
  onToggleGyro,
  isMuted,
  onToggleMute,
  arTrackingMode,
  bossBee,
  floatingPopups,
  hitMarker,
  muzzleFlash
}) {
  const currentWeapon = WEAPONS[selectedWeaponId] || WEAPONS.BUG_BLASTER;
  const currentAmmo = hudState.ammoByWeapon[selectedWeaponId];
  const isInfiniteAmmo = currentWeapon.maxAmmo === Infinity;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5 overflow-hidden">
      {/* Screen Damage Red Flash */}
      <AnimatePresence>
        {hudState.damageFlash && (
          <motion.div
            initial={{ opacity: 0.75 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="pointer-events-none fixed inset-0 z-10 bg- radial from-transparent via-red-600/25 to-red-600/65 border-4 border-red-500/80"
          />
        )}
      </AnimatePresence>

      {/* Mega Bomb Shockwave Flash */}
      <AnimatePresence>
        {hudState.nukeFlash && (
          <motion.div
            initial={{ opacity: 0.9 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="pointer-events-none fixed inset-0 z-10 bg-amber-300"
          />
        )}
      </AnimatePresence>

      {/* TOP BAR: Health, Shield, Wave/Timer, Score, Controls */}
      <div className="flex flex-wrap items-start justify-between gap-2 z-20">
        {/* Left: Player Vital Bars + AR Status Pill */}
        <div className="hud-glass rounded-2xl p-2.5 sm:p-3 min-w-[175px] sm:min-w-[220px] shadow-lg">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              {arTrackingMode === 'SPATIAL_WEBXR'
                ? 'WEBXR SPATIAL AR'
                : arTrackingMode === 'CAMERA_OVERLAY_AR'
                ? 'LIVE CAMERA AR'
                : 'HOLO-GRID SIM AR'}
            </span>
            {hudState.rapidFireActive && (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-yellow-400 text-zinc-950 animate-pulse">
                <Flame className="w-3 h-3" /> 2X FIRE
              </span>
            )}
          </div>

          {/* Health Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1 text-red-400">
                <Heart className="w-3.5 h-3.5 fill-red-500 text-red-500" /> HP
              </span>
              <span className="text-white font-display">
                {hudState.modeId === 'PRACTICE' ? '∞ INVINCIBLE' : `${Math.ceil(hudState.health)} / 100`}
              </span>
            </div>
            <div className="w-full h-2.5 bg-zinc-900/90 rounded-full overflow-hidden border border-zinc-700/70">
              <div
                className="h-full bg-gradient-to-r from-red-600 via-rose-500 to-amber-400 transition-all duration-200"
                style={{ width: `${Math.max(0, Math.min(100, hudState.health))}%` }}
              />
            </div>

            {/* Shield Bar */}
            <div className="flex items-center justify-between text-xs font-bold pt-0.5">
              <span className="flex items-center gap-1 text-cyan-400">
                <Shield className="w-3.5 h-3.5 fill-cyan-500/40 text-cyan-400" /> SHIELD
              </span>
              <span className="text-cyan-200 font-display">{Math.ceil(hudState.shield)} / 100</span>
            </div>
            <div className="w-full h-2 bg-zinc-900/90 rounded-full overflow-hidden border border-cyan-900/60">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-sky-300 transition-all duration-200"
                style={{ width: `${Math.max(0, Math.min(100, hudState.shield))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center Top: Wave, Remaining Bees & Timer */}
        <div className="hud-glass rounded-2xl px-3.5 py-2 text-center shadow-lg border-amber-400/35">
          <div className="flex items-center gap-3 sm:gap-5">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-zinc-400 font-semibold">
                {hudState.modeId === 'TIME_ATTACK' ? 'TIME LEFT' : 'WAVE'}
              </div>
              <div className="font-display text-lg sm:text-2xl font-black text-amber-400 leading-tight">
                {hudState.modeId === 'TIME_ATTACK'
                  ? `${Math.ceil(hudState.timeLeft)}s`
                  : `#${hudState.wave}`}
              </div>
            </div>

            <div className="h-7 w-px bg-zinc-700/80" />

            <div>
              <div className="text-[10px] uppercase tracking-widest text-zinc-400 font-semibold">
                HOSTILES
              </div>
              <div className="font-display text-lg sm:text-2xl font-black text-red-400 leading-tight">
                {hudState.remainingBees}
              </div>
            </div>

            <div className="h-7 w-px bg-zinc-700/80" />

            <div>
              <div className="text-[10px] uppercase tracking-widest text-zinc-400 font-semibold">
                SCORE
              </div>
              <div className="font-display text-lg sm:text-2xl font-black text-white leading-tight">
                {hudState.score.toLocaleString()}
              </div>
            </div>
          </div>

          {hudState.combo > 1 && (
            <div className="mt-1 text-xs font-extrabold tracking-wider text-yellow-300 animate-bounce">
              COMBO x{hudState.combo} MULTIPLIER!
            </div>
          )}
        </div>

        {/* Right Top: Quick Utility Controls (Gyro, Recenter, Audio, Pause) */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          {gyroSupported && (
            <button
              type="button"
              onClick={onToggleGyro}
              title="Toggle Gyroscope Motion Aiming"
              className={`px-2.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 border transition ${
                gyroEnabled
                  ? 'bg-cyan-500/30 border-cyan-400 text-cyan-200 shadow-cyan-500/20 shadow-md'
                  : 'hud-glass text-zinc-300 border-zinc-700 hover:border-zinc-500'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span className="hidden sm:inline">{gyroEnabled ? 'GYRO ON' : 'GYRO OFF'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onRecenterAim}
            title="Recenter Aim"
            className="hud-glass p-2 sm:px-2.5 sm:py-2 rounded-xl text-xs font-bold text-zinc-200 hover:text-amber-300 border border-zinc-700 transition flex items-center gap-1"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden md:inline">CENTER</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            className="hud-glass p-2 rounded-xl text-zinc-200 hover:text-amber-300 border border-zinc-700 transition"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            title="Pause Game"
            className="hud-glass p-2 rounded-xl text-amber-300 hover:bg-amber-500/20 border border-amber-500/40 transition"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* BOSS QUEEN HEALTH BAR OVERLAY */}
      <AnimatePresence>
        {bossBee && !bossBee.dying && (
          <motion.div
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -30, opacity: 0 }}
            className="mx-auto mt-1 w-full max-w-md hud-glass rounded-2xl px-4 py-2 border-2 border-purple-500/70 shadow-xl"
          >
            <div className="flex items-center justify-between text-xs font-extrabold tracking-wider text-purple-300 mb-1">
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-red-400 animate-pulse" />
                BOSS: EMPRESS VESPIRA (QUEEN)
              </span>
              <span className="font-display text-white">
                {Math.max(0, Math.ceil(bossBee.hp))} / {bossBee.maxHp} HP
              </span>
            </div>
            <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden border border-purple-400/50">
              <div
                className="h-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-red-500 transition-all duration-150"
                style={{ width: `${Math.max(0, Math.min(100, (bossBee.hp / bossBee.maxHp) * 100))}%` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CENTER SCREEN: Dynamic Sci-Fi Crosshair, Hit Markers, Muzzle Flash & Floating Score Popups */}
      <div className="relative flex-1 flex items-center justify-center">
        {/* Floating Mini Notifications (Critical Hits, Combos, Power-ups, Wave Banners) */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <AnimatePresence>
            {floatingPopups.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12, scale: 0.8 }}
                animate={{ opacity: 1, y: -55, scale: 1.05 }}
                exit={{ opacity: 0, y: -85, scale: 0.9 }}
                transition={{ duration: 0.75 }}
                style={{ marginLeft: `${item.offsetX || 0}px` }}
                className={`font-display font-black tracking-wider drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] ${
                  item.size === 'lg' ? 'text-xl sm:text-2xl' : 'text-sm sm:text-base'
                } ${item.colorClass || 'text-amber-300'}`}
              >
                {item.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Muzzle Flash Ring */}
        <AnimatePresence>
          {muzzleFlash && (
            <motion.div
              key={muzzleFlash.id}
              initial={{ scale: 0.6, opacity: 0.95 }}
              animate={{ scale: 1.85, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="pointer-events-none absolute w-24 h-24 rounded-full blur-sm"
              style={{
                background: `radial-gradient(circle, ${currentWeapon.beamColor} 0%, transparent 72%)`
              }}
            />
          )}
        </AnimatePresence>

        {/* Sci-Fi Reticle / Crosshair */}
        <div className="relative flex items-center justify-center">
          {/* Outer Reticle Ring */}
          <div
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 transition-transform duration-100 flex items-center justify-center"
            style={{
              borderColor: hitMarker ? '#ef4444' : `${currentWeapon.color}99`,
              transform: muzzleFlash ? 'scale(1.22)' : 'scale(1)'
            }}
          >
            {/* Crosshair Ticks */}
            <span
              className="absolute -top-2 w-0.5 h-3"
              style={{ backgroundColor: currentWeapon.color }}
            />
            <span
              className="absolute -bottom-2 w-0.5 h-3"
              style={{ backgroundColor: currentWeapon.color }}
            />
            <span
              className="absolute -left-2 h-0.5 w-3"
              style={{ backgroundColor: currentWeapon.color }}
            />
            <span
              className="absolute -right-2 h-0.5 w-3"
              style={{ backgroundColor: currentWeapon.color }}
            />

            {/* Center Dot */}
            <div
              className="w-2 h-2 rounded-full shadow-md"
              style={{ backgroundColor: hitMarker ? '#ef4444' : currentWeapon.color }}
            />
          </div>

          {/* Hit Marker X */}
          <AnimatePresence>
            {hitMarker && (
              <motion.div
                key={hitMarker.id}
                initial={{ scale: 0.7, opacity: 1 }}
                animate={{ scale: 1.35, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div
                  className={`w-10 h-10 relative ${
                    hitMarker.isCrit ? 'text-red-500' : 'text-amber-300'
                  }`}
                >
                  <span className="absolute inset-0 m-auto w-8 h-0.5 bg-current rotate-45 rounded-full" />
                  <span className="absolute inset-0 m-auto w-8 h-0.5 bg-current -rotate-45 rounded-full" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Laser Overheat / Reload Progress Pill near Crosshair */}
        {(hudState.isReloading || (selectedWeaponId === 'LASER_GUN' && hudState.laserHeat > 0)) && (
          <div className="absolute mt-28 hud-glass px-3 py-1 rounded-full text-xs font-bold tracking-wider flex items-center gap-2">
            {hudState.isReloading ? (
              <span className="text-amber-300 animate-pulse flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> RELOADING ENERGY CELL...
              </span>
            ) : (
              <div className="flex items-center gap-2">
                <span className={hudState.laserOverheated ? 'text-red-400 animate-pulse' : 'text-amber-300'}>
                  {hudState.laserOverheated ? 'OVERHEATED!' : 'HEAT'}
                </span>
                <div className="w-20 h-2 bg-zinc-900 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      hudState.laserOverheated ? 'bg-red-500' : 'bg-amber-400'
                    }`}
                    style={{ width: `${Math.min(100, hudState.laserHeat)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* BOTTOM BAR: Weapon Selector Dock, Ammo Status, Reload & Large Fire Trigger */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-2.5 z-20">
        {/* Left/Bottom: 5 Unlockable Sci-Fi Weapons Bar */}
        <div className="pointer-events-auto hud-glass rounded-2xl p-2 flex items-center justify-between sm:justify-start gap-1.5 overflow-x-auto">
          {Object.values(WEAPONS).map((weapon) => {
            const IconComponent = WEAPON_ICONS[weapon.id] || Crosshair;
            const active = selectedWeaponId === weapon.id;
            const ammoCount = hudState.ammoByWeapon[weapon.id];
            const isInf = weapon.maxAmmo === Infinity;

            return (
              <button
                key={weapon.id}
                type="button"
                onClick={() => onSelectWeapon(weapon.id)}
                className={`relative flex flex-col items-center justify-center px-2.5 py-2 rounded-xl min-w-[62px] sm:min-w-[74px] transition border ${
                  active
                    ? 'bg-amber-500/25 border-amber-400 text-white shadow-lg scale-[1.03]'
                    : 'bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <IconComponent
                  className="w-4 h-4 sm:w-5 sm:h-5 mb-0.5"
                  style={{ color: active ? weapon.color : undefined }}
                />
                <span className="text-[10px] font-bold tracking-tight truncate max-w-[66px]">
                  {weapon.shortName}
                </span>
                <span className="text-[10px] font-display font-extrabold text-amber-300">
                  {isInf ? '∞' : `${ammoCount}/${weapon.maxAmmo}`}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right/Bottom: Current Weapon Readout + Reload + Giant Arcade FIRE Button */}
        <div className="pointer-events-auto flex items-center justify-between sm:justify-end gap-3">
          {/* Weapon & Ammo Status Card */}
          <div className="hud-glass rounded-2xl px-3.5 py-2 flex items-center gap-3">
            <div>
              <div
                className="text-xs font-extrabold uppercase tracking-wider"
                style={{ color: currentWeapon.color }}
              >
                {currentWeapon.name}
              </div>
              <div className="text-[11px] text-zinc-300 hidden sm:block">{currentWeapon.special}</div>
              <div className="font-display text-sm sm:text-base font-black text-white mt-0.5">
                AMMO:{' '}
                <span className="text-amber-400">
                  {isInfiniteAmmo ? 'INFINITE' : `${currentAmmo} / ${currentWeapon.maxAmmo}`}
                </span>
              </div>
            </div>

            {!isInfiniteAmmo && (
              <button
                type="button"
                onClick={onReload}
                disabled={hudState.isReloading || currentAmmo === currentWeapon.maxAmmo}
                className="px-3 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 border border-zinc-600 text-xs font-display font-bold text-amber-300 flex items-center gap-1 transition active:scale-95"
              >
                <RefreshCw className={`w-4 h-4 ${hudState.isReloading ? 'animate-spin' : ''}`} />
                RELOAD
              </button>
            )}
          </div>

          {/* Large Mobile Arcade FIRE Button */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              onFire();
            }}
            className="relative group w-24 h-24 sm:w-28 sm:h-28 rounded-full flex flex-col items-center justify-center font-display font-black text-zinc-950 shadow-[0_0_30px_rgba(245,158,11,0.55)] active:scale-90 transition select-none border-4 border-white/80"
            style={{
              background: `radial-gradient(circle at 30% 30%, #fef08a, ${currentWeapon.color}, #dc2626)`
            }}
          >
            <Crosshair className="w-7 h-7 sm:w-8 sm:h-8 stroke-[2.5]" />
            <span className="text-xs sm:text-sm tracking-widest mt-0.5">FIRE</span>
          </button>
        </div>
      </div>
    </div>
  );
}

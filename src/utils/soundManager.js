// Procedural Web Audio API synthesizer for sci-fi weapons, spatialized bee buzzing, explosions & power-ups

class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.masterGain = null;
    this.buzzOsc = null;
    this.buzzGain = null;
    this.buzzFilter = null;
    this.buzzPanner = null;
    this.isBuzzing = false;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      this.ctx = new AudioContextClass();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.45;
      this.masterGain.connect(this.ctx.destination);
    } catch {
      // Ignore audio init failures on restricted environments
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.45, this.ctx.currentTime, 0.03);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  triggerHaptic(pattern = 18) {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore on unsupported browsers
    }
  }

  startSwarmBuzz() {
    this.init();
    if (!this.ctx || this.isBuzzing) return;

    try {
      const now = this.ctx.currentTime;
      this.buzzOsc = this.ctx.createOscillator();
      this.buzzFilter = this.ctx.createBiquadFilter();
      this.buzzGain = this.ctx.createGain();

      this.buzzOsc.type = 'sawtooth';
      this.buzzOsc.frequency.setValueAtTime(145, now);

      this.buzzFilter.type = 'bandpass';
      this.buzzFilter.frequency.setValueAtTime(340, now);
      this.buzzFilter.Q.setValueAtTime(2.5, now);

      this.buzzGain.gain.setValueAtTime(0.001, now);

      if (this.ctx.createStereoPanner) {
        this.buzzPanner = this.ctx.createStereoPanner();
        this.buzzOsc.connect(this.buzzFilter);
        this.buzzFilter.connect(this.buzzPanner);
        this.buzzPanner.connect(this.buzzGain);
      } else {
        this.buzzOsc.connect(this.buzzFilter);
        this.buzzFilter.connect(this.buzzGain);
      }

      this.buzzGain.connect(this.masterGain);
      this.buzzOsc.start(now);
      this.isBuzzing = true;
    } catch {
      this.isBuzzing = false;
    }
  }

  updateSwarmBuzz(activeBeesCount, closestDistance = 12, panX = 0, hasBoss = false) {
    if (!this.ctx || !this.isBuzzing || !this.buzzGain || !this.buzzOsc) return;
    const now = this.ctx.currentTime;

    if (activeBeesCount <= 0 || this.muted) {
      this.buzzGain.gain.setTargetAtTime(0.0001, now, 0.1);
      return;
    }

    const proximity = Math.max(0.05, Math.min(1, 1 - closestDistance / 16));
    const swarmIntensity = Math.min(0.14, (0.025 + proximity * 0.085) * Math.min(1.6, activeBeesCount * 0.25));
    const targetFreq = hasBoss ? 86 + proximity * 35 : 145 + proximity * 65 + (Math.sin(now * 16) * 8);

    this.buzzGain.gain.setTargetAtTime(swarmIntensity, now, 0.08);
    this.buzzOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);

    if (this.buzzPanner) {
      const clampedPan = Math.max(-0.9, Math.min(0.9, panX));
      this.buzzPanner.pan.setTargetAtTime(clampedPan, now, 0.08);
    }
  }

  stopSwarmBuzz() {
    if (!this.isBuzzing) return;
    try {
      if (this.buzzOsc) {
        this.buzzOsc.stop();
        this.buzzOsc.disconnect();
      }
    } catch {
      // Ignore already stopped
    }
    this.buzzOsc = null;
    this.buzzGain = null;
    this.buzzPanner = null;
    this.isBuzzing = false;
  }

  playWeaponFire(weaponId) {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.masterGain);

    if (weaponId === 'BUG_BLASTER') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(130, now + 0.11);
      gain.gain.setValueAtTime(0.26, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.12);
      this.triggerHaptic(12);
    } else if (weaponId === 'LASER_GUN') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1350, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.22);
      gain.gain.setValueAtTime(0.34, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.23);
      this.triggerHaptic([18, 20, 12]);
    } else if (weaponId === 'FREEZE_CANNON') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.linearRampToValueAtTime(480, now + 0.18);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.21);
      this.triggerHaptic(16);
    } else if (weaponId === 'ELECTRIC_BLASTER') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(840, now);
      osc.frequency.setValueAtTime(1180, now + 0.04);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.18);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.start(now);
      osc.stop(now + 0.2);
      this.triggerHaptic([12, 16, 12]);
    } else if (weaponId === 'MEGA_BOMB') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.65);
      gain.gain.setValueAtTime(0.5, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      osc.start(now);
      osc.stop(now + 0.7);
      this.triggerHaptic([45, 30, 75]);
    }
  }

  playHit(isCrit = false) {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isCrit ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isCrit ? 980 : 540, now);
    osc.frequency.exponentialRampToValueAtTime(isCrit ? 1480 : 280, now + 0.08);

    gain.gain.setValueAtTime(isCrit ? 0.3 : 0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  playBeeDefeat(isBoss = false, isExplosive = false) {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (isBoss || isExplosive) {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(isBoss ? 220 : 300, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + (isBoss ? 0.6 : 0.35));
      gain.gain.setValueAtTime(0.42, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (isBoss ? 0.62 : 0.36));
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + (isBoss ? 0.65 : 0.38));
      this.triggerHaptic(isBoss ? [40, 30, 60] : 30);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.11);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.13);
    }
  }

  playPlayerDamage() {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.linearRampToValueAtTime(65, now + 0.24);

    gain.gain.setValueAtTime(0.38, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
    this.triggerHaptic([35, 25, 35]);
  }

  playPowerUp() {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      gain.gain.setValueAtTime(0.22, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.15);
    });
    this.triggerHaptic(20);
  }

  playReload() {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.setValueAtTime(640, now + 0.09);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  playWaveAlert(isBossWave = false) {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const freqs = isBossWave ? [220, 196, 164.8, 110] : [440, 554.37, 659.25];
    freqs.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = isBossWave ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.11);
      gain.gain.setValueAtTime(0.25, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.24);
    });
  }
}

export const soundManager = new SoundManager();

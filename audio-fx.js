// Sintetizador Web Audio API puro (HTML5) — sem arquivos externos, ativável pelo usuário
export class ArenaAudio {
  constructor() {
    this.enabled = false;
    this.ctx = null;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      this.playLevelUp();
    }
    return this.enabled;
  }

  playTone(freq, duration = 0.09, type = 'sine', gainPeak = 0.06) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 0.07, 'triangle', 0.05);
    setTimeout(() => this.playTone(820, 0.08, 'sine', 0.04), 35);
  }

  playLevelUp() {
    this.playTone(440, 0.1, 'triangle', 0.06);
    setTimeout(() => this.playTone(554.37, 0.1, 'triangle', 0.06), 75);
    setTimeout(() => this.playTone(659.25, 0.16, 'sine', 0.07), 150);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.22, 'triangle', 0.07), idx * 90);
    });
  }
}

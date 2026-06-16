/* ----------------------------------------------------
   CYBERSNAKE: Sound Synthesis Manager (Web Audio API)
   ---------------------------------------------------- */

class SoundManager {
    constructor(settings) {
        this.settings = settings;
        this.ctx = null;
    }

    // Lazily initialize AudioContext due to browser autoplay policies
    initContext() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // Check if sound is active
    get isEnabled() {
        return this.settings.soundEnabled;
    }

    playClick() {
        if (!this.isEnabled) return;
        this.initContext();

        const time = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, time);
        osc.frequency.exponentialRampToValueAtTime(1200, time + 0.04);

        gain.gain.setValueAtTime(0.08, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(time);
        osc.stop(time + 0.05);
    }

    playEat() {
        if (!this.isEnabled) return;
        this.initContext();

        const time = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, time);
        osc.frequency.exponentialRampToValueAtTime(880, time + 0.08);

        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(time);
        osc.stop(time + 0.09);
    }

    playGoldEat() {
        if (!this.isEnabled) return;
        this.initContext();

        const time = this.ctx.currentTime;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.1, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
        gain.connect(this.ctx.destination);

        // Quick high-pitched retro arpeggio (C5 -> E5 -> G5 -> C6)
        const notes = [523.25, 659.25, 783.99, 1046.50];
        const noteDuration = 0.06;

        notes.forEach((freq, index) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, time + (index * noteDuration));
            
            osc.connect(gain);
            osc.start(time + (index * noteDuration));
            osc.stop(time + ((index + 1) * noteDuration));
        });
    }

    playPowerup() {
        if (!this.isEnabled) return;
        this.initContext();

        const time = this.ctx.currentTime;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.08, time);
        gain.gain.linearRampToValueAtTime(0.08, time + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
        gain.connect(this.ctx.destination);

        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        
        // Cyber bubble frequency sweep
        osc.frequency.setValueAtTime(400, time);
        osc.frequency.linearRampToValueAtTime(1200, time + 0.15);
        osc.frequency.linearRampToValueAtTime(800, time + 0.22);
        osc.frequency.exponentialRampToValueAtTime(2000, time + 0.3);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1500, time);
        filter.Q.setValueAtTime(8, time);

        osc.connect(filter);
        filter.connect(gain);

        osc.start(time);
        osc.stop(time + 0.31);
    }

    playPowerdown() {
        if (!this.isEnabled) return;
        this.initContext();

        const time = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, time);
        osc.frequency.exponentialRampToValueAtTime(150, time + 0.35);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, time);
        filter.frequency.exponentialRampToValueAtTime(200, time + 0.35);

        gain.gain.setValueAtTime(0.08, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(time);
        osc.stop(time + 0.36);
    }

    playCombo(multiplier) {
        if (!this.isEnabled) return;
        this.initContext();

        const time = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // Scale pitch with multiplier (max 4x combo tone scale)
        const bonusPitch = Math.min(multiplier * 120, 900);
        const startFreq = 440 + bonusPitch;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(startFreq, time);
        osc.frequency.setValueAtTime(startFreq * 1.5, time + 0.04);

        gain.gain.setValueAtTime(0.1, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(time);
        osc.stop(time + 0.11);
    }

    playCrash() {
        if (!this.isEnabled) return;
        this.initContext();

        const time = this.ctx.currentTime;
        const duration = 0.45;

        // 1. Synthesize Explosion Rumble
        const osc = this.ctx.createOscillator();
        const rumbleGain = this.ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, time);
        osc.frequency.linearRampToValueAtTime(20, time + duration);

        rumbleGain.gain.setValueAtTime(0.2, time);
        rumbleGain.gain.exponentialRampToValueAtTime(0.001, time + duration);

        osc.connect(rumbleGain);
        rumbleGain.connect(this.ctx.destination);
        osc.start(time);
        osc.stop(time + duration);

        // 2. Add White Noise Burst (Debris sound)
        try {
            const bufferSize = this.ctx.sampleRate * duration;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            const noiseSource = this.ctx.createBufferSource();
            noiseSource.buffer = buffer;

            const noiseFilter = this.ctx.createBiquadFilter();
            noiseFilter.type = 'lowpass';
            noiseFilter.frequency.setValueAtTime(400, time);
            noiseFilter.frequency.exponentialRampToValueAtTime(10, time + duration);

            const noiseGain = this.ctx.createGain();
            noiseGain.gain.setValueAtTime(0.15, time);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, time + duration);

            noiseSource.connect(noiseFilter);
            noiseFilter.connect(noiseGain);
            noiseGain.connect(this.ctx.destination);

            noiseSource.start(time);
            noiseSource.stop(time + duration);
        } catch (e) {
            console.warn("No se pudo reproducir ruido blanco para choque:", e);
        }
    }
}

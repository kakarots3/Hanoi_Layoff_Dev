class SoundManager {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.isMuted = false;
        this.bgmOscillators = [];
        this.isPlayingBGM = false;
        this.currentNoteIndex = 0;
        this.nextNoteTime = 0;
        this.tempo = 120;
        this.timerID = null;
        this.lookahead = 25.0; // ms
        this.scheduleAheadTime = 0.1; // s

        // Simple BGM Melody (Array of frequencies)
        // C Major Scale: C4, D4, E4, F4, G4, A4, B4, C5
        this.melody = [
            { note: 261.63, duration: 0.5 }, // C4
            { note: 329.63, duration: 0.5 }, // E4
            { note: 392.00, duration: 0.5 }, // G4
            { note: 523.25, duration: 1.0 }, // C5
            { note: 392.00, duration: 0.5 }, // G4
            { note: 329.63, duration: 0.5 }, // E4
        ];
    }

    init() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.connect(this.audioContext.destination);
            this.masterGain.gain.value = 0.3; // Default volume
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.masterGain) {
            this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.3, this.audioContext.currentTime);
        }
        return this.isMuted;
    }

    playTone(freq, duration, type = 'square', volume = 0.1) {
        if (this.isMuted || !this.audioContext) return;

        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.audioContext.currentTime);

        gain.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start();
        osc.stop(this.audioContext.currentTime + duration);
    }

    // SFX: Click / Interaction
    playClick() {
        this.playTone(800, 0.05, 'square', 0.1);
    }

    // SFX: Hover
    playHover() {
        this.playTone(400, 0.02, 'triangle', 0.05);
    }

    // SFX: Success (Rising Arpeggio)
    playSuccess() {
        if (this.isMuted || !this.audioContext) return;
        const now = this.audioContext.currentTime;
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            osc.type = 'square';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.1, now + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.2);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now + i * 0.1);
            osc.stop(now + i * 0.1 + 0.2);
        });
    }

    // SFX: Failure (Descending Slide)
    playFailure() {
        if (this.isMuted || !this.audioContext) return;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(400, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.5);

        gain.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.5);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start();
        osc.stop(this.audioContext.currentTime + 0.5);
    }

    // BGM System (Simple Sequencer)
    // Note: Browsers usually block autoplay. Function must be called after interaction.
    startBGM() {
        if (this.isPlayingBGM || this.isMuted) return;
        this.init();

        // Simple bassline loop
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        this.isPlayingBGM = true;
        this.nextNoteTime = this.audioContext.currentTime;
        this.scheduler();
    }

    stopBGM() {
        this.isPlayingBGM = false;
        clearTimeout(this.timerID);
    }

    scheduler() {
        if (!this.isPlayingBGM) return;

        while (this.nextNoteTime < this.audioContext.currentTime + this.scheduleAheadTime) {
            this.scheduleNote(this.currentNoteIndex, this.nextNoteTime);
            this.nextNote();
        }
        this.timerID = setTimeout(() => this.scheduler(), this.lookahead);
    }

    scheduleNote(beatNumber, time) {
        // Play a simple beat: Low C every beat
        if (beatNumber % 4 === 0) {
            this.playTone(130.81, 0.1, 'triangle', 0.15); // C3 Bass
        }

        // Random high melody note occasionally
        if (Math.random() > 0.7) {
            const notes = [523.25, 659.25, 783.99, 523.25];
            const randomNote = notes[Math.floor(Math.random() * notes.length)];
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            osc.frequency.setValueAtTime(randomNote, time);
            osc.type = 'square';
            gain.gain.setValueAtTime(0.02, time);
            gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(time);
            osc.stop(time + 0.1);
        }
    }

    nextNote() {
        const secondsPerBeat = 60.0 / this.tempo;
        this.nextNoteTime += 0.25 * secondsPerBeat; // 16th notes
        this.currentNoteIndex++;
        if (this.currentNoteIndex === 16) {
            this.currentNoteIndex = 0;
        }
    }
}

export const audioManager = new SoundManager();

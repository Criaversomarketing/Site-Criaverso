// Triumphant "Winner / Champion" Business Anthem Soundscape (Web Audio API)
// Key of D Major Heroic Anthem (D5/add9 -> A/C# -> Bm7 -> Gmaj9) at 120 BPM.
// Features sample-accurate Web Audio lookahead scheduling, automatic suspend/resume on tab
// visibility changes, A/B arrangement dynamics to avoid listener fatigue, warm high-frequency
// control on brass fanfares, and a DynamicsCompressor master bus.

export type InteractionSoundVariant =
  | "select"
  | "filter"
  | "confirm"
  | "expand"
  | "collapse";

interface AnthemChord {
  bass: number;
  padVoices: number[];
  ostinatoNotes: number[];
  fanfarePhrase: number[];
}

const VICTORY_PROGRESSION: AnthemChord[] = [
  {
    // D5 / Dadd9 — Conquista & Poder Inicial
    bass: 73.42, // D2
    padVoices: [146.83, 220.0, 293.66, 369.99, 440.0, 587.33],
    ostinatoNotes: [293.66, 440.0, 587.33, 440.0], // D4 - A4 - D5 - A4
    fanfarePhrase: [587.33, 880.0, 739.99, 1174.66], // D5 -> A5 -> F#5 -> D6
  },
  {
    // Aadd9/C# — Ascensão & Determinação
    bass: 69.3, // C#2
    padVoices: [138.59, 220.0, 277.18, 329.63, 440.0, 659.25],
    ostinatoNotes: [277.18, 440.0, 659.25, 440.0], // C#4 - A4 - E5 - A4
    fanfarePhrase: [659.25, 880.0, 987.77, 1108.73], // E5 -> A5 -> B5 -> C#6
  },
  {
    // Bm7 — Superação & Força
    bass: 61.74, // B1
    padVoices: [123.47, 185.0, 246.94, 293.66, 369.99, 587.33],
    ostinatoNotes: [246.94, 369.99, 587.33, 440.0], // B3 - F#4 - D5 - A4
    fanfarePhrase: [739.99, 880.0, 987.77, 1174.66], // F#5 -> A5 -> B5 -> D6
  },
  {
    // Gmaj9 — Clímax Triunfante (quente, sem agudos estridentes)
    bass: 49.0, // G1
    padVoices: [98.0, 146.83, 196.0, 246.94, 369.99, 440.0],
    ostinatoNotes: [196.0, 293.66, 440.0, 587.33], // G3 - D4 - A4 - D5
    fanfarePhrase: [783.99, 880.0, 987.77, 1174.66], // G5 -> A5 -> B5 -> D6 (soaring peak capped at D6)
  },
];

const STEP_DURATION_SEC = 0.25; // 120 BPM eighth-note grid
const LOOKAHEAD_MS = 30;
const SCHEDULE_AHEAD_SEC = 0.14;

class CosmicAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private fxBus: GainNode | null = null;
  private padFilter: BiquadFilterNode | null = null;
  private airFilter: BiquadFilterNode | null = null;
  private airGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private bassOsc: OscillatorNode | null = null;
  private padOscPairs: { left: OscillatorNode; right: OscillatorNode }[] = [];

  private isPlaying = false;
  private schedulerId: number | null = null;
  private nextNoteTime = 0;
  private activeNodes: AudioNode[] = [];
  private activeOscillators: OscillatorNode[] = [];
  private noiseSource: AudioBufferSourceNode | null = null;
  private visibilityListenerAttached = false;

  private volume = 0.65;
  private chordIndex = 0;
  private stepCount = 0;
  private scrollProgress = 0;
  private scrollVelocityEnergy = 0;
  private lastHoverTime = 0;
  private lastSectionTime = 0;

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  private handleVisibilityChange = async () => {
    if (!this.ctx || !this.isPlaying) return;

    if (document.hidden) {
      this.stopScheduler();
      if (this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.06);
      }
      if (this.ctx.state === "running") {
        try {
          await this.ctx.suspend();
        } catch {
          // ignore if already suspended
        }
      }
    } else {
      if (this.ctx.state === "suspended") {
        try {
          await this.ctx.resume();
        } catch {
          return;
        }
      }
      if (!this.isPlaying) return;
      const now = this.ctx.currentTime;
      if (this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(
          Math.max(0.12, this.volume * 0.68),
          now,
          0.18
        );
      }
      this.nextNoteTime = now + 0.05;
      this.startScheduler();
    }
  };

  private attachVisibilityListener() {
    if (!this.visibilityListenerAttached && typeof document !== "undefined") {
      document.addEventListener("visibilitychange", this.handleVisibilityChange);
      this.visibilityListenerAttached = true;
    }
  }

  private detachVisibilityListener() {
    if (this.visibilityListenerAttached && typeof document !== "undefined") {
      document.removeEventListener(
        "visibilitychange",
        this.handleVisibilityChange
      );
      this.visibilityListenerAttached = false;
    }
  }

  private startScheduler() {
    this.stopScheduler();
    this.schedulerId = window.setInterval(() => {
      if (!this.isPlaying || !this.ctx || document.hidden) return;
      while (this.nextNoteTime < this.ctx.currentTime + SCHEDULE_AHEAD_SEC) {
        this.scheduleStepAt(this.nextNoteTime);
        this.nextNoteTime += STEP_DURATION_SEC;
      }
    }, LOOKAHEAD_MS);
  }

  private stopScheduler() {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  public async start(): Promise<boolean> {
    if (this.isPlaying) return true;

    const ctx = this.getContext();
    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    const now = ctx.currentTime;

    // Master Compressor for punchy, balanced, stadium-ready clarity without clipping
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, now);
    compressor.knee.setValueAtTime(18, now);
    compressor.ratio.setValueAtTime(4.5, now);
    compressor.attack.setValueAtTime(0.006, now);
    compressor.release.setValueAtTime(0.18, now);
    compressor.connect(ctx.destination);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(
      Math.max(0.12, this.volume * 0.68),
      now + 0.5
    );
    master.connect(compressor);
    this.masterGain = master;

    // Wide Arena / Stadium Stereo Delay Bus
    const fxInput = ctx.createGain();
    fxInput.gain.setValueAtTime(0.56, now);

    const delayL = ctx.createDelay(2.0);
    const delayR = ctx.createDelay(2.0);
    delayL.delayTime.setValueAtTime(0.25, now);
    delayR.delayTime.setValueAtTime(0.375, now);

    const feedbackL = ctx.createGain();
    const feedbackR = ctx.createGain();
    feedbackL.gain.setValueAtTime(0.36, now);
    feedbackR.gain.setValueAtTime(0.34, now);

    const echoDampL = ctx.createBiquadFilter();
    const echoDampR = ctx.createBiquadFilter();
    echoDampL.type = "lowpass";
    echoDampR.type = "lowpass";
    echoDampL.frequency.setValueAtTime(3400, now);
    echoDampR.frequency.setValueAtTime(3000, now);

    const panL = ctx.createStereoPanner();
    const panR = ctx.createStereoPanner();
    panL.pan.setValueAtTime(-0.6, now);
    panR.pan.setValueAtTime(0.6, now);

    fxInput.connect(delayL);
    fxInput.connect(delayR);

    delayL.connect(echoDampL);
    echoDampL.connect(panL);
    panL.connect(master);
    echoDampL.connect(feedbackL);
    feedbackL.connect(delayR);

    delayR.connect(echoDampR);
    echoDampR.connect(panR);
    panR.connect(master);
    echoDampR.connect(feedbackR);
    feedbackR.connect(delayL);

    this.fxBus = fxInput;

    // Heroic Strings & Brass Swell Filter (opens dynamically with scroll)
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.setValueAtTime(740 + this.scrollProgress * 680, now);
    padFilter.Q.setValueAtTime(1.2, now);
    padFilter.connect(master);
    padFilter.connect(fxInput);
    this.padFilter = padFilter;

    const filterLfo = ctx.createOscillator();
    const filterLfoGain = ctx.createGain();
    filterLfo.type = "sine";
    filterLfo.frequency.setValueAtTime(0.2, now);
    filterLfoGain.gain.setValueAtTime(190, now);
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(padFilter.frequency);
    filterLfo.start(now);

    const initialChord = VICTORY_PROGRESSION[0];

    // Deep Anthemic Sub-Bass
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = "sawtooth";
    bassOsc.frequency.setValueAtTime(initialChord.bass, now);
    bassGain.gain.setValueAtTime(0.11, now);
    bassOsc.connect(bassGain);
    bassGain.connect(padFilter);
    bassOsc.start(now);
    this.bassOsc = bassOsc;

    this.activeOscillators = [filterLfo, bassOsc];
    this.activeNodes = [
      compressor,
      master,
      fxInput,
      delayL,
      delayR,
      feedbackL,
      feedbackR,
      echoDampL,
      echoDampR,
      panL,
      panR,
      padFilter,
      filterLfoGain,
      bassGain,
    ];
    this.padOscPairs = [];

    // Rich Wide Stadium Synth-Strings Ensemble
    const voiceGains = [0.036, 0.034, 0.03, 0.026, 0.022, 0.016];
    initialChord.padVoices.forEach((freq, idx) => {
      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      const gL = ctx.createGain();
      const gR = ctx.createGain();
      const pL = ctx.createStereoPanner();
      const pR = ctx.createStereoPanner();

      const oscType: OscillatorType = idx < 4 ? "sawtooth" : "triangle";
      oscL.type = oscType;
      oscR.type = oscType;

      oscL.frequency.setValueAtTime(freq, now);
      oscR.frequency.setValueAtTime(freq, now);
      oscL.detune.setValueAtTime(-7 - idx * 1.5, now);
      oscR.detune.setValueAtTime(7 + idx * 1.5, now);

      const g = voiceGains[idx] ?? 0.02;
      gL.gain.setValueAtTime(g, now);
      gR.gain.setValueAtTime(g, now);
      pL.pan.setValueAtTime(-0.56, now);
      pR.pan.setValueAtTime(0.56, now);

      oscL.connect(gL);
      gL.connect(pL);
      pL.connect(padFilter);

      oscR.connect(gR);
      gR.connect(pR);
      pR.connect(padFilter);

      oscL.start(now);
      oscR.start(now);

      this.padOscPairs.push({ left: oscL, right: oscR });
      this.activeOscillators.push(oscL, oscR);
      this.activeNodes.push(gL, gR, pL, pR);
    });

    // Crisp Percussion / Stadium Noise Buffer
    const noiseLen = ctx.sampleRate * 2;
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const bufData = noiseBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < noiseLen; i += 1) {
      const white = Math.random() * 2 - 1;
      bufData[i] = (lastOut + 0.08 * white) / 1.08;
      lastOut = bufData[i];
      bufData[i] *= 2.0;
    }
    this.noiseBuffer = noiseBuf;

    const airNoise = ctx.createBufferSource();
    airNoise.buffer = noiseBuf;
    airNoise.loop = true;

    const airFilter = ctx.createBiquadFilter();
    airFilter.type = "bandpass";
    airFilter.frequency.setValueAtTime(1180, now);
    airFilter.Q.setValueAtTime(1.1, now);
    this.airFilter = airFilter;

    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.013, now);
    this.airGain = airGain;

    airNoise.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(master);
    airNoise.start(now);

    this.noiseSource = airNoise;
    this.activeNodes.push(airFilter, airGain);

    this.isPlaying = true;
    this.chordIndex = 0;
    this.stepCount = 0;
    this.nextNoteTime = now + 0.04;

    this.attachVisibilityListener();
    this.playOpeningVictorySwell(now);
    this.startScheduler();

    return true;
  }

  private playOpeningVictorySwell(startTime: number) {
    if (!this.ctx || !this.masterGain || !this.fxBus) return;
    const notes = [587.33, 880.0, 1174.66];
    notes.forEach((freq, i) => {
      this.playVictoryBrassLead(
        startTime + i * 0.11,
        freq,
        (i - 1) * 0.25,
        0.07,
        0.88
      );
    });
  }

  private scheduleStepAt(time: number) {
    if (!this.ctx || !this.masterGain) return;

    const stepInBar = this.stepCount % 16;
    const barIndex = Math.floor(this.stepCount / 16);
    const cycleNumber = Math.floor(barIndex / VICTORY_PROGRESSION.length);
    const chordPosInCycle = barIndex % VICTORY_PROGRESSION.length;

    // A/B arrangement variation:
    // On odd cycles during chords 0 & 1, play a focused, uplifting piano & pulse breather
    // before building back into the full triumphant anthem on chords 2 & 3.
    const isBreatherSection = cycleNumber % 2 === 1 && chordPosInCycle < 2;

    if (this.stepCount > 0 && stepInBar === 0) {
      this.advanceAnthemChordAt(time);
    }

    const chord = VICTORY_PROGRESSION[this.chordIndex];

    // 1. Epic Timpani / Sub-Impact on bar downbeat (step 0)
    if (stepInBar === 0 && !isBreatherSection) {
      this.playEpicTimpaniImpact(time, chord.bass * 2, 0.2);
    }

    // 2. Driving Stadium Kick (4-on-the-floor in full anthem, half-time heartbeat in breather)
    if (
      (!isBreatherSection && stepInBar % 4 === 0) ||
      (isBreatherSection && stepInBar % 8 === 0)
    ) {
      this.playStadiumKick(
        time,
        stepInBar === 0 ? (isBreatherSection ? 0.24 : 0.32) : 0.24
      );
    }

    // 3. Punchy Anthem Clap/Snare Impact on 2 & 4 (full anthem only)
    if (!isBreatherSection && (stepInBar === 4 || stepInBar === 12)) {
      this.playAnthemSnareImpact(time, 0.1);
    }

    // 4. Driving Energy Hi-Hat / Shaker
    if (
      (!isBreatherSection &&
        (stepInBar % 2 === 1 || stepInBar === 14 || stepInBar === 15)) ||
      (isBreatherSection && stepInBar % 4 === 2)
    ) {
      const hatGain = stepInBar % 4 === 2 ? 0.032 : 0.018;
      this.playEnergyHat(time, hatGain);
    }

    // 5. Driving Staccato Strings / Power-5th Ostinato
    const ostinatoIdx = stepInBar % chord.ostinatoNotes.length;
    const ostinatoFreq = chord.ostinatoNotes[ostinatoIdx];
    const ostinatoPan = stepInBar % 2 === 0 ? -0.32 : 0.32;
    const accent = stepInBar % 4 === 0 || stepInBar === 6 || stepInBar === 14;
    if (!isBreatherSection || stepInBar % 2 === 0) {
      this.playHeroicStaccatoString(
        time,
        ostinatoFreq,
        ostinatoPan,
        isBreatherSection ? 0.036 : accent ? 0.064 : 0.042,
        accent ? 0.22 : 0.15
      );
    }

    // 6. Soaring Victory Brass Lead (full anthem) OR Expressive Champion Piano (breather)
    if (stepInBar % 4 === 0) {
      const phraseIndex = Math.floor(stepInBar / 4);
      const leadFreq = chord.fanfarePhrase[phraseIndex];
      const leadPan = phraseIndex % 2 === 0 ? -0.14 : 0.14;
      if (isBreatherSection) {
        this.playChampionPianoStrike(time, leadFreq, leadPan, 0.072, 1.05);
      } else {
        this.playVictoryBrassLead(time, leadFreq, leadPan, 0.088, 1.12);
      }
    }

    // 7. Sparkling Heroic Piano Octave Accent on turnaround (steps 6 & 14)
    if (stepInBar === 6 || stepInBar === 14) {
      const sparkleFreq = chord.fanfarePhrase[stepInBar === 6 ? 1 : 3];
      this.playChampionPianoStrike(time, sparkleFreq, 0.22, 0.052, 0.52);
    }

    this.stepCount += 1;
  }

  private playEpicTimpaniImpact(time: number, freq: number, peakGain = 0.2) {
    if (!this.ctx || !this.masterGain || !this.fxBus) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(Math.max(70, freq * 1.18), time);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(55, freq),
      time + 0.14
    );

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(400, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.75);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.fxBus);

    osc.start(time);
    osc.stop(time + 0.8);
  }

  private playStadiumKick(time: number, peakGain = 0.3) {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(138, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.095);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + 0.26);
  }

  private playAnthemSnareImpact(time: number, peakGain = 0.1) {
    if (!this.ctx || !this.masterGain || !this.fxBus || !this.noiseBuffer) {
      return;
    }
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(240, time);
    osc.frequency.exponentialRampToValueAtTime(115, time + 0.08);
    oscGain.gain.setValueAtTime(peakGain * 0.75, time);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
    osc.connect(oscGain);
    oscGain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.14);

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2200, time);
    bp.Q.setValueAtTime(0.95, time);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, time);
    nGain.gain.linearRampToValueAtTime(peakGain, time + 0.008);
    nGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.17);

    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.masterGain);
    nGain.connect(this.fxBus);

    src.start(time);
    src.stop(time + 0.19);
  }

  private playEnergyHat(time: number, peakGain = 0.025) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const ctx = this.ctx;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(6200, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.masterGain);

    src.start(time);
    src.stop(time + 0.07);
  }

  private playHeroicStaccatoString(
    time: number,
    freq: number,
    panValue: number,
    gainPeak = 0.06,
    duration = 0.2
  ) {
    if (!this.ctx || !this.masterGain || !this.fxBus) return;
    const ctx = this.ctx;

    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();
    const pan = ctx.createStereoPanner();

    oscA.type = "sawtooth";
    oscB.type = "sawtooth";
    oscA.frequency.setValueAtTime(freq, time);
    oscB.frequency.setValueAtTime(freq, time);
    oscA.detune.setValueAtTime(-7, time);
    oscB.detune.setValueAtTime(7, time);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, time);
    filter.frequency.exponentialRampToValueAtTime(680, time + duration);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(gainPeak, time + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    pan.pan.setValueAtTime(panValue, time);

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(env);
    env.connect(pan);
    pan.connect(this.masterGain);
    pan.connect(this.fxBus);

    oscA.start(time);
    oscB.start(time);
    oscA.stop(time + duration + 0.04);
    oscB.stop(time + duration + 0.04);
  }

  // Smooth warm Champion Brass-Synth Lead (controlled high-end roll-off)
  private playVictoryBrassLead(
    time: number,
    freq: number,
    panValue: number,
    gainPeak = 0.088,
    duration = 1.12
  ) {
    if (!this.ctx || !this.masterGain || !this.fxBus) return;
    const ctx = this.ctx;

    const oscMain = ctx.createOscillator();
    const oscDetune = ctx.createOscillator();
    const oscOctave = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();
    const pan = ctx.createStereoPanner();

    oscMain.type = "sawtooth";
    oscDetune.type = "sawtooth";
    oscOctave.type = "triangle";

    oscMain.frequency.setValueAtTime(freq, time);
    oscDetune.frequency.setValueAtTime(freq, time);
    oscDetune.detune.setValueAtTime(8, time);
    oscMain.detune.setValueAtTime(-8, time);
    oscOctave.frequency.setValueAtTime(freq * 0.5, time);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.36, time);

    // Warm heroic brass swell (capped at 2650 Hz to avoid mobile speaker harshness)
    filter.type = "lowpass";
    filter.Q.setValueAtTime(1.15, time);
    filter.frequency.setValueAtTime(720, time);
    filter.frequency.exponentialRampToValueAtTime(2650, time + 0.14);
    filter.frequency.exponentialRampToValueAtTime(1250, time + duration);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(gainPeak, time + 0.055);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    pan.pan.setValueAtTime(panValue, time);

    oscMain.connect(filter);
    oscDetune.connect(filter);
    oscOctave.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    env.connect(pan);
    pan.connect(this.masterGain);
    pan.connect(this.fxBus);

    oscMain.start(time);
    oscDetune.start(time);
    oscOctave.start(time);
    oscMain.stop(time + duration + 0.05);
    oscDetune.stop(time + duration + 0.05);
    oscOctave.stop(time + duration + 0.05);
  }

  private advanceAnthemChordAt(time: number) {
    if (!this.ctx || !this.isPlaying) return;
    this.chordIndex = (this.chordIndex + 1) % VICTORY_PROGRESSION.length;
    const nextChord = VICTORY_PROGRESSION[this.chordIndex];

    if (this.bassOsc) {
      this.bassOsc.frequency.exponentialRampToValueAtTime(
        nextChord.bass,
        time + 0.85
      );
    }

    this.padOscPairs.forEach((pair, idx) => {
      const targetFreq = nextChord.padVoices[idx];
      if (targetFreq) {
        pair.left.frequency.exponentialRampToValueAtTime(
          targetFreq,
          time + 0.85
        );
        pair.right.frequency.exponentialRampToValueAtTime(
          targetFreq,
          time + 0.85
        );
      }
    });
  }

  // Bright Champion Grand-Piano / Harmonic Chime Strike
  private playChampionPianoStrike(
    time: number,
    freq: number,
    panValue: number,
    gainPeak = 0.06,
    duration = 0.6
  ) {
    if (!this.ctx || !this.masterGain || !this.fxBus) return;
    const ctx = this.ctx;

    const carrier = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const modGain = ctx.createGain();
    const env = ctx.createGain();
    const pan = ctx.createStereoPanner();

    carrier.type = "sine";
    carrier.frequency.setValueAtTime(freq, time);

    harmonic.type = "sine";
    harmonic.frequency.setValueAtTime(freq * 2.0, time);

    modGain.gain.setValueAtTime(freq * 0.52, time);
    modGain.gain.exponentialRampToValueAtTime(0.6, time + 0.12);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(gainPeak, time + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    pan.pan.setValueAtTime(Math.max(-0.85, Math.min(0.85, panValue)), time);

    harmonic.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);
    env.connect(pan);
    pan.connect(this.masterGain);
    pan.connect(this.fxBus);

    carrier.start(time);
    harmonic.start(time);
    carrier.stop(time + duration + 0.05);
    harmonic.stop(time + duration + 0.05);
  }

  public updateScrollDynamics(progress: number, velocity: number) {
    this.scrollProgress = Math.min(1, Math.max(0, progress));
    this.scrollVelocityEnergy = Math.min(1, Math.abs(velocity) / 40);

    if (!this.isPlaying || !this.ctx) return;
    const now = this.ctx.currentTime;

    if (this.padFilter) {
      const targetCutoff =
        720 + this.scrollProgress * 720 + this.scrollVelocityEnergy * 340;
      this.padFilter.frequency.setTargetAtTime(targetCutoff, now, 0.18);
    }

    if (this.airFilter && this.airGain) {
      this.airFilter.frequency.setTargetAtTime(
        1100 + this.scrollVelocityEnergy * 1200,
        now,
        0.15
      );
      this.airGain.gain.setTargetAtTime(
        0.013 + this.scrollVelocityEnergy * 0.032,
        now,
        0.15
      );
    }
  }

  public notifySectionEnter(sectionId: string) {
    if (!this.isPlaying || !this.ctx || !this.fxBus) return;
    const nowMs = Date.now();
    if (nowMs - this.lastSectionTime < 1400) return;
    this.lastSectionTime = nowMs;

    const chord = VICTORY_PROGRESSION[this.chordIndex];
    const sectionOffsets: Record<string, number> = {
      topo: 0,
      servicos: 1,
      resultados: 2,
      processo: 3,
      duvidas: 0,
      contato: 3,
    };
    const idx = sectionOffsets[sectionId] ?? 0;
    const freq = chord.fanfarePhrase[idx % chord.fanfarePhrase.length];
    const pan = idx % 2 === 0 ? -0.3 : 0.3;

    this.playChampionPianoStrike(
      this.ctx.currentTime,
      freq,
      pan,
      0.06,
      0.85
    );
  }

  public playHoverTick() {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const nowMs = Date.now();
    if (nowMs - this.lastHoverTime < 95) return;
    this.lastHoverTime = nowMs;

    const chord = VICTORY_PROGRESSION[this.chordIndex];
    const freq =
      chord.ostinatoNotes[this.stepCount % chord.ostinatoNotes.length] * 2;
    this.playChampionPianoStrike(this.ctx.currentTime, freq, 0, 0.022, 0.14);
  }

  public playInteractionPulse(variant: InteractionSoundVariant = "select") {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;

    const chord = VICTORY_PROGRESSION[this.chordIndex];
    const now = this.ctx.currentTime;

    if (variant === "filter") {
      this.playChampionPianoStrike(
        now,
        chord.ostinatoNotes[0] * 2,
        -0.22,
        0.072,
        0.45
      );
      this.playChampionPianoStrike(
        now + 0.065,
        chord.ostinatoNotes[2] * 2,
        0.22,
        0.072,
        0.6
      );
      return;
    }

    if (variant === "expand") {
      this.playChampionPianoStrike(
        now,
        chord.fanfarePhrase[0],
        -0.2,
        0.068,
        0.5
      );
      this.playChampionPianoStrike(
        now + 0.07,
        chord.fanfarePhrase[1],
        0.2,
        0.068,
        0.65
      );
      return;
    }

    if (variant === "collapse") {
      this.playChampionPianoStrike(
        now,
        chord.ostinatoNotes[1],
        0.15,
        0.048,
        0.32
      );
      return;
    }

    if (variant === "confirm") {
      chord.fanfarePhrase.forEach((f, i) => {
        this.playVictoryBrassLead(
          now + i * 0.085,
          f,
          (i - 1.5) * 0.25,
          0.08,
          0.88
        );
      });
      return;
    }

    this.playChampionPianoStrike(now, chord.fanfarePhrase[1], 0.0, 0.075, 0.6);
  }

  public setVolume(nextVol: number) {
    this.volume = Math.min(1, Math.max(0.05, nextVol));
    if (this.ctx && this.masterGain && this.isPlaying) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.volume * 0.68, now, 0.08);
    }
  }

  public stop() {
    if (!this.isPlaying) return;
    this.isPlaying = false;

    this.stopScheduler();
    this.detachVisibilityListener();

    const ctx = this.ctx;
    const master = this.masterGain;
    const oscs = this.activeOscillators;
    const noise = this.noiseSource;
    const nodes = this.activeNodes;

    this.activeOscillators = [];
    this.activeNodes = [];
    this.padOscPairs = [];
    this.bassOsc = null;
    this.padFilter = null;
    this.airFilter = null;
    this.airGain = null;
    this.noiseSource = null;
    this.masterGain = null;
    this.fxBus = null;

    if (ctx && master) {
      const now = ctx.currentTime;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      window.setTimeout(() => {
        for (const osc of oscs) {
          try {
            osc.stop();
          } catch {
            // already stopped
          }
        }
        if (noise) {
          try {
            noise.stop();
          } catch {
            // already stopped
          }
        }
        for (const node of nodes) {
          try {
            node.disconnect();
          } catch {
            // already disconnected
          }
        }
      }, 500);
    }
  }
}

export const cosmicAudio = new CosmicAudioEngine();

// js/audio.js
// VERSÃO V5: Limiter de Polifonia + Buffer Otimizado

const instruments = {};
const channelGains = {}; 
let initialized = false;

export function isInitialized() { return initialized; }

export async function initAudio() {
    if (initialized) return;

    // OTIMIZAÇÃO 1: Aumentar o LookAhead (Buffer)
    // Dá mais tempo para a CPU processar antes de tocar. 
    // Reduz "crackling" em PCs mais lentos.
    Tone.context.lookAhead = 0.1; 

    await Tone.start();
    Tone.Transport.bpm.value = 128;
    Tone.Destination.volume.value = -2;

    console.log("Audio Engine: Polyphony Optimized");

    const createChannel = (name, synth, vol = 1) => {
        const gain = new Tone.Gain(vol).toDestination();
        synth.connect(gain);
        instruments[name] = synth;
        channelGains[name] = gain;
    };

    // Bateria (Leve)
    createChannel('Kick', new Tone.MembraneSynth({
        pitchDecay: 0.05, octaves: 4, oscillator: { type: "sine" },
        envelope: { attack: 0.001, decay: 0.4, sustain: 0.01, release: 1.4 }
    }));

    createChannel('Snare', new Tone.NoiseSynth({
        noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.2 }
    }));

    const hatSynth = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.05 } });
    const hatFilter = new Tone.Filter(8000, "highpass");
    const hatGain = new Tone.Gain(0.6).toDestination();
    hatSynth.connect(hatFilter); hatFilter.connect(hatGain);
    instruments['HiHat'] = hatSynth; channelGains['HiHat'] = hatGain;

    createChannel('Clap', new Tone.NoiseSynth({
        noise: { type: 'pink' }, envelope: { attack: 0.001, decay: 0.1 }
    }));

    // OTIMIZAÇÃO 2: Limitar Polifonia
    // maxPolyphony: 6 impede que o PC tente calcular 20 notas ao mesmo tempo.
    const polySynth = new Tone.PolySynth(Tone.Synth, {
        maxPolyphony: 6, // <--- O SEGREDO DA PERFORMANCE
        oscillator: { type: "triangle" },
        envelope: { attack: 0.02, decay: 0.1, sustain: 0.3, release: 0.5 } // Release curto ajuda limpar vozes
    });
    createChannel('Melody', polySynth, 0.8);

    initialized = true;
}

export function playSound(name, time, note = null) {
    if (!initialized || !instruments[name]) return;
    
    try {
        if (name === 'Melody' && note) {
            instruments[name].triggerAttackRelease(note, "8n", time);
        }
        else if (name === 'Kick') instruments[name].triggerAttackRelease("C1", "8n", time);
        else if (name === 'Snare') instruments[name].triggerAttackRelease("8n", time);
        else if (name === 'HiHat') instruments[name].triggerAttackRelease("32n", time);
        else if (name === 'Clap') instruments[name].triggerAttackRelease("16n", time);
    } catch (e) { }
}

export function setVolume(name, value) {
    if (channelGains[name]) channelGains[name].gain.rampTo(value / 100, 0.1);
}

export function togglePlay(isPlaying) {
    if (isPlaying) {
        if (Tone.context.state !== 'running') Tone.context.resume();
        Tone.Transport.start();
    } else {
        Tone.Transport.stop();
    }
}

export function setBPM(bpm) { Tone.Transport.bpm.value = bpm; }
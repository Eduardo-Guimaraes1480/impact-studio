// js/audio.js
// VERSÃO V3: Ultra-Lite + Controle de Volume

const instruments = {};
const channelGains = {}; // Para controlar volume individual
let initialized = false;

export function isInitialized() {
    return initialized;
}

export async function initAudio() {
    if (initialized) return;

    await Tone.start();
    Tone.Transport.bpm.value = 128;
    
    // Master Volume: Reduz um pouco para não distorcer
    Tone.Destination.volume.value = -2;

    console.log("Audio Engine: Starting Lite Mode V3");

    // Função auxiliar para criar canal com volume
    const createChannel = (name, synth) => {
        const gain = new Tone.Gain(1).toDestination();
        synth.connect(gain);
        instruments[name] = synth;
        channelGains[name] = gain;
    };

    // 1. KICK (Bumbo) - Oscilador Senoidal Simples
    createChannel('Kick', new Tone.MembraneSynth({
        pitchDecay: 0.05, octaves: 4, oscillator: { type: "sine" },
        envelope: { attack: 0.001, decay: 0.4, sustain: 0.01, release: 1.4 }
    }));

    // 2. SNARE (Caixa) - Ruído Branco
    createChannel('Snare', new Tone.NoiseSynth({
        noise: { type: 'white' },
        envelope: { attack: 0.001, decay: 0.2, sustain: 0 }
    }));

    // 3. HIHAT (Chimbal) - Ruído Filtrado (Leve)
    // Criamos o filtro e conectamos ao Gain do canal depois
    const hatSynth = new Tone.NoiseSynth({
        noise: { type: 'white' },
        envelope: { attack: 0.001, decay: 0.05, sustain: 0 }
    });
    const hatFilter = new Tone.Filter(8000, "highpass");
    
    // Conexão manual: Synth -> Filter -> Gain -> Destination
    const hatGain = new Tone.Gain(0.6).toDestination(); // Volume base menor
    hatSynth.connect(hatFilter);
    hatFilter.connect(hatGain);
    
    instruments['HiHat'] = hatSynth;
    channelGains['HiHat'] = hatGain;

    // 4. CLAP (Palmas)
    createChannel('Clap', new Tone.NoiseSynth({
        noise: { type: 'pink' },
        envelope: { attack: 0.001, decay: 0.1, sustain: 0 }
    }));

    initialized = true;
}

export function playSound(name, time) {
    if (!initialized || !instruments[name]) return;

    try {
        if (name === 'Kick') instruments[name].triggerAttackRelease("C1", "8n", time);
        else if (name === 'Snare') instruments[name].triggerAttackRelease("8n", time);
        else if (name === 'HiHat') instruments[name].triggerAttackRelease("32n", time);
        else if (name === 'Clap') instruments[name].triggerAttackRelease("16n", time);
    } catch (e) {
        // Ignora erros de sobreposição para não travar
    }
}

// Novas Funções de Controle
export function setVolume(name, value) {
    // value vem de 0 a 100. Convertemos para decibeis ou ganho linear
    // 0 = mudo, 100 = ganho 1
    if (channelGains[name]) {
        // Rampa suave para evitar "cliques" no áudio
        channelGains[name].gain.rampTo(value / 100, 0.1);
    }
}

export function togglePlay(isPlaying) {
    if (isPlaying) {
        if (Tone.context.state !== 'running') Tone.context.resume();
        Tone.Transport.start();
    } else {
        Tone.Transport.stop();
    }
}

export function setBPM(bpm) {
    Tone.Transport.bpm.value = bpm;
}
// js/main.js
import * as AudioEngine from './audio.js';
import * as UI from './ui.js';

let isPlaying = false;
let currentStep = 0;

document.addEventListener('DOMContentLoaded', () => {
    UI.initUI();

    const btnPlay = document.getElementById('btn-play');
    const btnStop = document.getElementById('btn-stop');
    const bpmInput = document.getElementById('bpm-input');

    // Inicialização segura ao clicar em Play
    btnPlay.addEventListener('click', async () => {
        // Tenta inicializar se ainda não foi
        if (!AudioEngine.isInitialized()) {
            await AudioEngine.initAudio();
        }
        
        if (!isPlaying) {
            isPlaying = true;
            btnPlay.classList.add('active');
            AudioEngine.togglePlay(true);
        } else {
            isPlaying = false;
            btnPlay.classList.remove('active');
            AudioEngine.togglePlay(false);
        }
    });

    btnStop.addEventListener('click', () => {
        isPlaying = false;
        btnPlay.classList.remove('active');
        AudioEngine.togglePlay(false);
        currentStep = 0;
        Tone.Transport.position = 0;
        
        // Limpa visualização
        document.querySelectorAll('.step-btn.playing').forEach(b => b.classList.remove('playing'));
    });

    bpmInput.addEventListener('change', (e) => {
        AudioEngine.setBPM(e.target.value);
    });

    // Loop Principal
    Tone.Transport.scheduleRepeat((time) => {
        const step = currentStep % 16;
        
        // 1. ÁUDIO
        const instrumentsToPlay = UI.getActiveChannelsAtStep(step);
        instrumentsToPlay.forEach(inst => {
            AudioEngine.playSound(inst, time);
        });

        // 2. VISUAL (Separado via Tone.Draw para performance)
        Tone.Draw.schedule(() => {
            UI.highlightColumn(step);
        }, time);

        currentStep++;
    }, "16n");
});
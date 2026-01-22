// js/main.js
import * as AudioEngine from './audio.js';
import * as UI from './ui.js';

let isPlaying = false;
let globalStepCounter = 0; // Conta infinitamente (0, 1, 2, ... 1000)
let songMode = false; // false = PAT, true = SONG

document.addEventListener('DOMContentLoaded', () => {
    UI.initUI();

    const btnPlay = document.getElementById('btn-play');
    const btnStop = document.getElementById('btn-stop');
    const btnMode = document.getElementById('btn-mode');
    const timeDisplay = document.getElementById('time-display');

    // Toggle Mode
    btnMode.addEventListener('click', () => {
        songMode = !songMode;
        if (songMode) {
            btnMode.innerText = "SONG";
            btnMode.classList.add('song-mode');
        } else {
            btnMode.innerText = "PAT";
            btnMode.classList.remove('song-mode');
        }
    });

    btnPlay.addEventListener('click', async () => {
        if (!AudioEngine.isInitialized()) await AudioEngine.initAudio();
        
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
        
        // Reset
        globalStepCounter = 0;
        Tone.Transport.position = 0;
        timeDisplay.innerText = "0:00";
        document.querySelectorAll('.playing').forEach(b => b.classList.remove('playing'));
    });

    document.getElementById('bpm-input').addEventListener('change', (e) => AudioEngine.setBPM(e.target.value));

    // --- LOOP PRINCIPAL ---
    Tone.Transport.scheduleRepeat((time) => {
        
        // 1. Calcular Compasso (Bar) e Passo dentro do compasso (Step 0-15)
        const currentBar = Math.floor(globalStepCounter / 16);
        const stepInPattern = globalStepCounter % 16;
        
        // Atualiza Display de Tempo (Bar:Step)
        Tone.Draw.schedule(() => {
            timeDisplay.innerText = `${currentBar + 1}:${stepInPattern + 1}`;
            if (!songMode) UI.highlightColumn(stepInPattern);
        }, time);

        // 2. Decisão: Tocar ou não?
        let shouldPlay = true;

        if (songMode) {
            // Em modo SONG, só toca se houver um bloco pintado na Playlist neste Bar
            if (!UI.isPatternActiveAtBar(currentBar)) {
                shouldPlay = false;
            }
        }

        // 3. Tocar Sons
        if (shouldPlay) {
            const drums = UI.getActiveChannelsAtStep(stepInPattern);
            drums.forEach(inst => AudioEngine.playSound(inst, time));

            const melodyNotes = UI.getMelodyAtStep(stepInPattern);
            if (melodyNotes && melodyNotes.length > 0) {
                melodyNotes.forEach(note => AudioEngine.playSound('Melody', time, note));
            }
        }

        globalStepCounter++;
        
        // Em modo PAT, o contador visual pode resetar, mas o global continua para sync
        // Na prática, em modo PAT, ignoramos o 'currentBar' e tocamos sempre.

    }, "16n");
});
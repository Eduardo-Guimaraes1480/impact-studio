// js/ui.js - VERSÃO FINAL CORRIGIDA
import { playSound, setVolume } from './audio.js';

// --- ESTADOS GLOBAIS ---
const melodyGrid = Array(16).fill(null).map(() => []);
const notesList = [
    'B4', 'A#4', 'A4', 'G#4', 'G4', 'F#4', 'F4', 'E4', 'D#4', 'D4', 'C#4', 'C4',
    'B3', 'A#3', 'A3', 'G#3', 'G3', 'F#3', 'F3', 'E3', 'D#3', 'D3', 'C#3', 'C3'
];

// 4 Tracks, 8 Bars cada
const playlistState = [
    Array(8).fill(false),
    Array(8).fill(false),
    Array(8).fill(false),
    Array(8).fill(false)
];

// Canais do Rack (Estado Global)
const channels = [
    { name: 'Kick', steps: Array(16).fill(false) },
    { name: 'Snare', steps: Array(16).fill(false) },
    { name: 'HiHat', steps: Array(16).fill(false) },
    { name: 'Clap', steps: Array(16).fill(false) }
];

// --- INICIALIZAÇÃO PRINCIPAL ---
export function initUI() {
    initWindows();
    initRack();     // Renderiza o Rack
    initMixer();    // Renderiza o Mixer
    initPianoRoll(); // Renderiza o Piano
    initPlaylist(); // Renderiza a Playlist
}

// --- 1. CHANNEL RACK ---
function initRack() {
    const rackContainer = document.getElementById('rack-rows');
    if (!rackContainer) return;
    
    rackContainer.innerHTML = '';
    
    channels.forEach((channel, index) => {
        const row = document.createElement('div');
        row.className = 'channel-row';
        
        // Controles simples
        row.innerHTML = `<div class="channel-controls" style="width:120px"><span class="channel-name">${channel.name}</span></div>`;
        row.querySelector('.channel-name').addEventListener('click', () => playSound(channel.name));

        const seqContainer = document.createElement('div');
        seqContainer.className = 'sequencer-steps';

        channel.steps.forEach((active, stepIndex) => {
            const btn = document.createElement('button');
            btn.className = 'step-btn';
            if (active) btn.classList.add('active');
            
            btn.addEventListener('click', () => {
                channel.steps[stepIndex] = !channel.steps[stepIndex];
                btn.classList.toggle('active');
            });
            btn.id = `step-${index}-${stepIndex}`; // ID crucial para animação
            seqContainer.appendChild(btn);
        });

        row.appendChild(seqContainer);
        rackContainer.appendChild(row);
    });
}

// --- 2. MIXER ---
function initMixer() {
    const mixerContainer = document.getElementById('mixer-channels');
    if (!mixerContainer) return;
    mixerContainer.innerHTML = '';

    const mixerChannels = ['Master', 'Kick', 'Snare', 'HiHat', 'Clap', 'Melody'];

    mixerChannels.forEach(name => {
        const chDiv = document.createElement('div');
        chDiv.className = 'mixer-ch';
        chDiv.innerHTML = `
            <div class="mixer-slider-wrapper">
                <input type="range" class="v-slider" min="0" max="100" value="${name === 'HiHat' ? 60 : 80}">
            </div>
            <div class="ch-label">${name}</div>
        `;
        
        // Conectar Volume
        const slider = chDiv.querySelector('input');
        slider.addEventListener('input', (e) => {
            if(name !== 'Master') setVolume(name, e.target.value);
        });

        mixerContainer.appendChild(chDiv);
    });
}

// --- 3. PIANO ROLL ---
function initPianoRoll() {
    const keysContainer = document.getElementById('piano-keys-container');
    const gridContainer = document.getElementById('piano-grid-container');
    if (!keysContainer || !gridContainer) return;
    
    keysContainer.innerHTML = '';
    gridContainer.innerHTML = '';

    notesList.forEach(note => {
        // Tecla
        const key = document.createElement('div');
        const isBlack = note.includes('#');
        key.className = `key ${isBlack ? 'black' : 'white'}`;
        if(!isBlack) key.innerText = note;
        key.onmousedown = () => {
            playSound('Melody', 0, note);
            key.classList.add('active');
            setTimeout(() => key.classList.remove('active'), 200);
        };
        keysContainer.appendChild(key);

        // Grid Row
        const row = document.createElement('div');
        row.className = `piano-row ${isBlack ? 'black-row' : ''}`;
        
        for (let s = 0; s < 16; s++) {
            const cell = document.createElement('div');
            cell.className = 'piano-cell';
            cell.id = `p-cell-${note}-${s}`;
            
            cell.onclick = () => {
                const idx = melodyGrid[s].indexOf(note);
                if (idx === -1) {
                    melodyGrid[s].push(note);
                    cell.classList.add('active');
                    playSound('Melody', 0, note);
                } else {
                    melodyGrid[s].splice(idx, 1);
                    cell.classList.remove('active');
                }
            };
            row.appendChild(cell);
        }
        gridContainer.appendChild(row);
    });
}

// --- 4. PLAYLIST ---
function initPlaylist() {
    const headerContainer = document.getElementById('playlist-tracks-header');
    const gridArea = document.getElementById('playlist-grid-area');
    if (!headerContainer || !gridArea) return;

    headerContainer.innerHTML = '';
    gridArea.innerHTML = '';

    playlistState.forEach((trackBars, trackIndex) => {
        // Header
        const head = document.createElement('div');
        head.className = 'pl-track-head';
        head.innerText = `Track ${trackIndex + 1}`;
        headerContainer.appendChild(head);

        // Row
        const row = document.createElement('div');
        row.className = 'pl-track-row';

        trackBars.forEach((isActive, barIndex) => {
            const clip = document.createElement('div');
            clip.className = 'pl-clip';
            clip.innerText = "Pat 1";
            
            // Estado visual inicial
            if(isActive) {
                clip.classList.add('active');
                clip.style.opacity = "1";
            } else {
                clip.style.opacity = "0";
            }

            clip.onclick = () => {
                playlistState[trackIndex][barIndex] = !playlistState[trackIndex][barIndex];
                const active = playlistState[trackIndex][barIndex];
                
                if (active) {
                    clip.classList.add('active');
                    clip.style.opacity = "1";
                } else {
                    clip.classList.remove('active');
                    clip.style.opacity = "0";
                }
            };
            row.appendChild(clip);
        });
        gridArea.appendChild(row);
    });
}

// --- 5. JANELAS (WINDOWS SYSTEM) ---
function initWindows() {
    const windows = {
        'btn-toggle-rack': 'window-rack',
        'btn-toggle-mixer': 'window-mixer',
        'btn-toggle-playlist': 'window-playlist',
        'btn-toggle-pianoroll': 'window-pianoroll'
    };

    Object.keys(windows).forEach(btnId => {
        const btn = document.getElementById(btnId);
        const win = document.getElementById(windows[btnId]);
        if (!btn || !win) return;

        btn.addEventListener('click', () => {
            const isHidden = win.classList.contains('hidden');
            if (isHidden) {
                win.classList.remove('hidden');
                btn.classList.add('active');
                bringToFront(win);
            } else {
                win.classList.add('hidden');
                btn.classList.remove('active');
            }
        });

        // Fechar pelo 'X'
        win.querySelector('.win-close')?.addEventListener('click', () => {
            win.classList.add('hidden');
            btn.classList.remove('active');
        });

        makeDraggable(win);
        win.addEventListener('mousedown', () => bringToFront(win));
    });
}

function makeDraggable(element) {
    const header = element.querySelector('.window-header');
    if(!header) return;
    
    let isDragging = false, startX, startY, initialLeft, initialTop;

    header.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        initialLeft = element.offsetLeft;
        initialTop = element.offsetTop;
        bringToFront(element);
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        element.style.left = (initialLeft + dx) + 'px';
        element.style.top = (initialTop + dy) + 'px';
    });

    document.addEventListener('mouseup', () => { isDragging = false; });
}

let maxZ = 100;
function bringToFront(element) {
    maxZ++;
    element.style.zIndex = maxZ;
}

// --- GETTERS & HELPERS PARA O MAIN.JS ---

export function getActiveChannelsAtStep(stepIndex) {
    const activeNames = [];
    channels.forEach(ch => { if (ch.steps[stepIndex]) activeNames.push(ch.name); });
    return activeNames;
}

export function getMelodyAtStep(stepIndex) {
    return melodyGrid[stepIndex];
}

export function isPatternActiveAtBar(barIndex) {
    // Se qualquer track tiver algo no Bar X, retorna true
    for (let t = 0; t < playlistState.length; t++) {
        // Verifica limites para não crachar se a música for longa
        if (playlistState[t][barIndex]) return true;
    }
    return false;
}

export function highlightColumn(stepIndex) {
    // Remove anterior
    document.querySelectorAll('.step-btn.playing').forEach(b => b.classList.remove('playing'));
    
    // Adiciona atual
    channels.forEach((_, chIndex) => {
        const btn = document.getElementById(`step-${chIndex}-${stepIndex}`);
        if (btn) btn.classList.add('playing');
    });
}
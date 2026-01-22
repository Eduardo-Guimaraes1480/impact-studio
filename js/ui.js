// js/ui.js
import { playSound, setVolume } from './audio.js';

const channels = [
    { name: 'Kick', steps: Array(16).fill(false) },
    { name: 'Snare', steps: Array(16).fill(false) },
    { name: 'HiHat', steps: Array(16).fill(false) },
    { name: 'Clap', steps: Array(16).fill(false) }
];

export function initUI() {
    const rackContainer = document.getElementById('rack-rows');
    rackContainer.innerHTML = ''; // Limpa para evitar duplicação se recarregar

    channels.forEach((channel, index) => {
        const row = document.createElement('div');
        row.className = 'channel-row';

        // --- Controles (Esquerda) ---
        const controls = document.createElement('div');
        controls.className = 'channel-controls';
        
        // HTML dos controles: Mute (LED) + Volume (Slider) + Nome
        controls.innerHTML = `
            <div class="control-group">
                <button class="mute-btn" title="Mute/Solo"></button>
                <input type="range" class="vol-slider" min="0" max="100" value="80" title="Volume">
            </div>
            <span class="channel-name">${channel.name}</span>
        `;
        
        // 1. Evento de Volume
        const volSlider = controls.querySelector('.vol-slider');
        volSlider.addEventListener('input', (e) => {
            setVolume(channel.name, e.target.value);
        });

        // 2. Evento de Mute (Visual apenas por enquanto, lógica simples)
        const muteBtn = controls.querySelector('.mute-btn');
        muteBtn.addEventListener('click', () => {
            muteBtn.classList.toggle('muted');
            const isMuted = muteBtn.classList.contains('muted');
            setVolume(channel.name, isMuted ? 0 : volSlider.value);
        });

        // 3. Preview do som ao clicar no nome
        controls.querySelector('.channel-name').addEventListener('click', () => {
            playSound(channel.name);
        });

        // --- Sequenciador (Direita) ---
        const seqContainer = document.createElement('div');
        seqContainer.className = 'sequencer-steps';

        channel.steps.forEach((active, stepIndex) => {
            const btn = document.createElement('button');
            btn.className = 'step-btn';
            // Restaura o estado visual se já estava ativo
            if (active) btn.classList.add('active');
            
            btn.addEventListener('click', () => {
                channel.steps[stepIndex] = !channel.steps[stepIndex];
                btn.classList.toggle('active');
            });

            // ID único para animação
            btn.id = `step-${index}-${stepIndex}`;
            seqContainer.appendChild(btn);
        });

        row.appendChild(controls);
        row.appendChild(seqContainer);
        rackContainer.appendChild(row);
    });
}

export function getActiveChannelsAtStep(stepIndex) {
    const activeNames = [];
    channels.forEach(ch => {
        if (ch.steps[stepIndex]) activeNames.push(ch.name);
    });
    return activeNames;
}

// Animação leve: Iluminar a coluna atual
export function highlightColumn(stepIndex) {
    // Remove destaque anterior (pesado varrer tudo, mas ok para 16 steps)
    document.querySelectorAll('.step-btn.playing').forEach(b => b.classList.remove('playing'));

    // Adiciona destaque na coluna atual
    channels.forEach((_, chIndex) => {
        const btn = document.getElementById(`step-${chIndex}-${stepIndex}`);
        if (btn) btn.classList.add('playing');
    });
}
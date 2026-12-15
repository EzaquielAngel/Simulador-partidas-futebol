document.addEventListener('DOMContentLoaded', () => {
    
    // 1. SINTETIZADOR DE ÁUDIO REALISTA DE ESTÁDIO E TRANSMISSÃO
    let audioCtx = null;
    let crowdNoiseNode = null;
    let crowdGainNode = null;

    function getAudioContext() {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        return audioCtx;
    }

    function startCrowdAmbience() {
        const soundEnabled = document.getElementById('soundToggle')?.checked;
        if (!soundEnabled || crowdNoiseNode) return;

        try {
            const ctx = getAudioContext();
            if (ctx.state === 'suspended') ctx.resume();

            const bufferSize = ctx.sampleRate * 3;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            crowdNoiseNode = ctx.createBufferSource();
            crowdNoiseNode.buffer = buffer;
            crowdNoiseNode.loop = true;

            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(380, ctx.currentTime);

            crowdGainNode = ctx.createGain();
            crowdGainNode.gain.setValueAtTime(0.035, ctx.currentTime);

            crowdNoiseNode.connect(filter);
            filter.connect(crowdGainNode);
            crowdGainNode.connect(ctx.destination);
            crowdNoiseNode.start();
        } catch (e) { console.error(e); }
    }

    function stopCrowdAmbience() {
        if (crowdNoiseNode) {
            try { crowdNoiseNode.stop(); } catch (e) {}
            crowdNoiseNode = null;
            crowdGainNode = null;
        }
    }

    function playSound(type) {
        const soundEnabled = document.getElementById('soundToggle')?.checked;
        if (!soundEnabled) return;

        try {
            const ctx = getAudioContext();
            if (ctx.state === 'suspended') ctx.resume();
            const now = ctx.currentTime;

            if (type === 'click') {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain); gain.connect(ctx.destination);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(650, now);
                gain.gain.setValueAtTime(0.06, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
                osc.start(now); osc.stop(now + 0.04);
            } else if (type === 'goal') {
                if (crowdGainNode) {
                    crowdGainNode.gain.setValueAtTime(0.18, now);
                    crowdGainNode.gain.exponentialRampToValueAtTime(0.035, now + 2.5);
                }

                const freqs = [261.63, 329.63, 392.00, 523.25];
                freqs.forEach(f => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(f, now);
                    osc.frequency.linearRampToValueAtTime(f * 1.02, now + 1.2);
                    gain.gain.setValueAtTime(0.08, now);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
                    osc.connect(gain); gain.connect(ctx.destination);
                    osc.start(now); osc.stop(now + 1.4);
                });
            } else if (type === 'whistle' || type === 'foul') {
                const osc = ctx.createOscillator();
                const lfo = ctx.createOscillator();
                const lfoGain = ctx.createGain();
                const gain = ctx.createGain();

                lfo.frequency.setValueAtTime(38, now);
                lfoGain.gain.setValueAtTime(120, now);
                lfo.connect(lfoGain);
                lfoGain.connect(osc.frequency);

                osc.type = 'sine';
                osc.frequency.setValueAtTime(2850, now);

                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

                osc.connect(gain); gain.connect(ctx.destination);
                lfo.start(now); osc.start(now);
                lfo.stop(now + 0.45); osc.stop(now + 0.45);
            } else if (type === 'halftime_whistle') {
                [0, 0.55].forEach((offset, idx) => {
                    const dur = idx === 1 ? 0.8 : 0.35;
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(2800, now + offset);
                    gain.gain.setValueAtTime(0.14, now + offset);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
                    osc.connect(gain); gain.connect(ctx.destination);
                    osc.start(now + offset); osc.stop(now + offset + dur);
                });
            } else if (type === 'var') {
                [0, 0.25].forEach(offset => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(880, now + offset);
                    osc.frequency.setValueAtTime(1174.66, now + offset + 0.12);
                    gain.gain.setValueAtTime(0.07, now + offset);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.22);
                    osc.connect(gain); gain.connect(ctx.destination);
                    osc.start(now + offset); osc.stop(now + offset + 0.22);
                });
            } else if (type === 'sub') {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(587.33, now);
                osc.frequency.setValueAtTime(880, now + 0.15);
                gain.gain.setValueAtTime(0.09, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
                osc.connect(gain); gain.connect(ctx.destination);
                osc.start(now); osc.stop(now + 0.3);
            } else if (type === 'ucl_intro') {
                const melody = [
                    { f: 392.00, t: 0.0, d: 0.4 },
                    { f: 523.25, t: 0.4, d: 0.4 },
                    { f: 659.25, t: 0.8, d: 0.4 },
                    { f: 783.99, t: 1.2, d: 0.8 },
                    { f: 587.33, t: 2.0, d: 0.4 },
                    { f: 659.25, t: 2.4, d: 0.8 }
                ];

                melody.forEach(note => {
                    const o = ctx.createOscillator();
                    const g = ctx.createGain();
                    o.type = 'triangle';
                    o.frequency.setValueAtTime(note.f, now + note.t);
                    g.gain.setValueAtTime(0.0, now + note.t);
                    g.gain.linearRampToValueAtTime(0.12, now + note.t + 0.05);
                    g.gain.exponentialRampToValueAtTime(0.0001, now + note.t + note.d);
                    o.connect(g); g.connect(ctx.destination);
                    o.start(now + note.t); o.stop(now + note.t + note.d);
                });
            }
        } catch (e) { console.error('Erro de áudio:', e); }
    }

    document.getElementById('soundToggle')?.addEventListener('change', (e) => {
        if (!e.target.checked) stopCrowdAmbience();
    });

    playSound('ucl_intro');

    const stadiumIntro = document.getElementById('stadiumIntro');
    if (stadiumIntro) {
        stadiumIntro.addEventListener('click', () => { playSound('ucl_intro'); }, { once: true });
    }

    // ANIMAÇÃO VISUAL DE FOGOS DE ARTIFÍCIO NO ESTÁDIO
    const fireworksOverlay = document.getElementById('fireworksCelebration');
    const celebrationTeamTitle = document.getElementById('celebrationTeamTitle');
    const celebrationTeamSub = document.getElementById('celebrationTeamSub');

    function triggerStadiumCelebration(teamName, subtitleText) {
        playSound('ucl_intro');
        if (celebrationTeamTitle) celebrationTeamTitle.innerText = `CLUBE FUNDADO: ${teamName.toUpperCase()}!`;
        if (celebrationTeamSub) celebrationTeamSub.innerText = subtitleText || 'Integrado com sucesso às Noites Europeias';
        
        if (fireworksOverlay) {
            fireworksOverlay.classList.remove('hidden');
            setTimeout(() => {
                fireworksOverlay.classList.add('hidden');
            }, 2500);
        }
    }

    // MODAL DE ALERTA/CONFIRMAÇÃO TEMÁTICO PERSONALIZADO
    const customAlertModal = document.getElementById('customAlertModal');
    const alertTitle = document.getElementById('alertTitle');
    const alertMessage = document.getElementById('alertMessage');
    const alertConfirmBtn = document.getElementById('alertConfirmBtn');
    const alertCancelBtn = document.getElementById('alertCancelBtn');
    let alertCallback = null;

    function showCustomConfirm(title, message, onConfirm) {
        playSound('click');
        alertTitle.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> ${title}`;
        alertMessage.innerText = message;
        alertCallback = onConfirm;
        customAlertModal.classList.remove('hidden');
    }

    alertConfirmBtn?.addEventListener('click', () => {
        playSound('click');
        customAlertModal.classList.add('hidden');
        if (alertCallback) alertCallback();
    });

    alertCancelBtn?.addEventListener('click', () => {
        playSound('click');
        customAlertModal.classList.add('hidden');
    });

    // 2. PRANCHETA TÁTICA RETRÁTIL
    const tacticalDock = document.getElementById('tacticalDock');
    const dockToggleBtn = document.getElementById('dockToggleBtn');
    const dockItems = document.querySelectorAll('.dock-item');
    const tabContents = document.querySelectorAll('.tab-content');
    const animToggle = document.getElementById('animToggle');

    setTimeout(() => {
        if (animToggle?.checked) tacticalDock.classList.add('open');
    }, 2800);

    dockToggleBtn.addEventListener('click', () => {
        playSound('click');
        tacticalDock.classList.toggle('open');
    });

    dockItems.forEach(btn => {
        btn.addEventListener('click', () => {
            playSound('click');
            dockItems.forEach(b => b.classList.remove('active'));
            tabContents.forEach(t => t.classList.remove('active'));
            btn.classList.add('active');
            const target = document.getElementById(btn.getAttribute('data-tab'));
            if (target) target.classList.add('active');
        });
    });

    // 3. BASE DE DADOS COMPLETA INTEGRADA
    let allTeams = [
        {
            id: 1, name: 'Juventus FC', country: 'Itália (Serie A)', attack: 85, defense: 88,
            players: [
                { id: 101, name: 'Dusan Vlahovic', position: 'ATA', overall: 86, market_value: 70000000, age: 24, goals: 21, assists: 5, history: 'Fiorentina, Juventus' },
                { id: 102, name: 'Federico Chiesa', position: 'ATA', overall: 84, market_value: 50000000, age: 26, goals: 12, assists: 9, history: 'Fiorentina, Juventus' },
                { id: 103, name: 'Manuel Locatelli', position: 'MEI', overall: 83, market_value: 35000000, age: 26, goals: 4, assists: 8, history: 'Sassuolo, Juventus' },
                { id: 104, name: 'Gleison Bremer', position: 'ZAG', overall: 85, market_value: 60000000, age: 27, goals: 3, assists: 1, history: 'Torino, Juventus' },
                { id: 105, name: 'Wojciech Szczesny', position: 'GOL', overall: 86, market_value: 15000000, age: 34, goals: 0, assists: 0, history: 'Arsenal, Roma, Juventus' },
                { id: 106, name: 'Kenan Yildiz', position: 'ATA', overall: 81, market_value: 40000000, age: 19, goals: 6, assists: 4, history: 'Bayern, Juventus' },
                { id: 107, name: 'Adrien Rabiot', position: 'MEI', overall: 84, market_value: 35000000, age: 29, goals: 5, assists: 4, history: 'PSG, Juventus' }
            ]
        },
        {
            id: 2, name: 'AC Milan', country: 'Itália (Serie A)', attack: 84, defense: 82,
            players: [
                { id: 201, name: 'Rafael Leão', position: 'ATA', overall: 87, market_value: 90000000, age: 25, goals: 18, assists: 14, history: 'Lille, AC Milan' },
                { id: 202, name: 'Christian Pulisic', position: 'MEI', overall: 84, market_value: 45000000, age: 25, goals: 15, assists: 10, history: 'Dortmund, Chelsea, AC Milan' },
                { id: 203, name: 'Tijani Reijnders', position: 'MEI', overall: 82, market_value: 30000000, age: 25, goals: 6, assists: 7, history: 'AZ Alkmaar, AC Milan' },
                { id: 204, name: 'Fikayo Tomori', position: 'ZAG', overall: 83, market_value: 40000000, age: 26, goals: 2, assists: 0, history: 'Chelsea, AC Milan' },
                { id: 205, name: 'Mike Maignan', position: 'GOL', overall: 88, market_value: 45000000, age: 28, goals: 0, assists: 1, history: 'Lille, AC Milan' },
                { id: 206, name: 'Theo Hernández', position: 'ZAG', overall: 87, market_value: 60000000, age: 26, goals: 5, assists: 11, history: 'Real Madrid, AC Milan' },
                { id: 207, name: 'Álvaro Morata', position: 'ATA', overall: 83, market_value: 20000000, age: 31, goals: 14, assists: 4, history: 'Juventus, Atletico, AC Milan' }
            ]
        },
        {
            id: 3, name: 'Real Madrid', country: 'Espanha (La Liga)', attack: 91, defense: 87,
            players: [
                { id: 301, name: 'Kylian Mbappé', position: 'ATA', overall: 92, market_value: 180000000, age: 25, goals: 34, assists: 12, history: 'Monaco, PSG, Real Madrid' },
                { id: 302, name: 'Jude Bellingham', position: 'MEI', overall: 90, market_value: 160000000, age: 21, goals: 22, assists: 11, history: 'Birmingham, Dortmund, Real Madrid' },
                { id: 303, name: 'Vinicius Jr', position: 'ATA', overall: 91, market_value: 170000000, age: 24, goals: 24, assists: 16, history: 'Flamengo, Real Madrid' },
                { id: 304, name: 'Antonio Rüdiger', position: 'ZAG', overall: 86, market_value: 35000000, age: 31, goals: 3, assists: 1, history: 'Stuttgart, Roma, Chelsea, Real Madrid' },
                { id: 305, name: 'Thibaut Courtois', position: 'GOL', overall: 90, market_value: 45000000, age: 32, goals: 0, assists: 0, history: 'Genk, Chelsea, Atletico, Real Madrid' },
                { id: 306, name: 'Rodrygo', position: 'ATA', overall: 86, market_value: 110000000, age: 23, goals: 17, assists: 9, history: 'Santos, Real Madrid' },
                { id: 307, name: 'Federico Valverde', position: 'MEI', overall: 88, market_value: 120000000, age: 26, goals: 8, assists: 10, history: 'Peñarol, Real Madrid' }
            ]
        }
    ];

    let homeIndex = 0;
    let awayIndex = 1;

    const squadTeamSelect = document.getElementById('squadTeamSelect');
    const homeTeamDirectSelect = document.getElementById('homeTeamDirectSelect');
    const awayTeamDirectSelect = document.getElementById('awayTeamDirectSelect');

    function updateCarouselUI(side) {
        if (allTeams.length === 0) return;

        const index = side === 'home' ? homeIndex : awayIndex;
        const team = allTeams[index];
        if (!team) return;

        const prefix = side === 'home' ? 'home' : 'away';

        const showcase = document.getElementById(`${prefix}Showcase`);
        if (animToggle?.checked && showcase) {
            showcase.classList.remove('slide-anim');
            void showcase.offsetWidth;
            showcase.classList.add('slide-anim');
        }

        const shortCode = team.name.replace(/[^a-zA-Z]/g, '').substring(0, 3).toUpperCase() || 'CLB';
        const shortNameEl = document.getElementById(`${prefix}ShortName`);
        const teamNameEl = document.getElementById(`${prefix}TeamName`);
        if (shortNameEl) shortNameEl.innerText = shortCode;
        if (teamNameEl) teamNameEl.innerText = team.name;

        const originEl = document.querySelector(`#${prefix}Origin span`);
        const crestBox = document.getElementById(`${prefix}Crest`);

        if (originEl) originEl.innerText = team.country || 'Europa';
        if (crestBox) crestBox.innerHTML = `<i class="fa-solid fa-shield-halved"></i><span>${shortCode}</span>`;

        const atk = team.attack || 80;
        const def = team.defense || 80;
        const atkBar = document.getElementById(`${prefix}AtkBar`);
        const atkVal = document.getElementById(`${prefix}AtkVal`);
        const defBar = document.getElementById(`${prefix}DefBar`);
        const defVal = document.getElementById(`${prefix}DefVal`);

        if (atkBar) atkBar.style.width = `${atk}%`;
        if (atkVal) atkVal.innerText = atk;
        if (defBar) defBar.style.width = `${def}%`;
        if (defVal) defVal.innerText = def;

        if (side === 'home' && homeTeamDirectSelect) homeTeamDirectSelect.value = team.id;
        if (side === 'away' && awayTeamDirectSelect) awayTeamDirectSelect.value = team.id;
    }

    function loadSquadForTeam(teamId) {
        const tbody = document.getElementById('squadTableBody');
        if (!tbody) return;

        const foundTeam = allTeams.find(t => t.id == teamId);
        let squad = foundTeam ? foundTeam.players : [];

        if (!squad || squad.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="empty-msg">Nenhum atleta registrado neste clube. Clique em "Contratar Atleta".</td></tr>';
            return;
        }

        tbody.innerHTML = squad.map(p => {
            const encoded = encodeURIComponent(JSON.stringify({ teamId: foundTeam.id, ...p }));
            return `
                <tr>
                    <td><strong>${p.name}</strong></td>
                    <td>${p.position || 'MEI'}</td>
                    <td><span style="color: var(--gold-accent); font-weight: 800;">${p.overall || 75}</span></td>
                    <td><span style="color: var(--pitch-green); font-weight: 700;">€ ${Number(p.market_value || 15000000).toLocaleString('pt-BR')}</span></td>
                    <td><button class="btn-mini-view" onclick="openPlayerCard('${encoded}')"><i class="fa-solid fa-id-card"></i> Gerenciar</button></td>
                </tr>
            `;
        }).join('');
    }

    function renderManageList() {
        const container = document.getElementById('manageTeamsList');
        if (!container) return;

        if (allTeams.length === 0) {
            container.innerHTML = '<span class="sub-info">Nenhum clube cadastrado.</span>';
            return;
        }

        container.innerHTML = allTeams.map(t => `
            <div class="manage-team-row">
                <div class="manage-team-info">
                    <strong>${t.name}</strong>
                    <span>ATA: ${t.attack} | DEF: ${t.defense}</span>
                </div>
                <div class="manage-actions">
                    <button class="btn-mini-edit" onclick="prepareEditTeam(${t.id})"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn-mini-del" onclick="deleteTeam(${t.id})"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>
        `).join('');
    }

    function refreshUI() {
        const optionsHTML = '<option value="">Selecione um clube...</option>' +
            allTeams.map(t => `<option value="${t.id}">${t.name} (${t.country || 'Europa'})</option>`).join('');

        if (homeTeamDirectSelect) homeTeamDirectSelect.innerHTML = optionsHTML;
        if (awayTeamDirectSelect) awayTeamDirectSelect.innerHTML = optionsHTML;
        if (squadTeamSelect) {
            const currentSelected = squadTeamSelect.value;
            squadTeamSelect.innerHTML = optionsHTML;
            if (currentSelected && allTeams.some(t => t.id == currentSelected)) {
                squadTeamSelect.value = currentSelected;
            } else if (allTeams[0]) {
                squadTeamSelect.value = allTeams[0].id;
            }
        }

        if (allTeams.length > 0) {
            if (homeIndex >= allTeams.length) homeIndex = 0;
            if (awayIndex >= allTeams.length) awayIndex = allTeams.length > 1 ? 1 : 0;
            updateCarouselUI('home');
            updateCarouselUI('away');
            if (squadTeamSelect?.value) loadSquadForTeam(squadTeamSelect.value);
        }
        renderManageList();
    }

    refreshUI();

    // Eventos de Carrossel
    document.getElementById('prevHomeBtn')?.addEventListener('click', () => { playSound('click'); homeIndex = (homeIndex - 1 + allTeams.length) % allTeams.length; updateCarouselUI('home'); });
    document.getElementById('nextHomeBtn')?.addEventListener('click', () => { playSound('click'); homeIndex = (homeIndex + 1) % allTeams.length; updateCarouselUI('home'); });
    document.getElementById('prevAwayBtn')?.addEventListener('click', () => { playSound('click'); awayIndex = (awayIndex - 1 + allTeams.length) % allTeams.length; updateCarouselUI('away'); });
    document.getElementById('nextAwayBtn')?.addEventListener('click', () => { playSound('click'); awayIndex = (awayIndex + 1) % allTeams.length; updateCarouselUI('away'); });

    homeTeamDirectSelect?.addEventListener('change', (e) => {
        playSound('click');
        const selectedId = Number(e.target.value);
        const foundIdx = allTeams.findIndex(t => t.id === selectedId);
        if (foundIdx !== -1) { homeIndex = foundIdx; updateCarouselUI('home'); }
    });

    awayTeamDirectSelect?.addEventListener('change', (e) => {
        playSound('click');
        const selectedId = Number(e.target.value);
        const foundIdx = allTeams.findIndex(t => t.id === selectedId);
        if (foundIdx !== -1) { awayIndex = foundIdx; updateCarouselUI('away'); }
    });

    if (squadTeamSelect) {
        squadTeamSelect.addEventListener('change', (e) => {
            playSound('click');
            const teamId = e.target.value;
            if (!teamId) {
                document.getElementById('squadTableBody').innerHTML = '<tr><td colspan="5" class="empty-msg">Selecione um clube acima para inspecionar o elenco.</td></tr>';
                return;
            }
            loadSquadForTeam(teamId);
        });
    }

    // 4. MODAL DE FICHA E GESTÃO DE ATLETAS
    const playerModal = document.getElementById('playerModal');
    const closePlayerModal = document.getElementById('closePlayerModal');
    const deletePlayerBtn = document.getElementById('deletePlayerBtn');
    const editPlayerBtn = document.getElementById('editPlayerBtn');
    
    const editPlayerModal = document.getElementById('editPlayerModal');
    const closeEditPlayerModal = document.getElementById('closeEditPlayerModal');
    const editPlayerForm = document.getElementById('editPlayerForm');

    const addPlayerModal = document.getElementById('addPlayerModal');
    const openAddPlayerModalBtn = document.getElementById('openAddPlayerModalBtn');
    const closeAddPlayerModal = document.getElementById('closeAddPlayerModal');
    const addNewPlayerForm = document.getElementById('addNewPlayerForm');

    let currentManagingPlayer = null;

    closePlayerModal?.addEventListener('click', () => { playSound('click'); playerModal.classList.add('hidden'); });
    closeEditPlayerModal?.addEventListener('click', () => { playSound('click'); editPlayerModal.classList.add('hidden'); });

    window.openPlayerCard = function(playerJson) {
        playSound('click');
        const p = JSON.parse(decodeURIComponent(playerJson));
        currentManagingPlayer = p;

        document.getElementById('modalPlayerName').innerText = p.name;
        document.getElementById('modalPlayerRole').innerText = p.position || 'MEI';
        document.getElementById('modalPlayerOverall').innerText = p.overall || 75;
        document.getElementById('modalPlayerAge').innerText = p.age || 24;
        document.getElementById('modalPlayerVal').innerText = `€ ${Number(p.market_value || 15000000).toLocaleString('pt-BR')}`;
        
        document.getElementById('modalSeason').innerText = '2026/2027';
        document.getElementById('modalGoals').innerText = p.goals || 15;
        document.getElementById('modalAssists').innerText = p.assists || 10;
        document.getElementById('modalTrophies').innerText = p.trophies || '2x Serie A';
        document.getElementById('modalClubHistory').innerHTML = `<strong>Histórico:</strong> ${p.history || 'Categorias de Base'}`;

        playerModal.classList.remove('hidden');
    };

    deletePlayerBtn.onclick = () => {
        if (!currentManagingPlayer) return;
        showCustomConfirm("Dispensar Atleta", `Deseja realmente dispensar o atleta ${currentManagingPlayer.name}?`, () => {
            const team = allTeams.find(t => t.id == currentManagingPlayer.teamId);
            if (team) {
                team.players = team.players.filter(pl => pl.id !== currentManagingPlayer.id);
                playerModal.classList.add('hidden');
                loadSquadForTeam(team.id);
            }
        });
    };

    editPlayerBtn.onclick = () => {
        if (!currentManagingPlayer) return;
        playSound('click');

        document.getElementById('editPlayerName').value = currentManagingPlayer.name;
        document.getElementById('editPlayerPos').value = currentManagingPlayer.position || 'ATA';
        document.getElementById('editPlayerOverall').value = currentManagingPlayer.overall || 80;
        document.getElementById('editPlayerAge').value = currentManagingPlayer.age || 24;
        document.getElementById('editPlayerVal').value = currentManagingPlayer.market_value || 30000000;
        document.getElementById('editPlayerHistory').value = currentManagingPlayer.history || 'Profissional';

        editPlayerModal.classList.remove('hidden');
    };

    editPlayerForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        playSound('click');
        if (!currentManagingPlayer) return;

        const team = allTeams.find(t => t.id == currentManagingPlayer.teamId);
        if (team) {
            const player = team.players.find(pl => pl.id == currentManagingPlayer.id);
            if (player) {
                player.name = document.getElementById('editPlayerName').value;
                player.position = document.getElementById('editPlayerPos').value;
                player.overall = Number(document.getElementById('editPlayerOverall').value);
                player.age = Number(document.getElementById('editPlayerAge').value);
                player.market_value = Number(document.getElementById('editPlayerVal').value);
                player.history = document.getElementById('editPlayerHistory').value;

                editPlayerModal.classList.add('hidden');
                playerModal.classList.add('hidden');
                loadSquadForTeam(team.id);
            }
        }
    });

    openAddPlayerModalBtn?.addEventListener('click', () => {
        playSound('click');
        if (!squadTeamSelect.value) {
            showCustomConfirm("Aviso Tático", "Selecione um clube na aba de Plantéis antes de contratar um atleta.", () => {});
            return;
        }
        addPlayerModal.classList.remove('hidden');
    });

    closeAddPlayerModal?.addEventListener('click', () => { playSound('click'); addPlayerModal.classList.add('hidden'); });

    addNewPlayerForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        playSound('click');

        const teamId = squadTeamSelect.value;
        const team = allTeams.find(t => t.id == teamId);
        if (!team) return;

        const newPlayer = {
            id: Date.now(),
            name: document.getElementById('newPlayerName').value,
            position: document.getElementById('newPlayerPos').value,
            overall: Number(document.getElementById('newPlayerOverall').value),
            age: Number(document.getElementById('newPlayerAge').value),
            market_value: Number(document.getElementById('newPlayerVal').value),
            goals: 0,
            assists: 0,
            history: 'Contratado recentemente'
        };

        if (!team.players) team.players = [];
        team.players.push(newPlayer);

        addNewPlayerForm.reset();
        addPlayerModal.classList.add('hidden');
        loadSquadForTeam(team.id);
    });

    // 5. GERENCIAMENTO DE CLUBES
    window.prepareEditTeam = function(id) {
        playSound('click');
        const team = allTeams.find(t => t.id === id);
        if (!team) return;

        document.getElementById('editTeamId').value = team.id;
        document.getElementById('newTeamName').value = team.name;
        document.getElementById('newTeamCountry').value = team.country || '';
        document.getElementById('newTeamAttack').value = team.attack;
        document.getElementById('newTeamDefense').value = team.defense;

        document.getElementById('formTitleText').innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Editando: ${team.name}`;
        document.getElementById('saveTeamSubmitBtn').innerText = 'Salvar Alterações';
        document.getElementById('cancelEditBtn').classList.remove('hidden');
    };

    document.getElementById('cancelEditBtn')?.addEventListener('click', () => { playSound('click'); resetTeamForm(); });

    function resetTeamForm() {
        document.getElementById('addTeamForm').reset();
        document.getElementById('editTeamId').value = '';
        document.getElementById('formTitleText').innerHTML = `<i class="fa-solid fa-shield-plus"></i> Fundar / Cadastrar Clube`;
        document.getElementById('saveTeamSubmitBtn').innerText = 'Registrar Clube';
        document.getElementById('cancelEditBtn').classList.add('hidden');
    }

    window.deleteTeam = function(id) {
        const team = allTeams.find(t => t.id === id);
        showCustomConfirm("Excluir Clube", `Deseja realmente remover o clube ${team ? team.name : ''} da base de dados?`, () => {
            allTeams = allTeams.filter(t => t.id !== id);
            refreshUI();
        });
    };

    const addTeamForm = document.getElementById('addTeamForm');
    if (addTeamForm) {
        addTeamForm.addEventListener('submit', (e) => {
            e.preventDefault();
            playSound('click');

            const teamId = document.getElementById('editTeamId').value;
            const teamName = document.getElementById('newTeamName').value;
            const payload = {
                id: teamId ? Number(teamId) : Date.now(),
                name: teamName,
                country: document.getElementById('newTeamCountry').value,
                attack: Number(document.getElementById('newTeamAttack').value),
                defense: Number(document.getElementById('newTeamDefense').value),
                players: teamId ? (allTeams.find(t => t.id == teamId)?.players || []) : [
                    { id: Date.now(), name: 'Atleta Principal', position: 'ATA', overall: 85, market_value: 40000000, age: 24, goals: 15, assists: 10, history: 'Base' }
                ]
            };

            const isNew = !teamId;

            if (teamId) {
                const idx = allTeams.findIndex(t => t.id == teamId);
                if (idx !== -1) allTeams[idx] = payload;
            } else {
                allTeams.push(payload);
            }

            resetTeamForm();
            refreshUI();

            if (isNew) {
                triggerStadiumCelebration(teamName, "Novo clube fundado e apto para a Champions!");
            }
        });
    }

    // 6. MOTOR DE PARTIDA REALISTA COM VELOCIDADE AJUSTÁVEL (0.5x, 1.0x, 2.0x, 3.0x)
    let simInterval = null;
    let isMatchPausedForHalftime = false;
    const simulateBtn = document.getElementById('simulateBtn');
    const skipSimBtn = document.getElementById('skipSimBtn');
    const matchEventBanner = document.getElementById('matchEventBanner');
    const matchBannerText = document.getElementById('matchBannerText');
    const halftimeControlBar = document.getElementById('halftimeControlBar');
    const resumeMatchBtn = document.getElementById('resumeMatchBtn');

    function showMatchAlertBanner(text, styleClass = '') {
        if (!matchEventBanner || !matchBannerText) return;
        matchBannerText.innerText = text;
        matchEventBanner.className = `match-alert-banner ${styleClass}`;
        matchEventBanner.classList.remove('hidden');

        setTimeout(() => {
            if (!isMatchPausedForHalftime) {
                matchEventBanner.classList.add('hidden');
            }
        }, 2800);
    }

    function getRandomPlayerName(team, excludeGoalie = true) {
        if (!team || !team.players || team.players.length === 0) return 'Atacante';
        const eligible = excludeGoalie ? team.players.filter(p => p.position !== 'GOL') : team.players;
        const pool = eligible.length > 0 ? eligible : team.players;
        return pool[Math.floor(Math.random() * pool.length)].name;
    }

    function generateMatchTimeline(homeTeam, awayTeam, allowExtraTime) {
        const events = [];
        let homeGoals = 0, awayGoals = 0;
        let homeCorners = 0, awayCorners = 0;
        let homeFouls = 0, awayFouls = 0;
        let homeCards = 0, awayCards = 0;
        let homeSubs = 0, awaySubs = 0;
        let homeXg = 0, awayXg = 0;

        const homeProb = (homeTeam.attack || 80) / ((homeTeam.attack || 80) + (awayTeam.defense || 80));
        const awayProb = (awayTeam.attack || 80) / ((awayTeam.attack || 80) + (homeTeam.defense || 80));

        function simulatePeriod(startMin, endMin, phaseLabel, isEndHalftime = false) {
            events.push({ minute: startMin, phase: phaseLabel, type: 'whistle_start', text: `📢 Apita o árbitro! Começa o ${phaseLabel}!` });
            
            for (let m = startMin + 1; m <= endMin; m++) {
                const roll = Math.random();

                if (m >= 58 && (m === 62 || m === 74 || m === 83 || m === 102) && Math.random() < 0.75) {
                    const isHome = Math.random() < 0.5;
                    const team = isHome ? homeTeam : awayTeam;
                    if ((isHome && homeSubs < 5) || (!isHome && awaySubs < 5)) {
                        if (isHome) homeSubs++; else awaySubs++;
                        const pOut = getRandomPlayerName(team);
                        let pIn = getRandomPlayerName(team);
                        if (pIn === pOut) pIn = 'Jovem da Base';
                        events.push({
                            minute: m, phase: phaseLabel, type: 'sub', side: isHome ? 'home' : 'away',
                            text: `🔄 SUBSTITUIÇÃO (${team.name}): Sai ${pOut}, entra ${pIn}.`
                        });
                        continue;
                    }
                }

                if (roll < 0.008) {
                    const isHome = Math.random() < homeProb;
                    const team = isHome ? homeTeam : awayTeam;
                    const shooter = getRandomPlayerName(team);
                    events.push({ minute: m, phase: phaseLabel, type: 'var', text: `🖥️ VAR EM AÇÃO! Árbitro revisa possível pênalti para ${team.name}...` });
                    
                    const confirmed = Math.random() < 0.75;
                    if (confirmed) {
                        events.push({ minute: m, phase: phaseLabel, type: 'penalty', text: `⚠️ PÊNALTI CONFIRMADO para ${team.name}! ${shooter} na marca da cal!` });
                        const scored = Math.random() < 0.80;
                        if (scored) {
                            if (isHome) { homeGoals++; homeXg += 0.79; } else { awayGoals++; awayXg += 0.79; }
                            events.push({ minute: m, phase: phaseLabel, type: 'goal', side: isHome ? 'home' : 'away', text: `⚽ GOOOOOL DE PÊNALTI! ${shooter} converte com categoria para ${team.name}!` });
                        } else {
                            events.push({ minute: m, phase: phaseLabel, type: 'foul', text: `🧤 DEFENDEU O GOLEIRO! ${shooter} desperdiça a cobrança de pênalti!` });
                        }
                    } else {
                        events.push({ minute: m, phase: phaseLabel, type: 'info', text: `✅ VAR: Nada marcado! O árbitro manda o jogo seguir.` });
                    }
                    continue;
                }

                if (roll < 0.022 * (homeProb * 1.7)) {
                    const scorer = getRandomPlayerName(homeTeam);
                    const xgShot = Number((Math.random() * 0.45 + 0.25).toFixed(2));
                    if (Math.random() < 0.18) {
                        events.push({ minute: m, phase: phaseLabel, type: 'var', text: `🖥️ CHECAGEM DO VAR: Possível impedimento no gol de ${scorer} (${homeTeam.name})...` });
                        if (Math.random() < 0.65) {
                            homeGoals++; homeXg += xgShot;
                            events.push({ minute: m, phase: phaseLabel, type: 'goal', side: 'home', text: `⚽ GOL CONFIRMADO PELO VAR! ${scorer} marca para o ${homeTeam.name.toUpperCase()}! (xG: ${xgShot})` });
                        } else {
                            events.push({ minute: m, phase: phaseLabel, type: 'foul', text: `❌ GOL ANULADO! O VAR flagrou impedimento milimétrico de ${scorer}.` });
                        }
                    } else {
                        homeGoals++; homeXg += xgShot;
                        events.push({ minute: m, phase: phaseLabel, type: 'goal', side: 'home', text: `⚽ GOOOOOL DO ${homeTeam.name.toUpperCase()}! ${scorer} estufa as redes! (xG: ${xgShot})` });
                    }
                } else if (roll > 1 - 0.020 * (awayProb * 1.7)) {
                    const scorer = getRandomPlayerName(awayTeam);
                    const xgShot = Number((Math.random() * 0.45 + 0.25).toFixed(2));
                    if (Math.random() < 0.18) {
                        events.push({ minute: m, phase: phaseLabel, type: 'var', text: `🖥️ CHECAGEM DO VAR: Possível impedimento no gol de ${scorer} (${awayTeam.name})...` });
                        if (Math.random() < 0.65) {
                            awayGoals++; awayXg += xgShot;
                            events.push({ minute: m, phase: phaseLabel, type: 'goal', side: 'away', text: `⚽ GOL CONFIRMADO PELO VAR! ${scorer} marca para o ${awayTeam.name.toUpperCase()}! (xG: ${xgShot})` });
                        } else {
                            events.push({ minute: m, phase: phaseLabel, type: 'foul', text: `❌ GOL ANULADO! O VAR flagrou impedimento milimétrico de ${scorer}.` });
                        }
                    } else {
                        awayGoals++; awayXg += xgShot;
                        events.push({ minute: m, phase: phaseLabel, type: 'goal', side: 'away', text: `⚽ GOOOOOL DO ${awayTeam.name.toUpperCase()}! ${scorer} manda para o fundo do gol! (xG: ${xgShot})` });
                    }
                } 
                else if (roll >= 0.05 && roll < 0.11) {
                    const isHome = Math.random() < homeProb;
                    const team = isHome ? homeTeam : awayTeam;
                    if (isHome) homeCorners++; else awayCorners++;
                    events.push({ minute: m, phase: phaseLabel, type: 'corner', side: isHome ? 'home' : 'away', text: `🚩 Escanteio perigoso levantado na área a favor do ${team.name}!` });
                } 
                else if (roll >= 0.11 && roll < 0.19) {
                    const isHome = Math.random() < 0.5;
                    const team = isHome ? homeTeam : awayTeam;
                    const player = getRandomPlayerName(team);
                    if (isHome) homeFouls++; else awayFouls++;
                    const cardRoll = Math.random();
                    if (cardRoll < 0.25) {
                        if (isHome) homeCards++; else awayCards++;
                        events.push({ minute: m, phase: phaseLabel, type: 'card', side: isHome ? 'home' : 'away', text: `🟨 CARTÃO AMARELO! ${player} (${team.name}) recebe advertência por falta dura.` });
                    } else if (cardRoll < 0.28) {
                        if (isHome) homeCards++; else awayCards++;
                        events.push({ minute: m, phase: phaseLabel, type: 'card', side: isHome ? 'home' : 'away', text: `🟥 CARTÃO VERMELHO DIRETO! ${player} (${team.name}) está expulso de campo!` });
                    } else {
                        events.push({ minute: m, phase: phaseLabel, type: 'foul', side: isHome ? 'home' : 'away', text: `🛑 Falta marcada a favor de ${isHome ? awayTeam.name : homeTeam.name}.` });
                    }
                }
            }

            events.push({
                minute: endMin,
                phase: isEndHalftime ? 'INTERVALO' : phaseLabel,
                type: isEndHalftime ? 'halftime' : 'info',
                text: isEndHalftime ? `⏸️ FIM DO ${phaseLabel}! Intervalo de jogo.` : `⏱️ Fim do ${phaseLabel}.`
            });
        }

        simulatePeriod(0, 45, '1º TEMPO', true);
        simulatePeriod(45, 90, '2º TEMPO', false);

        if (allowExtraTime && homeGoals === awayGoals) {
            events.push({ minute: 90, phase: 'PRORROGAÇÃO', type: 'halftime', text: `⚖️ TUDO IGUAL NOS 90 MINUTOS! Vamos para a PRORROGAÇÃO!` });
            simulatePeriod(90, 105, '1º T. PRORROGAÇÃO', true);
            simulatePeriod(105, 120, '2º T. PRORROGAÇÃO', false);
        }

        return {
            events,
            totals: {
                homeGoals, awayGoals, homeCorners, awayCorners,
                homeFouls, awayFouls, homeCards, awayCards, homeSubs, awaySubs,
                homeXg: homeXg.toFixed(2), awayXg: awayXg.toFixed(2)
            }
        };
    }

    simulateBtn?.addEventListener('click', () => {
        playSound('whistle');
        startCrowdAmbience();

        if (allTeams.length < 2) { 
            showCustomConfirm("Aviso Tático", "Cadastre pelo menos 2 clubes para iniciar a partida.", () => {});
            return; 
        }

        if (simInterval) clearInterval(simInterval);
        isMatchPausedForHalftime = false;
        halftimeControlBar?.classList.add('hidden');
        matchEventBanner?.classList.add('hidden');

        const homeTeam = allTeams[homeIndex];
        const awayTeam = allTeams[awayIndex];
        const mode = document.querySelector('input[name="simMode"]:checked').value;
        const speedMultiplier = Number(document.querySelector('input[name="simSpeed"]:checked')?.value || 1.0);
        const allowExtra = document.getElementById('allowExtraTime').checked;

        // Calcula o intervalo com base na velocidade escolhida (0.5x = 900ms, 1.0x = 450ms, 2.0x = 225ms, 3.0x = 150ms)
        const baseIntervalMs = 450;
        const currentIntervalMs = baseIntervalMs / speedMultiplier;

        const matchData = generateMatchTimeline(homeTeam, awayTeam, allowExtra);
        const container = document.getElementById('matchResultContainer');
        const eventsList = document.getElementById('eventsList');

        container.classList.remove('hidden');
        eventsList.innerHTML = '';

        document.getElementById('resHomeName').innerText = homeTeam.name.substring(0, 3).toUpperCase();
        document.getElementById('resAwayName').innerText = awayTeam.name.substring(0, 3).toUpperCase();

        if (mode === 'instant') {
            skipSimBtn.classList.add('hidden');
            document.getElementById('resHomeGoals').innerText = matchData.totals.homeGoals;
            document.getElementById('resAwayGoals').innerText = matchData.totals.awayGoals;
            document.getElementById('matchPhaseBadge').innerText = 'ENCERRADO';
            document.getElementById('matchMinuteDisplay').innerText = allowExtra && matchData.events.some(e => e.minute > 90) ? "120'" : "90'";
            document.getElementById('resHomeXg').innerText = matchData.totals.homeXg;
            document.getElementById('resAwayXg').innerText = matchData.totals.awayXg;
            document.getElementById('statCorners').innerText = `${matchData.totals.homeCorners} - ${matchData.totals.awayCorners}`;
            document.getElementById('statFouls').innerText = `${matchData.totals.homeFouls} - ${matchData.totals.awayFouls}`;
            document.getElementById('statCards').innerText = `${matchData.totals.homeCards} - ${matchData.totals.awayCards}`;
            document.getElementById('statSubs').innerText = `${matchData.totals.homeSubs} - ${matchData.totals.awaySubs}`;

            matchData.events.forEach(ev => {
                const li = document.createElement('li');
                if (ev.type === 'goal') li.classList.add('goal-event');
                if (ev.type === 'card') li.classList.add('card-event');
                if (ev.type === 'var') li.classList.add('var-event');
                if (ev.type === 'sub') li.classList.add('sub-event');
                if (ev.type === 'penalty') li.classList.add('penalty-event');
                li.innerHTML = `<strong>[${ev.minute}']</strong> ${ev.text}`;
                eventsList.appendChild(li);
            });
            if (matchData.totals.homeGoals > 0 || matchData.totals.awayGoals > 0) playSound('goal');
            stopCrowdAmbience();
        } else {
            skipSimBtn.classList.remove('hidden');
            let liveHomeGoals = 0, liveAwayGoals = 0;
            let liveCorners = [0, 0], liveFouls = [0, 0], liveCards = [0, 0], liveSubs = [0, 0];
            let step = 0;

            document.getElementById('resHomeGoals').innerText = '0';
            document.getElementById('resAwayGoals').innerText = '0';

            const runSimulationLoop = () => {
                simInterval = setInterval(() => {
                    if (step >= matchData.events.length) {
                        clearInterval(simInterval);
                        skipSimBtn.classList.add('hidden');
                        document.getElementById('matchPhaseBadge').innerText = 'FIM DE JOGO';
                        document.getElementById('resHomeXg').innerText = matchData.totals.homeXg;
                        document.getElementById('resAwayXg').innerText = matchData.totals.awayXg;
                        playSound('halftime_whistle');
                        showMatchAlertBanner("FIM DE PARTIDA!", "");
                        stopCrowdAmbience();
                        return;
                    }

                    const ev = matchData.events[step];
                    document.getElementById('matchPhaseBadge').innerText = ev.phase;
                    document.getElementById('matchMinuteDisplay').innerText = `${ev.minute}'`;

                    if (ev.type === 'goal') {
                        playSound('goal');
                        showMatchAlertBanner(`⚽ GOOOOOL! ${ev.side === 'home' ? homeTeam.name : awayTeam.name}`, 'goal-alert');
                        if (ev.side === 'home') liveHomeGoals++; else liveAwayGoals++;
                        document.getElementById('resHomeGoals').innerText = liveHomeGoals;
                        document.getElementById('resAwayGoals').innerText = liveAwayGoals;
                    } else if (ev.type === 'var') {
                        playSound('var');
                        showMatchAlertBanner("🖥️ REVISÃO DO VAR EM ANDAMENTO", 'var-alert');
                    } else if (ev.type === 'penalty') {
                        playSound('whistle');
                        showMatchAlertBanner("⚠️ PÊNALTI MARCADO!", '');
                    } else if (ev.type === 'sub') {
                        playSound('sub');
                        ev.side === 'home' ? liveSubs[0]++ : liveSubs[1]++;
                    } else if (ev.type === 'corner') {
                        ev.side === 'home' ? liveCorners[0]++ : liveCorners[1]++;
                    } else if (ev.type === 'foul') {
                        playSound('foul');
                        ev.side === 'home' ? liveFouls[0]++ : liveFouls[1]++;
                    } else if (ev.type === 'card') {
                        playSound('foul');
                        ev.side === 'home' ? liveFouls[0]++ : liveFouls[1]++;
                        ev.side === 'home' ? liveCards[0]++ : liveCards[1]++;
                    }

                    document.getElementById('statCorners').innerText = `${liveCorners[0]} - ${liveCorners[1]}`;
                    document.getElementById('statFouls').innerText = `${liveFouls[0]} - ${liveFouls[1]}`;
                    document.getElementById('statCards').innerText = `${liveCards[0]} - ${liveCards[1]}`;
                    document.getElementById('statSubs').innerText = `${liveSubs[0]} - ${liveSubs[1]}`;

                    const li = document.createElement('li');
                    if (ev.type === 'goal') li.classList.add('goal-event');
                    if (ev.type === 'card') li.classList.add('card-event');
                    if (ev.type === 'var') li.classList.add('var-event');
                    if (ev.type === 'sub') li.classList.add('sub-event');
                    if (ev.type === 'penalty') li.classList.add('penalty-event');
                    li.innerHTML = `<strong>[${ev.minute}']</strong> ${ev.text}`;
                    eventsList.prepend(li);
                    step++;

                    if (ev.type === 'halftime') {
                        playSound('halftime_whistle');
                        const autoAdvance = document.getElementById('autoHalftimeToggle')?.checked;
                        if (!autoAdvance) {
                            clearInterval(simInterval);
                            isMatchPausedForHalftime = true;
                            showMatchAlertBanner("⏸️ INTERVALO! AGUARDANDO RETORNO PARA O PRÓXIMO TEMPO", "");
                            halftimeControlBar?.classList.remove('hidden');
                        } else {
                            showMatchAlertBanner("⏸️ INTERVALO! AVANÇANDO AUTOMATICAMENTE...", "");
                        }
                    }
                }, currentIntervalMs);
            };

            runSimulationLoop();

            resumeMatchBtn.onclick = () => {
                playSound('whistle');
                isMatchPausedForHalftime = false;
                halftimeControlBar?.classList.add('hidden');
                matchEventBanner?.classList.add('hidden');
                runSimulationLoop();
            };

            skipSimBtn.onclick = () => {
                playSound('click');
                clearInterval(simInterval);
                isMatchPausedForHalftime = false;
                halftimeControlBar?.classList.add('hidden');
                matchEventBanner?.classList.add('hidden');

                while (step < matchData.events.length) {
                    const ev = matchData.events[step];
                    if (ev.type === 'goal') {
                        if (ev.side === 'home') liveHomeGoals++; else liveAwayGoals++;
                    } else if (ev.type === 'corner') {
                        ev.side === 'home' ? liveCorners[0]++ : liveCorners[1]++;
                    } else if (ev.type === 'foul') {
                        ev.side === 'home' ? liveFouls[0]++ : liveFouls[1]++;
                    } else if (ev.type === 'card') {
                        ev.side === 'home' ? liveFouls[0]++ : liveFouls[1]++;
                        ev.side === 'home' ? liveCards[0]++ : liveCards[1]++;
                    } else if (ev.type === 'sub') {
                        ev.side === 'home' ? liveSubs[0]++ : liveSubs[1]++;
                    }

                    const li = document.createElement('li');
                    if (ev.type === 'goal') li.classList.add('goal-event');
                    if (ev.type === 'card') li.classList.add('card-event');
                    if (ev.type === 'var') li.classList.add('var-event');
                    if (ev.type === 'sub') li.classList.add('sub-event');
                    if (ev.type === 'penalty') li.classList.add('penalty-event');
                    li.innerHTML = `<strong>[${ev.minute}']</strong> ${ev.text}`;
                    eventsList.prepend(li);
                    step++;
                }

                document.getElementById('resHomeGoals').innerText = liveHomeGoals;
                document.getElementById('resAwayGoals').innerText = liveAwayGoals;
                document.getElementById('statCorners').innerText = `${liveCorners[0]} - ${liveCorners[1]}`;
                document.getElementById('statFouls').innerText = `${liveFouls[0]} - ${liveFouls[1]}`;
                document.getElementById('statCards').innerText = `${liveCards[0]} - ${liveCards[1]}`;
                document.getElementById('statSubs').innerText = `${liveSubs[0]} - ${liveSubs[1]}`;
                document.getElementById('matchPhaseBadge').innerText = 'FIM DE JOGO';
                document.getElementById('matchMinuteDisplay').innerText = allowExtra && matchData.events.some(e => e.minute > 90) ? "120'" : "90'";
                document.getElementById('resHomeXg').innerText = matchData.totals.homeXg;
                document.getElementById('resAwayXg').innerText = matchData.totals.awayXg;

                skipSimBtn.classList.add('hidden');
                stopCrowdAmbience();
            };
        }
    });

    // 7. IMPORTAÇÃO DE ARQUIVOS
    const importFileInput = document.getElementById('importFile');
    const dropzoneBox = document.getElementById('dropzoneBox');
    const dropzoneText = document.getElementById('dropzoneText');
    const importBtn = document.getElementById('importBtn');

    if (importFileInput) {
        importFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                playSound('click');
                dropzoneText.innerText = `📄 Arquivo pronto: ${file.name}`;
                dropzoneBox.classList.add('file-ready');
            }
        });
    }

    if (importBtn) {
        importBtn.addEventListener('click', () => {
            playSound('click');
            const file = importFileInput.files[0];
            if (!file) { 
                showCustomConfirm("Aviso Tático", "Selecione um arquivo primeiro para importar.", () => {});
                return; 
            }

            const reader = new FileReader();
            const fileName = file.name.toLowerCase();

            reader.onload = (ev) => {
                try {
                    let teamData = {};
                    const content = ev.target.result;

                    if (fileName.endsWith('.json')) {
                        teamData = JSON.parse(content);
                        if (!teamData.id) teamData.id = Date.now();
                    } else if (fileName.endsWith('.csv') || fileName.endsWith('.txt')) {
                        const lines = content.split('\n').filter(l => l.trim() !== '');
                        const parts = lines[0].split(',').map(p => p.trim());
                        teamData = {
                            id: Date.now(),
                            name: parts[0] || 'Time Importado',
                            country: parts[1] || 'Internacional',
                            attack: Number(parts[2]) || 82,
                            defense: Number(parts[3]) || 80,
                            players: []
                        };
                        for (let i = 1; i < lines.length; i++) {
                            const pParts = lines[i].split(',').map(p => p.trim());
                            if (pParts.length >= 2) {
                                teamData.players.push({
                                    id: Date.now() + i,
                                    name: pParts[0],
                                    position: pParts[1] || 'MEI',
                                    overall: Number(pParts[2]) || 78,
                                    market_value: Number(pParts[3]) || 20000000
                                });
                            }
                        }
                    } else {
                        showCustomConfirm("Erro", "Formato de arquivo não suportado.", () => {});
                        return;
                    }

                    allTeams.push(teamData);
                    importFileInput.value = '';
                    dropzoneText.innerText = 'Arraste o arquivo ou clique para selecionar';
                    dropzoneBox.classList.remove('file-ready');
                    refreshUI();

                    triggerStadiumCelebration(teamData.name, "Elenco importado com sucesso para o torneio!");
                } catch (err) {
                    showCustomConfirm("Erro", "Erro ao processar o arquivo.", () => {});
                }
            };
            reader.readAsText(file);
        });
    }
});
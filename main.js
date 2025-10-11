/*
High-level game implementation for Color Sort.
Features:
- Home and Game screens
- Procedural level generation (25+)
- Drag/tap interactions with valid move enforcement
- Undo/redo stack
- Hint suggestion
- Auto-advance when completed
- Responsive layout tuned by container width
- Simple SFX and particles
*/

(() => {
    const screenHome = document.getElementById('screenHome');
    const screenGame = document.getElementById('screenGame');
    const btnPlay = document.getElementById('btnPlay');
    const btnHome = document.getElementById('btnHome');
    const btnSettings = document.getElementById('btnSettings');
    const btnSettingsTop = document.getElementById('btnSettingsTop');
    const modalSettings = document.getElementById('modalSettings');
    const btnCloseSettings = document.getElementById('btnCloseSettings');
    const toggleSound = document.getElementById('toggleSound');
    const toggleHaptics = document.getElementById('toggleHaptics');
    const btnSound = document.getElementById('btnSound');

    const board = document.getElementById('board');
    const particles = document.getElementById('particles');

    const lblLevel = document.getElementById('lblLevel');
    const lblLevelMax = document.getElementById('lblLevelMax');
    const lblMoves = document.getElementById('lblMoves');
    const lblTime = document.getElementById('lblTime');

    const btnUndo = document.getElementById('btnUndo');
    const btnRedo = document.getElementById('btnRedo');
    const btnHint = document.getElementById('btnHint');

    const sfxMove = document.getElementById('sfxMove');
    const sfxWin = document.getElementById('sfxWin');

    const MAX_LEVELS = 40;
    lblLevelMax.textContent = String(MAX_LEVELS);

    const palette = [
        '#ef4444','#f97316','#f59e0b','#eab308','#84cc16','#22c55e','#10b981','#14b8a6',
        '#06b6d4','#0ea5e9','#3b82f6','#6366f1','#8b5cf6','#a855f7','#d946ef','#ec4899',
        '#f43f5e','#f472b6','#fb7185','#e879f9','#fde047','#a3e635','#34d399'
    ];

    let settings = {
        sound: true,
        haptics: true,
    };

    function vibrate(ms) {
        if (!settings.haptics) return;
        try { navigator.vibrate?.(ms); } catch {}
    }

    function playSfx(audio) {
        if (!settings.sound) return;
        try { audio.currentTime = 0; audio.play(); } catch {}
    }

    // Game state
    let levels = [];
    let levelIndex = 0;
    let moves = 0;
    let startTime = 0;
    let timerInterval = null;

    let undoStack = [];
    let redoStack = [];

    // Tube capacity is constant within a level
    function createLevel(seed) {
        const rng = mulberry32(seed);
        // Increase difficulty: tubes 5 -> 12, colors 3 -> 10
        const difficulty = Math.min(MAX_LEVELS - 1, levelIndex);
        const numColors = clamp(3 + Math.floor(difficulty * 7 / (MAX_LEVELS - 1)), 3, 10);
        const tubeCapacity = clamp(4 + Math.floor(difficulty * 1 / (MAX_LEVELS - 1)), 4, 5);
        const extraTubes = 2; // two empty helper tubes
        const numTubes = numColors + extraTubes + Math.floor(difficulty * 1 / (MAX_LEVELS - 1));

        // Build color stacks (each color has tubeCapacity balls)
        const colors = shuffle(Array.from({length: numColors}, (_, i) => i), rng);
        const balls = [];
        for (let c of colors) {
            for (let k = 0; k < tubeCapacity; k++) balls.push(c);
        }
        // Distribute into tubes (numTubes, last extraTubes will be empty)
        const tubes = Array.from({length: numTubes}, () => []);
        // Fill only first numTubes - extraTubes
        for (let i = 0; i < (numTubes - extraTubes) * tubeCapacity; i++) {
            const choice = Math.floor(rng() * (numTubes - extraTubes));
            if (tubes[choice].length < tubeCapacity) {
                tubes[choice].push(balls[i % balls.length]);
            } else {
                // find next available
                let placed = false;
                for (let t = 0; t < numTubes - extraTubes; t++) {
                    if (tubes[t].length < tubeCapacity) {
                        tubes[t].push(balls[i % balls.length]);
                        placed = true; break;
                    }
                }
                if (!placed) break;
            }
        }
        // Ensure solvable-ish by shuffling within capacity; we'll rely on randomness and rules
        for (let t = 0; t < numTubes - extraTubes; t++) tubes[t] = shuffle(tubes[t], rng);

        return { tubes, tubeCapacity, numColors };
    }

    function generateLevels() {
        levels = [];
        const baseSeed = Math.floor(Math.random() * 1e9);
        for (let i = 0; i < MAX_LEVELS; i++) {
            levelIndex = i; // temporarily set to scale difficulty
            levels.push(createLevel(baseSeed + i));
        }
        levelIndex = 0;
    }

    function startLevel(index) {
        levelIndex = index;
        const level = cloneLevel(levels[index]);
        game.tubes = level.tubes;
        game.tubeCapacity = level.tubeCapacity;
        game.numColors = level.numColors;
        moves = 0; lblMoves.textContent = '0';
        lblLevel.textContent = String(index + 1);
        startTimer();
        undoStack = []; redoStack = [];
        layoutBoard();
    }

    function startTimer() {
        if (timerInterval) clearInterval(timerInterval);
        startTime = Date.now();
        timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            lblTime.textContent = fmtTime(elapsed);
        }, 250);
    }

    function stopTimer() { if (timerInterval) { clearInterval(timerInterval); timerInterval = null; } }

    const game = {
        tubes: [],
        tubeCapacity: 4,
        numColors: 3,
        selected: null, // {tubeIndex}
    };

    function isCompleted() {
        return game.tubes.every(t => t.length === 0 || (t.length === game.tubeCapacity && t.every(v => v === t[0])));
    }

    function canMove(from, to) {
        if (from === to) return false;
        const src = game.tubes[from];
        const dst = game.tubes[to];
        if (!src?.length) return false;
        if (dst.length >= game.tubeCapacity) return false;
        const ball = src[src.length - 1];
        if (dst.length === 0) return true;
        const dstTop = dst[dst.length - 1];
        return dstTop === ball;
    }

    function moveBall(from, to, record = true) {
        if (!canMove(from, to)) return false;
        const ball = game.tubes[from].pop();
        game.tubes[to].push(ball);
        if (record) {
            undoStack.push({from, to});
            redoStack = [];
            moves++; lblMoves.textContent = String(moves);
        }
        playSfx(sfxMove); vibrate(10);
        renderMoveAnimation(from, to, ball);
        if (isCompleted()) onLevelCompleted();
        return true;
    }

    function onLevelCompleted() {
        stopTimer();
        playSfx(sfxWin); vibrate(40);
        burstParticles();
        setTimeout(() => {
            if (levelIndex + 1 < MAX_LEVELS) {
                startLevel(levelIndex + 1);
            } else {
                // loop
                generateLevels();
                startLevel(0);
            }
        }, 600);
    }

    function undo() {
        const last = undoStack.pop();
        if (!last) return;
        const {from, to} = last;
        redoStack.push({from, to});
        // reverse move without recording
        const ball = game.tubes[to].pop();
        game.tubes[from].push(ball);
        moves = Math.max(0, moves - 1); lblMoves.textContent = String(moves);
        layoutBoard();
    }

    function redo() {
        const step = redoStack.pop();
        if (!step) return;
        moveBall(step.from, step.to, true);
    }

    function hint() {
        // Simple heuristic: find any legal move that increases homogeneity or fills to completion
        for (let i = 0; i < game.tubes.length; i++) {
            for (let j = 0; j < game.tubes.length; j++) {
                if (canMove(i, j)) {
                    glowTube(i); glowTube(j);
                    return {from: i, to: j};
                }
            }
        }
        return null;
    }

    function glowTube(index) {
        const el = board.querySelector(`[data-tube="${index}"] .tube-inner`);
        if (!el) return;
        el.classList.add('ring-2','ring-emerald-400/70');
        setTimeout(() => el.classList.remove('ring-2','ring-emerald-400/70'), 600);
    }

    // Rendering and layout
    function layoutBoard() {
        board.innerHTML = '';
        const containerWidth = board.parentElement.clientWidth;
        const maxCols = containerWidth < 420 ? 3 : containerWidth < 640 ? 4 : containerWidth < 900 ? 5 : 6;
        const cols = Math.min(maxCols, game.tubes.length);
        board.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;

        const tubeHeight = Math.max(220, Math.min(380, Math.floor(window.innerHeight * 0.45)));
        const ballSize = Math.max(22, Math.min(44, Math.floor(tubeHeight / (game.tubeCapacity + 1))));

        game.tubes.forEach((tube, idx) => {
            const tubeEl = document.createElement('div');
            tubeEl.className = 'tube flex items-end justify-center';
            tubeEl.dataset.tube = String(idx);

            const inner = document.createElement('div');
            inner.className = 'tube-inner relative bg-white/10 backdrop-blur-sm border border-white/10 rounded-[18px] mx-auto';
            inner.style.width = `${ballSize * 2.2}px`;
            inner.style.height = `${tubeHeight}px`;
            inner.style.padding = `${Math.floor(ballSize*0.4)}px`;

            const hole = document.createElement('div');
            hole.className = 'absolute -top-3 left-1/2 -translate-x-1/2 w-1/2 h-3 bg-white/10 rounded-t-full';
            inner.appendChild(hole);

            const stack = document.createElement('div');
            stack.className = 'relative w-full';
            stack.style.height = `${ballSize * game.tubeCapacity + Math.floor(ballSize*0.2)}px`;

            tube.forEach((colorIndex, levelIdx) => {
                const y = game.tubeCapacity - tube.length + levelIdx;
                const ball = document.createElement('div');
                ball.className = 'ball absolute left-1/2 -translate-x-1/2 rounded-full shadow-lg';
                ball.style.width = `${ballSize}px`;
                ball.style.height = `${ballSize}px`;
                ball.style.bottom = `${y * ballSize}px`;
                const color = palette[colorIndex % palette.length];
                ball.style.background = `radial-gradient(circle at 35% 30%, #ffffff66, #ffffff22 20%, ${color})`;
                ball.dataset.color = String(colorIndex);
                stack.appendChild(ball);
            });

            inner.appendChild(stack);
            tubeEl.appendChild(inner);
            board.appendChild(tubeEl);
        });

        wireInteractions();
    }

    function renderMoveAnimation(from, to, colorIndex) {
        // Re-render to compute positions
        layoutBoard();
        const fromEl = board.querySelector(`[data-tube="${from}"] .tube-inner`);
        const toEl = board.querySelector(`[data-tube="${to}"] .tube-inner`);
        if (!fromEl || !toEl) return;
        // Add bounce to destination top ball
        const toStack = toEl.querySelector('.relative.w-full');
        const topBall = toStack?.lastElementChild;
        if (topBall) {
            topBall.classList.add('bounce','glow');
            setTimeout(() => topBall.classList.remove('bounce','glow'), 380);
        }
    }

    function burstParticles() {
        const rect = board.getBoundingClientRect();
        for (let i = 0; i < 28; i++) {
            const dot = document.createElement('div');
            dot.className = 'particle';
            const color = palette[Math.floor(Math.random()*palette.length)];
            dot.style.background = color;
            dot.style.left = rect.left + rect.width/2 + 'px';
            dot.style.top = rect.top + rect.height/2 + 'px';
            const tx = (Math.random()-0.5) * rect.width * 0.6;
            const ty = (Math.random()-0.4) * rect.height * 0.6;
            dot.style.setProperty('--tx', `${tx}px`);
            dot.style.setProperty('--ty', `${ty}px`);
            dot.style.animation = 'pop 700ms ease forwards';
            particles.appendChild(dot);
            setTimeout(() => dot.remove(), 800);
        }
    }

    function wireInteractions() {
        // Clear listeners by recreating elements each render; add tap/click
        const tubes = board.querySelectorAll('[data-tube]');
        tubes.forEach(el => {
            el.addEventListener('click', () => onTubeTap(Number(el.dataset.tube)));
            // Basic drag via pointer events
            el.addEventListener('pointerdown', (e) => onPointerDown(e, Number(el.dataset.tube)));
        });
    }

    function onTubeTap(index) {
        const sel = game.selected;
        if (sel == null) {
            if (game.tubes[index].length === 0) return; // nothing to pick
            game.selected = index;
            highlightSelected(index, true);
        } else if (sel === index) {
            highlightSelected(index, false);
            game.selected = null;
        } else {
            if (moveBall(sel, index, true)) {
                highlightSelected(sel, false);
                game.selected = null;
            } else {
                // feedback
                shakeTube(index);
            }
        }
    }

    function onPointerDown(e, index) {
        if (game.tubes[index].length === 0) return;
        const start = {x: e.clientX, y: e.clientY};
        let moved = false;
        const onMove = (ev) => {
            if (!moved && (Math.abs(ev.clientX - start.x) > 6 || Math.abs(ev.clientY - start.y) > 6)) moved = true;
        };
        const onUp = (ev) => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            if (!moved) { onTubeTap(index); return; }
            // drop to nearest tube center
            const pt = {x: ev.clientX, y: ev.clientY};
            const tubes = Array.from(board.querySelectorAll('[data-tube] .tube-inner'));
            let best = {idx: -1, d: 1e9};
            tubes.forEach((el, i) => {
                const r = el.getBoundingClientRect();
                const cx = r.left + r.width/2, cy = r.top + r.height*0.33;
                const d = Math.hypot(cx-pt.x, cy-pt.y);
                if (d < best.d) best = {idx: i, d};
            });
            if (best.idx >= 0) {
                if (game.selected == null) game.selected = index;
                onTubeTap(best.idx);
            }
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
    }

    function highlightSelected(index, on) {
        const el = board.querySelector(`[data-tube="${index}"] .tube-inner`);
        if (!el) return;
        el.classList.toggle('highlight', on);
    }

    function shakeTube(index) {
        const el = board.querySelector(`[data-tube="${index}"] .tube-inner`);
        if (!el) return;
        el.style.transform = 'translateX(-4px)';
        setTimeout(() => el.style.transform = 'translateX(4px)', 60);
        setTimeout(() => el.style.transform = 'translateX(0)', 120);
        vibrate(15);
    }

    // Utils
    function cloneLevel(l) { return { tubes: l.tubes.map(t => t.slice()), tubeCapacity: l.tubeCapacity, numColors: l.numColors }; }
    function shuffle(arr, rng=Math.random) { const a = arr.slice(); for (let i=a.length-1;i>0;i--){ const j = Math.floor(rng()* (i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
    function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
    function fmtTime(s){ const m = Math.floor(s/60); const ss= s%60; return `${m}:${String(ss).padStart(2,'0')}`; }
    function mulberry32(a){ return function(){ let t = a += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; } }

    // Buttons and settings
    function showScreen(id) {
        screenHome.classList.remove('active');
        screenGame.classList.remove('active');
        if (id === 'home') screenHome.classList.add('active'); else screenGame.classList.add('active');
    }

    btnPlay?.addEventListener('click', () => { showScreen('game'); startGame(); });
    btnHome?.addEventListener('click', () => { showScreen('home'); stopTimer(); });
    btnSettings?.addEventListener('click', () => openSettings());
    btnSettingsTop?.addEventListener('click', () => openSettings());
    btnCloseSettings?.addEventListener('click', () => closeSettings());
    modalSettings?.addEventListener('click', (e) => { if (e.target === modalSettings) closeSettings(); });
    toggleSound?.addEventListener('change', () => { settings.sound = toggleSound.checked; btnSound.textContent = `Sound: ${settings.sound? 'On':'Off'}`; });
    toggleHaptics?.addEventListener('change', () => { settings.haptics = toggleHaptics.checked; });
    btnSound?.addEventListener('click', () => { settings.sound = !settings.sound; toggleSound.checked = settings.sound; btnSound.textContent = `Sound: ${settings.sound? 'On':'Off'}`; });

    btnUndo?.addEventListener('click', () => undo());
    btnRedo?.addEventListener('click', () => redo());
    btnHint?.addEventListener('click', () => hint());

    function openSettings() { modalSettings.classList.remove('hidden'); modalSettings.classList.add('flex'); }
    function closeSettings() { modalSettings.classList.add('hidden'); modalSettings.classList.remove('flex'); }

    window.addEventListener('resize', () => layoutBoard());

    function startGame() {
        generateLevels();
        startLevel(0);
    }

    // Start on home screen; wait for Play
})();



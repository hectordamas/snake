/* ----------------------------------------------------
   CYBERSNAKE: Main Game Orchestrator & Logic Loop
   ---------------------------------------------------- */


class CyberSnakeGame {
    constructor() {
        // Core subsystems
        this.settings = new GameSettings();
        this.sound = new SoundManager(this.settings);
        
        this.canvas = document.getElementById('game-canvas');
        this.renderer = new GameRenderer(this.canvas, this.settings);
        
        // Game State Variables
        this.state = 'START'; // START, PLAYING, PAUSED, GAMEOVER
        
        this.snake = {
            body: [],       // Array of {x, y}
            direction: { x: 0, y: -1 }, // Current moving vector
            nextDirection: { x: 0, y: -1 }, // Direction to set next tick
            growsPending: 0
        };
        
        this.foods = []; // Array of {x, y, type, points, timer}
        
        // Power-ups and Status
        this.activeSpeedPowerup = 0; // remaining frames/ms
        this.activeShield = false;
        this.invulnerabilityTime = 0; // milliseconds of invul flash
        
        // Score & Combos
        this.score = 0;
        this.comboMultiplier = 1.0;
        this.comboDecayTimer = 0; // ms remaining before combo resets
        this.maxComboReached = 1.0;
        this.applesEatenCount = 0;
        
        // Loop controls
        this.lastTime = 0;
        this.timeAccumulator = 0;
        this.currentFps = 12;
        
        // Screen shake intensity timer
        this.screenShakeTime = 0;
        this.canvasWrapper = document.getElementById('canvas-wrapper');

        // Setup events
        this.initDOM();
        this.initControls();
        
        // Apply starting translations & settings
        this.settings.applyTranslations();
        this.applySettingsUI();
        this.renderHistory();

        // Responsive resizing
        this.renderer.resize();
        window.addEventListener('resize', () => this.renderer.resize());

        // Launch animation loop
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    // Bind DOM button listeners
    initDOM() {
        // Lang button
        document.getElementById('btn-lang').addEventListener('click', (e) => {
            this.sound.playClick();
            const nextLang = this.settings.language === 'ES' ? 'EN' : 'ES';
            this.settings.setLanguage(nextLang);
            this.renderHistory();
        });

        // Sound toggle button
        const btnSound = document.getElementById('btn-sound');
        btnSound.addEventListener('click', () => {
            this.settings.soundEnabled = !this.settings.soundEnabled;
            this.settings.saveSettings();
            this.sound.playClick();
            
            if (this.settings.soundEnabled) {
                btnSound.classList.add('active');
                btnSound.querySelector('.icon').innerText = '🔊';
            } else {
                btnSound.classList.remove('active');
                btnSound.querySelector('.icon').innerText = '🔇';
            }
        });

        // Setup active sound icon on load
        if (!this.settings.soundEnabled) {
            btnSound.classList.remove('active');
            btnSound.querySelector('.icon').innerText = '🔇';
        }

        // Start Screen Buttons
        document.getElementById('btn-start').addEventListener('click', () => {
            this.sound.playClick();
            this.startGame();
        });

        // Pause Menu Buttons
        document.getElementById('btn-resume').addEventListener('click', () => {
            this.sound.playClick();
            this.resumeGame();
        });
        document.getElementById('btn-restart-pause').addEventListener('click', () => {
            this.sound.playClick();
            this.startGame();
        });

        // Game Over Buttons
        document.getElementById('btn-retry').addEventListener('click', () => {
            this.sound.playClick();
            this.startGame();
        });
        
        document.getElementById('btn-share').addEventListener('click', () => {
            this.sound.playClick();
            this.shareScore();
        });

        // Difficulty select
        const diffButtons = document.querySelectorAll('[data-diff]');
        diffButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (this.state === 'PLAYING') return; // block config mid-game
                this.sound.playClick();
                diffButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.settings.difficulty = btn.dataset.diff;
                this.settings.saveSettings();
            });
        });

        // Map select
        const mapButtons = document.querySelectorAll('[data-map]');
        mapButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (this.state === 'PLAYING') return; // block config mid-game
                this.sound.playClick();
                mapButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.settings.map = btn.dataset.map;
                this.settings.saveSettings();
            });
        });

        // Skin select
        const skinButtons = document.querySelectorAll('[data-skin]');
        skinButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.sound.playClick();
                skinButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.settings.skin = btn.dataset.skin;
                this.settings.saveSettings();
            });
        });
    }

    // Set UI buttons active states according to loaded localStorage settings
    applySettingsUI() {
        // Difficulty
        const activeDiff = document.querySelector(`[data-diff="${this.settings.difficulty}"]`);
        if (activeDiff) {
            document.querySelectorAll('[data-diff]').forEach(b => b.classList.remove('active'));
            activeDiff.classList.add('active');
        }
        
        // Map
        const activeMap = document.querySelector(`[data-map="${this.settings.map}"]`);
        if (activeMap) {
            document.querySelectorAll('[data-map]').forEach(b => b.classList.remove('active'));
            activeMap.classList.add('active');
        }
        
        // Skin
        const activeSkin = document.querySelector(`[data-skin="${this.settings.skin}"]`);
        if (activeSkin) {
            document.querySelectorAll('[data-skin]').forEach(b => b.classList.remove('active'));
            activeSkin.classList.add('active');
        }

        // High Score HUD
        this.updateHUDHighScore();
    }

    // Render local score connection history registry
    renderHistory() {
        const listEl = document.getElementById('score-history-list');
        listEl.innerHTML = '';
        
        if (this.settings.history.length === 0) {
            const li = document.createElement('li');
            li.style.justifyContent = 'center';
            li.style.color = 'var(--text-dim)';
            li.innerText = this.settings.translate('history-empty');
            listEl.appendChild(li);
            return;
        }

        this.settings.history.forEach(item => {
            const li = document.createElement('li');
            
            const dateSpan = document.createElement('span');
            dateSpan.className = 'date';
            dateSpan.innerText = item.date;

            const valSpan = document.createElement('span');
            valSpan.className = 'val numeric';
            valSpan.innerText = `${item.score} pts`;

            li.appendChild(dateSpan);
            li.appendChild(valSpan);
            listEl.appendChild(li);
        });
    }

    // Keyboard & D-Pad direction controller listeners
    initControls() {
        // Keyboard inputs
        window.addEventListener('keydown', (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                // Prevent scrolling page when playing
                if (this.state === 'PLAYING') e.preventDefault();
            }

            this.handleInput(e.key);
        });

        // Virtual D-Pad Inputs
        const dpadUp = document.getElementById('dpad-up');
        const dpadDown = document.getElementById('dpad-down');
        const dpadLeft = document.getElementById('dpad-left');
        const dpadRight = document.getElementById('dpad-right');

        dpadUp.addEventListener('click', () => this.handleDirectionChange(0, -1));
        dpadDown.addEventListener('click', () => this.handleDirectionChange(0, 1));
        dpadLeft.addEventListener('click', () => this.handleDirectionChange(-1, 0));
        dpadRight.addEventListener('click', () => this.handleDirectionChange(1, 0));

        // Detect touch screen device to show/hide D-Pad
        if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
            document.getElementById('touch-dpad').classList.remove('hidden');
        }
    }

    handleInput(key) {
        // Handle pause toggles
        if (key === 'Escape' || key.toLowerCase() === 'p') {
            if (this.state === 'PLAYING') {
                this.pauseGame();
            } else if (this.state === 'PAUSED') {
                this.resumeGame();
            }
            return;
        }

        // Arrow and WASD keys
        switch (key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                this.handleDirectionChange(0, -1);
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                this.handleDirectionChange(0, 1);
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                this.handleDirectionChange(-1, 0);
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                this.handleDirectionChange(1, 0);
                break;
            case ' ': // Space key to play or retry
                if (this.state === 'START' || this.state === 'GAMEOVER') {
                    this.sound.playClick();
                    this.startGame();
                } else if (this.state === 'PAUSED') {
                    this.sound.playClick();
                    this.resumeGame();
                }
                break;
        }
    }

    handleDirectionChange(x, y) {
        if (this.state !== 'PLAYING') return;

        // Prevent 180-degree immediate backtracking crash into own throat
        const curDir = this.snake.direction;
        if (x !== 0 && curDir.x !== 0) return;
        if (y !== 0 && curDir.y !== 0) return;

        this.snake.nextDirection = { x, y };
    }

    // Game Loop
    gameLoop(currentTime) {
        if (!this.lastTime) this.lastTime = currentTime;
        let dt = currentTime - this.lastTime;
        this.lastTime = currentTime;

        // Visual screen-shake duration decay
        if (this.screenShakeTime > 0) {
            this.screenShakeTime -= dt;
            if (this.screenShakeTime <= 0) {
                this.canvasWrapper.classList.remove('screen-shake');
            }
        }

        if (this.state === 'PLAYING') {
            // Apply timers decay
            if (this.comboDecayTimer > 0) {
                this.comboDecayTimer -= dt;
                if (this.comboDecayTimer <= 0) {
                    this.comboMultiplier = 1.0;
                    this.updateComboHUD();
                }
            }

            if (this.activeSpeedPowerup > 0) {
                this.activeSpeedPowerup -= dt;
                if (this.activeSpeedPowerup <= 0) {
                    this.sound.playPowerdown();
                    this.renderer.spawnFloatingText(this.snake.body[0].x, this.snake.body[0].y, "OVERCLOCK DOWN", "#ff007f");
                }
            }

            if (this.invulnerabilityTime > 0) {
                this.invulnerabilityTime -= dt;
            }

            // Fixed step physics accumulator
            this.timeAccumulator += dt;
            this.calculateFPS();
            const msPerTick = 1000 / this.currentFps;

            while (this.timeAccumulator >= msPerTick) {
                this.updatePhysics();
                this.timeAccumulator -= msPerTick;
            }
        }

        // Keep rendering visual particles/texts dynamic frame steps at 60fps
        this.renderer.updateEffects();
        this.renderer.draw(
            this.snake, 
            this.foods, 
            this.activeSpeedPowerup > 0, 
            this.activeShield,
            this.settings.getMapConfig()
        );

        requestAnimationFrame((t) => this.gameLoop(t));
    }

    // Compute Speed rate (ticks per second) based on difficulty & active overclocks
    calculateFPS() {
        const speedConfig = this.settings.getSpeedConfig();
        let fps = speedConfig.baseFps;

        // Multiplier speed curves based on snake length to scale difficulty smoothly
        const lengthMod = Math.min(this.snake.body.length * speedConfig.speedStep, 8);
        fps += lengthMod;

        // Apply Speed boost multiplier
        if (this.activeSpeedPowerup > 0) {
            fps *= 1.4; // 40% speed boost
        }

        this.currentFps = Math.min(fps, speedConfig.maxFps);
    }

    // Trigger Screen shake
    triggerScreenShake(duration = 350) {
        this.screenShakeTime = duration;
        this.canvasWrapper.classList.remove('screen-shake');
        // Trigger reflow to restart css animation
        void this.canvasWrapper.offsetWidth;
        this.canvasWrapper.classList.add('screen-shake');
    }

    // Reset game variables and launch connections
    startGame() {
        // Clear modales
        document.getElementById('overlay-start').classList.add('hidden');
        document.getElementById('overlay-pause').classList.add('hidden');
        document.getElementById('overlay-gameover').classList.add('hidden');

        // Init Synth Audio Context on first interactive click
        this.sound.initContext();

        // Setup Snake at center grid, length 3, moving Up
        const gridHalf = Math.floor(this.renderer.gridCount / 2);
        this.snake.body = [
            { x: gridHalf, y: gridHalf },
            { x: gridHalf, y: gridHalf + 1 },
            { x: gridHalf, y: gridHalf + 2 }
        ];
        this.snake.direction = { x: 0, y: -1 };
        this.snake.nextDirection = { x: 0, y: -1 };
        this.snake.growsPending = 0;

        // Reset statistics
        this.score = 0;
        this.comboMultiplier = 1.0;
        this.comboDecayTimer = 0;
        this.maxComboReached = 1.0;
        this.applesEatenCount = 0;

        this.activeSpeedPowerup = 0;
        this.activeShield = false;
        this.invulnerabilityTime = 0;

        this.foods = [];
        this.spawnStandardFood();

        this.updateHUDScore();
        this.updateComboHUD();
        
        // Reset system loops
        this.timeAccumulator = 0;
        this.lastTime = 0;
        
        // Go!
        this.state = 'PLAYING';
    }

    pauseGame() {
        this.state = 'PAUSED';
        document.getElementById('overlay-pause').classList.remove('hidden');
    }

    resumeGame() {
        document.getElementById('overlay-pause').classList.add('hidden');
        this.lastTime = 0; // Prevent huge delta spikes on resume
        this.state = 'PLAYING';
    }

    gameOver() {
        this.state = 'GAMEOVER';
        this.sound.playCrash();
        this.triggerScreenShake(450);

        // Update score records
        const newRecord = this.settings.updateHighScore(this.score);
        this.settings.addHistoryRecord(this.score, this.applesEatenCount, this.maxComboReached.toFixed(1));
        this.settings.saveSettings();

        // Render high score stats
        this.updateHUDHighScore();
        this.renderHistory();

        // Fill Stats Summary in GameOver overlay modal
        document.getElementById('summary-score').innerText = this.score;
        document.getElementById('summary-apples').innerText = this.applesEatenCount;
        document.getElementById('summary-combo').innerText = `x${this.maxComboReached.toFixed(1)}`;

        // Show game over modal screen
        document.getElementById('overlay-gameover').classList.remove('hidden');
    }

    // Tick update game physics
    updatePhysics() {
        this.snake.direction = this.snake.nextDirection;
        const head = this.snake.body[0];
        const nextHead = {
            x: head.x + this.snake.direction.x,
            y: head.y + this.snake.direction.y
        };

        const mapConfig = this.settings.getMapConfig();

        // Wall collisions
        if (mapConfig.hasBorders) {
            if (nextHead.x < 0 || nextHead.x >= this.renderer.gridCount ||
                nextHead.y < 0 || nextHead.y >= this.renderer.gridCount) {
                if (this.handleCollisionSafety()) {
                    return; // Invulnerability/Shield saved them!
                }
                this.gameOver();
                return;
            }
        } else {
            // Wrapping around
            if (nextHead.x < 0) nextHead.x = this.renderer.gridCount - 1;
            else if (nextHead.x >= this.renderer.gridCount) nextHead.x = 0;

            if (nextHead.y < 0) nextHead.y = this.renderer.gridCount - 1;
            else if (nextHead.y >= this.renderer.gridCount) nextHead.y = 0;
        }

        // Inner Map Obstacles collision check
        const hitObstacle = mapConfig.obstacles.some(o => o.x === nextHead.x && o.y === nextHead.y);
        if (hitObstacle) {
            if (this.handleCollisionSafety()) {
                return;
            }
            this.gameOver();
            return;
        }

        // Snake Self-body eating collision check (excluding very tail segment end if not growing)
        const hitSelf = this.snake.body.slice(0, -1).some(segment => segment.x === nextHead.x && segment.y === nextHead.y);
        if (hitSelf) {
            if (this.handleCollisionSafety()) {
                return;
            }
            this.gameOver();
            return;
        }

        // Move head forward
        this.snake.body.unshift(nextHead);

        // Check if eating any food
        let foodEatenIndex = -1;
        for (let i = 0; i < this.foods.length; i++) {
            if (this.foods[i].x === nextHead.x && this.foods[i].y === nextHead.y) {
                foodEatenIndex = i;
                break;
            }
        }

        if (foodEatenIndex !== -1) {
            this.eatFood(foodEatenIndex);
        } else {
            // Keep tail moving
            if (this.snake.growsPending > 0) {
                this.snake.growsPending--;
            } else {
                this.snake.body.pop(); // Remove last segment to keep size
            }
        }

        // Keep food timers going and clear expired special items
        this.updateFoodsTimers();
    }

    // Check if shield or temporary invulnerability saves the player
    handleCollisionSafety() {
        if (this.invulnerabilityTime > 0) {
            // Bounce/Deflect head slightly to give time or let them wrap
            this.renderer.spawnFloatingText(this.snake.body[0].x, this.snake.body[0].y, "GLITCH IMMUNE", "#00f0ff");
            return true;
        }

        if (this.activeShield) {
            this.activeShield = false;
            this.invulnerabilityTime = 1500; // 1.5 seconds invulnerability
            this.triggerScreenShake(200);
            this.sound.playPowerdown();

            const head = this.snake.body[0];
            // Explode cyan shield sparks
            this.renderer.spawnExplosion(head.x, head.y, '#00f0ff', 20, 1.5);
            this.renderer.spawnFloatingText(head.x, head.y, "FIREWALL BREACHED", "#00f0ff");

            return true;
        }

        return false;
    }

    eatFood(index) {
        const food = this.foods[index];
        this.foods.splice(index, 1); // Remove from grid

        // Set growth pending
        this.snake.growsPending += (food.type === 'gold' ? 2 : 1);
        this.applesEatenCount++;

        // Add Points
        let pointsEarned = food.points;
        if (this.activeSpeedPowerup > 0) {
            pointsEarned *= 2; // Overclock points multiplier
        }
        
        // Apply Combo factor
        const totalPoints = Math.round(pointsEarned * this.comboMultiplier);
        this.score += totalPoints;
        this.updateHUDScore();

        // Update Combo counters
        if (food.type === 'gold') {
            this.comboMultiplier += 0.5; // instant combo jump
        } else {
            this.comboMultiplier += 0.2; // standard bump
        }
        
        this.maxComboReached = Math.max(this.comboMultiplier, this.maxComboReached);
        this.comboDecayTimer = 5000; // 5 seconds combo window
        this.updateComboHUD();

        // Spawn particles
        let pColor = '#39ff14';
        if (food.type === 'gold') pColor = '#ffd700';
        else if (food.type === 'speed') pColor = '#ff007f';
        else if (food.type === 'shield') pColor = '#00f0ff';

        this.renderer.spawnExplosion(food.x, food.y, pColor, food.type === 'gold' ? 25 : 12);
        this.renderer.spawnFloatingText(food.x, food.y, `+${totalPoints}`, pColor);

        // Play Sound
        if (food.type === 'gold') {
            this.sound.playGoldEat();
        } else if (food.type === 'speed' || food.type === 'shield') {
            this.sound.playPowerup();
        } else {
            if (this.comboMultiplier >= 2.0) {
                this.sound.playCombo(this.comboMultiplier);
            } else {
                this.sound.playEat();
            }
        }

        // Activate powerups
        if (food.type === 'speed') {
            this.activeSpeedPowerup = 8000; // 8 seconds speed
            this.renderer.spawnFloatingText(food.x, food.y, "OVERCLOCK INITIALIZED", "#ff007f");
        } else if (food.type === 'shield') {
            this.activeShield = true;
            this.renderer.spawnFloatingText(food.x, food.y, "FIREWALL ENGAGED", "#00f0ff");
        }

        // Spawn replacement foods
        if (food.type === 'standard') {
            this.spawnStandardFood();
            
            // Random chance to spawn a bonus special item (Gold, Speed, Shield)
            const rand = Math.random();
            if (rand < 0.08) {
                this.spawnSpecialFood('gold');
            } else if (rand < 0.14) {
                this.spawnSpecialFood('speed');
            } else if (rand < 0.20) {
                this.spawnSpecialFood('shield');
            }
        }
    }

    updateFoodsTimers() {
        const now = Date.now();
        for (let i = this.foods.length - 1; i >= 0; i--) {
            const f = this.foods[i];
            if (f.duration) {
                // If temporary food expired
                if (now - f.spawnTime > f.duration) {
                    // Spawn particles of decay
                    this.renderer.spawnExplosion(f.x, f.y, 'rgba(255,255,255,0.2)', 6, 0.5);
                    this.foods.splice(i, 1);
                }
            }
        }
    }

    spawnStandardFood() {
        const pos = this.getRandomEmptyCell();
        if (pos) {
            this.foods.push({
                x: pos.x,
                y: pos.y,
                type: 'standard',
                points: 10,
                duration: null
            });
        }
    }

    spawnSpecialFood(type) {
        // Prevent spawning duplicate items of same type
        const alreadyExists = this.foods.some(f => f.type === type);
        if (alreadyExists) return;

        const pos = this.getRandomEmptyCell();
        if (pos) {
            let pts = 20;
            if (type === 'gold') pts = 50;

            this.foods.push({
                x: pos.x,
                y: pos.y,
                type: type,
                points: pts,
                duration: 7000, // 7 seconds life
                spawnTime: Date.now()
            });
        }
    }

    // Find a random cell that does not contain snake body, obstacles, or other foods
    getRandomEmptyCell() {
        const gridCount = this.renderer.gridCount;
        const mapConfig = this.settings.getMapConfig();
        
        let tries = 0;
        while (tries < 150) {
            tries++;
            const rx = Math.floor(Math.random() * gridCount);
            const ry = Math.floor(Math.random() * gridCount);
            
            // Check snake body
            const hitBody = this.snake.body.some(b => b.x === rx && b.y === ry);
            if (hitBody) continue;

            // Check map obstacles
            const hitObstacle = mapConfig.obstacles.some(o => o.x === rx && o.y === ry);
            if (hitObstacle) continue;

            // Check other foods
            const hitFood = this.foods.some(f => f.x === rx && f.y === ry);
            if (hitFood) continue;

            return { x: rx, y: ry };
        }
        return null; // fallback if grid is completely filled
    }

    // Share Score to clipboard
    shareScore() {
        const text = this.settings.translate('share-text', {
            score: this.score,
            apples: this.applesEatenCount,
            combo: this.comboMultiplier.toFixed(1)
        });

        navigator.clipboard.writeText(text).then(() => {
            const btnShare = document.getElementById('btn-share');
            const originalText = btnShare.innerText;
            btnShare.innerText = this.settings.translate('share-success');
            btnShare.style.borderColor = 'var(--neon-green)';
            btnShare.style.color = 'var(--neon-green)';

            setTimeout(() => {
                btnShare.innerText = originalText;
                btnShare.style.borderColor = 'var(--text-dim)';
                btnShare.style.color = 'var(--text-light)';
            }, 2000);
        }).catch(err => {
            console.error('No se pudo copiar el texto: ', err);
        });
    }

    // HUD Display Syncing
    updateHUDScore() {
        // Zero-padding current score
        const padded = String(this.score).padStart(5, '0');
        document.getElementById('hud-score').innerText = padded;
    }

    updateHUDHighScore() {
        // Zero-padding high score
        const padded = String(this.settings.highScore).padStart(5, '0');
        document.getElementById('hud-highscore').innerText = padded;
    }

    updateComboHUD() {
        const multEl = document.getElementById('hud-multiplier');
        multEl.innerText = `x${this.comboMultiplier.toFixed(1)}`;

        if (this.comboMultiplier > 1.0) {
            multEl.classList.add('active-combo');
        } else {
            multEl.classList.remove('active-combo');
        }
    }
}

// Initialise Application when document is loaded
window.addEventListener('DOMContentLoaded', () => {
    new CyberSnakeGame();
});

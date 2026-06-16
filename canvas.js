/* ----------------------------------------------------
   CYBERSNAKE: Canvas Renderer, Particles & Visual Effects
   ---------------------------------------------------- */

class GameRenderer {
    constructor(canvas, settings) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.settings = settings;
        
        // Grid setup
        this.gridCount = 30; // 30x30 grid
        this.cellSize = canvas.width / this.gridCount;
        
        // Particles list
        this.particles = [];
        
        // Floating text list
        this.floatingTexts = [];
        
        // Cycle counter for animation phases
        this.animPhase = 0;
    }

    // Adjust canvas resolution for crisp render (retina displays)
    resize() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.width; // keep square aspect ratio
        this.cellSize = this.canvas.width / this.gridCount;
    }

    // Add explosion particles
    spawnExplosion(gridX, gridY, color, count = 15, speedMultiplier = 1) {
        const centerX = (gridX + 0.5) * this.cellSize;
        const centerY = (gridY + 0.5) * this.cellSize;
        
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const velocity = (Math.random() * 3 + 1) * speedMultiplier;
            this.particles.push({
                x: centerX,
                y: centerY,
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity,
                size: Math.random() * 3 + 1.5,
                color: color,
                alpha: 1,
                decay: Math.random() * 0.03 + 0.015
            });
        }
    }

    // Add floating text
    spawnFloatingText(gridX, gridY, text, color) {
        const x = (gridX + 0.5) * this.cellSize;
        const y = gridY * this.cellSize;
        this.floatingTexts.push({
            x: x,
            y: y,
            text: text,
            color: color,
            alpha: 1,
            vy: -1.2, // move upwards
            font: 'bold 16px "Orbitron", sans-serif'
        });
    }

    // Update particles and floating text positions
    updateEffects() {
        this.animPhase = (this.animPhase + 1) % 360;

        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;
            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }

        // Update floating text
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const t = this.floatingTexts[i];
            t.y += t.vy;
            t.alpha -= 0.025; // fade out
            if (t.alpha <= 0) {
                this.floatingTexts.splice(i, 1);
            }
        }
    }

    // Master draw function
    draw(snake, foods, activePowerup, activeShield, mapConfig) {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw background
        this.drawBackground();

        // Draw Grid Gridlines
        this.drawGridLines();

        // Draw Map Obstacles
        this.drawObstacles(mapConfig.obstacles);

        // Draw Foods
        foods.forEach(food => {
            this.drawFood(food);
        });

        // Draw Snake
        this.drawSnake(snake, activeShield);

        // Draw Visual Effects (particles & floating text)
        this.drawEffects();
    }

    drawBackground() {
        // Dark background base
        this.ctx.fillStyle = '#05040a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Radial gradient glow centered on the canvas
        const grad = this.ctx.createRadialGradient(
            this.canvas.width / 2, this.canvas.height / 2, 50,
            this.canvas.width / 2, this.canvas.height / 2, this.canvas.width * 0.7
        );
        grad.addColorStop(0, 'rgba(13, 11, 33, 0.6)');
        grad.addColorStop(1, 'rgba(5, 4, 10, 1)');
        
        this.ctx.fillStyle = grad;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawGridLines() {
        this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.03)';
        this.ctx.lineWidth = 1;

        // Draw vertical lines
        for (let i = 0; i <= this.gridCount; i++) {
            const pos = i * this.cellSize;
            this.ctx.beginPath();
            this.ctx.moveTo(pos, 0);
            this.ctx.lineTo(pos, this.canvas.height);
            this.ctx.stroke();
        }

        // Draw horizontal lines
        for (let i = 0; i <= this.gridCount; i++) {
            const pos = i * this.cellSize;
            this.ctx.beginPath();
            this.ctx.moveTo(0, pos);
            this.ctx.lineTo(this.canvas.width, pos);
            this.ctx.stroke();
        }
    }

    drawObstacles(obstacles) {
        if (!obstacles || obstacles.length === 0) return;

        this.ctx.save();
        obstacles.forEach(obs => {
            const x = obs.x * this.cellSize;
            const y = obs.y * this.cellSize;
            const size = this.cellSize;

            // Base fill
            this.ctx.fillStyle = '#1e1b29';
            this.ctx.strokeStyle = '#ff6b00'; // Orange cyber neon warning border
            this.ctx.lineWidth = 2;
            
            this.ctx.shadowColor = '#ff6b00';
            this.ctx.shadowBlur = 4;
            
            // Draw rectangle block
            this.ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
            this.ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);

            // Warning diagonal hazard stripes
            this.ctx.strokeStyle = 'rgba(255, 107, 0, 0.3)';
            this.ctx.lineWidth = 1.5;
            this.ctx.shadowBlur = 0;
            this.ctx.beginPath();
            this.ctx.moveTo(x + 4, y + size - 4);
            this.ctx.lineTo(x + size - 4, y + 4);
            this.ctx.moveTo(x + 4, y + 10);
            this.ctx.lineTo(x + 10, y + 4);
            this.ctx.moveTo(x + size - 10, y + size - 4);
            this.ctx.lineTo(x + size - 4, y + size - 10);
            this.ctx.stroke();
        });
        this.ctx.restore();
    }

    drawFood(food) {
        const x = (food.x + 0.5) * this.cellSize;
        const y = (food.y + 0.5) * this.cellSize;
        const baseRadius = this.cellSize * 0.4;
        
        // Pulse animation effect
        const pulse = 1 + Math.sin(this.animPhase * 0.1) * 0.08;
        const radius = baseRadius * pulse;

        this.ctx.save();

        let glowColor = '#39ff14';
        let mainColor = '#39ff14';

        if (food.type === 'gold') {
            glowColor = '#ffd700';
            mainColor = '#ffd700';
        } else if (food.type === 'speed') {
            glowColor = '#ff007f';
            mainColor = '#ff007f';
        } else if (food.type === 'shield') {
            glowColor = '#00f0ff';
            mainColor = '#00f0ff';
        }

        // Apply glow
        this.ctx.shadowColor = glowColor;
        this.ctx.shadowBlur = 12;

        this.ctx.fillStyle = mainColor;
        this.ctx.beginPath();

        if (food.type === 'standard') {
            // Draw normal node (energy node)
            this.ctx.arc(x, y, radius, 0, Math.PI * 2);
            this.ctx.fill();
            // Core
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(x - radius * 0.25, y - radius * 0.25, radius * 0.3, 0, Math.PI * 2);
            this.ctx.fill();
        } else if (food.type === 'gold') {
            // Draw star/diamond node
            this.ctx.beginPath();
            this.ctx.moveTo(x, y - radius);
            this.ctx.lineTo(x + radius, y);
            this.ctx.lineTo(x, y + radius);
            this.ctx.lineTo(x - radius, y);
            this.ctx.closePath();
            this.ctx.fill();
            // Core shine
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(x, y, radius * 0.35, 0, Math.PI * 2);
            this.ctx.fill();
        } else if (food.type === 'speed') {
            // Draw triangle overclock node
            this.ctx.beginPath();
            this.ctx.moveTo(x, y - radius);
            this.ctx.lineTo(x + radius * 0.9, y + radius * 0.8);
            this.ctx.lineTo(x - radius * 0.9, y + radius * 0.8);
            this.ctx.closePath();
            this.ctx.fill();
            // Inner core
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(x, y + radius * 0.2, radius * 0.3, 0, Math.PI * 2);
            this.ctx.fill();
        } else if (food.type === 'shield') {
            // Draw circular bubble node
            this.ctx.arc(x, y, radius, 0, Math.PI * 2);
            this.ctx.strokeStyle = '#00f0ff';
            this.ctx.lineWidth = 3;
            this.ctx.stroke();
            this.ctx.fillStyle = 'rgba(0, 240, 255, 0.4)';
            this.ctx.fill();

            // Tiny central square
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = '#ffffff';
            this.ctx.fillRect(x - radius * 0.25, y - radius * 0.25, radius * 0.5, radius * 0.5);
        }

        this.ctx.restore();
    }

    drawSnake(snake, hasShield) {
        if (snake.body.length === 0) return;

        const skinConfig = this.settings.getSkinConfig();
        const head = snake.body[0];

        // Draw body segments (tail-to-head so head draws on top)
        for (let i = snake.body.length - 1; i >= 0; i--) {
            const segment = snake.body[i];
            const isHead = (i === 0);
            
            const x = segment.x * this.cellSize;
            const y = segment.y * this.cellSize;
            const size = this.cellSize;
            
            this.ctx.save();

            // Set skin styles
            if (skinConfig.type === 'glowing') {
                // Glow style (Default Neon Cyan)
                this.ctx.shadowColor = skinConfig.shadow;
                this.ctx.shadowBlur = isHead ? 14 : 8;
                this.ctx.fillStyle = isHead ? skinConfig.primary : skinConfig.secondary;
                
                // Draw rounded blocks
                this.drawRoundedRect(x + 1.5, y + 1.5, size - 3, size - 3, size * 0.3);
            } 
            else if (skinConfig.type === 'pixel') {
                // Retro Matrix Terminal Block style
                this.ctx.fillStyle = isHead ? skinConfig.primary : skinConfig.secondary;
                this.ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
                
                // Draw inner square
                this.ctx.fillStyle = isHead ? '#ffffff' : '#000000';
                this.ctx.fillRect(x + size * 0.3, y + size * 0.3, size * 0.4, size * 0.4);
            } 
            else if (skinConfig.type === 'rainbow') {
                // Rainbow style: cycle colors based on index & frame phase
                const hue = (i * 15 + this.animPhase * 3) % 360;
                this.ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
                this.ctx.shadowColor = `hsl(${hue}, 100%, 50%)`;
                this.ctx.shadowBlur = isHead ? 15 : 6;

                this.drawRoundedRect(x + 1.5, y + 1.5, size - 3, size - 3, size * 0.3);
            } 
            else if (skinConfig.type === 'metallic') {
                // Metallic plates style
                const grad = this.ctx.createLinearGradient(x, y, x + size, y + size);
                grad.addColorStop(0, skinConfig.primary);
                grad.addColorStop(0.5, skinConfig.secondary);
                grad.addColorStop(1, skinConfig.primary);
                this.ctx.fillStyle = grad;
                
                // Beveled plates
                this.drawRoundedRect(x + 1.5, y + 1.5, size - 3, size - 3, size * 0.25);
                
                // Hot core inside segments
                this.ctx.shadowColor = skinConfig.shadow;
                this.ctx.shadowBlur = isHead ? 10 : 0;
                this.ctx.fillStyle = isHead ? '#ffffff' : skinConfig.core;
                this.ctx.fillRect(x + size * 0.35, y + size * 0.35, size * 0.3, size * 0.3);
            }

            // Draw Head Details (Eyes)
            if (isHead) {
                this.drawHeadEyes(x, y, size, snake.direction);
            }

            this.ctx.restore();
        }

        // Draw Shield bubble around head if active
        if (hasShield) {
            this.ctx.save();
            const headX = (head.x + 0.5) * this.cellSize;
            const headY = (head.y + 0.5) * this.cellSize;
            const shieldRadius = this.cellSize * 1.1;

            // Translucent glowing shield bubble
            this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.8)';
            this.ctx.lineWidth = 2.5;
            this.ctx.shadowColor = '#00f0ff';
            this.ctx.shadowBlur = 10;
            this.ctx.fillStyle = 'rgba(0, 240, 255, 0.12)';

            // Sparkle pulse
            const shieldPulse = shieldRadius + Math.sin(this.animPhase * 0.15) * 1.5;

            this.ctx.beginPath();
            this.ctx.arc(headX, headY, shieldPulse, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
            this.ctx.restore();
        }
    }

    drawRoundedRect(x, y, w, h, r) {
        if (w < 2 * r) r = w / 2;
        if (h < 2 * r) r = h / 2;
        this.ctx.beginPath();
        this.ctx.moveTo(x + r, y);
        this.ctx.arcTo(x + w, y, x + w, y + h, r);
        this.ctx.arcTo(x + w, y + h, x, y + h, r);
        this.ctx.arcTo(x, y + h, x, y, r);
        this.ctx.arcTo(x, y, x + w, y, r);
        this.ctx.closePath();
        this.ctx.fill();
    }

    drawHeadEyes(x, y, size, dir) {
        this.ctx.fillStyle = '#000000'; // black eye sockets
        this.ctx.shadowBlur = 0; // Disable glow for pupils

        const eyeRadius = size * 0.12;
        const pupilRadius = size * 0.05;
        const offset = size * 0.28;
        
        let leftEye = { x: 0, y: 0 };
        let rightEye = { x: 0, y: 0 };

        // Position eyes according to snake movement direction
        if (dir.x === 1) { // Right
            leftEye =  { x: x + size - offset, y: y + offset };
            rightEye = { x: x + size - offset, y: y + size - offset };
        } else if (dir.x === -1) { // Left
            leftEye =  { x: x + offset, y: y + size - offset };
            rightEye = { x: x + offset, y: y + offset };
        } else if (dir.y === 1) { // Down
            leftEye =  { x: x + size - offset, y: y + size - offset };
            rightEye = { x: x + offset, y: y + size - offset };
        } else if (dir.y === -1) { // Up
            leftEye =  { x: x + offset, y: y + offset };
            rightEye = { x: x + size - offset, y: y + offset };
        } else { // Static default (Up)
            leftEye =  { x: x + offset, y: y + offset };
            rightEye = { x: x + size - offset, y: y + offset };
        }

        // Draw black socket circles
        this.ctx.beginPath();
        this.ctx.arc(leftEye.x, leftEye.y, eyeRadius, 0, Math.PI * 2);
        this.ctx.arc(rightEye.x, rightEye.y, eyeRadius, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw shining white neon pupil dots
        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        this.ctx.arc(leftEye.x, leftEye.y, pupilRadius, 0, Math.PI * 2);
        this.ctx.arc(rightEye.x, rightEye.y, pupilRadius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawEffects() {
        // Draw all sparks particles
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            this.ctx.save();
            this.ctx.globalAlpha = p.alpha;
            this.ctx.shadowColor = p.color;
            this.ctx.shadowBlur = 6;
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }

        // Draw floating score messages
        for (let i = 0; i < this.floatingTexts.length; i++) {
            const t = this.floatingTexts[i];
            this.ctx.save();
            this.ctx.globalAlpha = t.alpha;
            this.ctx.font = t.font;
            this.ctx.fillStyle = t.color;
            this.ctx.textAlign = 'center';
            this.ctx.shadowColor = t.color;
            this.ctx.shadowBlur = 4;
            this.ctx.fillText(t.text, t.x, t.y);
            this.ctx.restore();
        }
    }
}

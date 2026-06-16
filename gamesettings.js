/* ----------------------------------------------------
   CYBERSNAKE: Game Settings, Configuration & Localization
   ---------------------------------------------------- */

// Local Storage Keys
const STORAGE_PREFIX = "cybersnake_";
const KEY_HIGH_SCORE = STORAGE_PREFIX + "highscore";
const KEY_SETTINGS = STORAGE_PREFIX + "settings";
const KEY_HISTORY = STORAGE_PREFIX + "history";

// Translation Dictionaries
const translations = {
    ES: {
        "lbl-settings-title": "CONFIGURACIÓN",
        "lbl-skin-title": "Apariencia",
        "lbl-difficulty-title": "Dificultad",
        "lbl-diff-easy": "Fácil",
        "lbl-diff-normal": "Normal",
        "lbl-diff-hard": "Difícil",
        "lbl-map-title": "Arena / Mapa",
        "lbl-map-classic": "Clásico (Sin Obstáculos)",
        "lbl-map-boxed": "Caja (Paredes Mortales)",
        "lbl-map-obstacles": "Obstáculos (Ruinas)",
        "lbl-map-labyrinth": "Laberinto (CyberGrid)",
        "lbl-hud-score": "SCORE",
        "lbl-hud-multiplier": "COMBO",
        "lbl-hud-highscore": "HI-SCORE",
        "lbl-start-subtitle": "CONÉCTATE AL SISTEMA",
        "btn-start": "INICIAR CONEXIÓN",
        "lbl-guide-title": "Controles del Sistema:",
        "lbl-guide-pause": "P / ESC para Pausa",
        "lbl-pause-subtitle": "SISTEMA EN ESPERA",
        "btn-resume": "REANUDAR",
        "lbl-btn-restart": "REINICIAR",
        "btn-restart-pause": "REINICIAR",
        "lbl-gameover-subtitle": "CRASH DEL SISTEMA",
        "lbl-stat-score": "Puntaje Final:",
        "lbl-stat-apples": "Nodos Absorbidos:",
        "lbl-stat-combo": "Combo Máximo:",
        "btn-retry": "VOLVER A CONECTAR",
        "btn-share": "COPIAR PUNTUACIÓN",
        "lbl-instructions-title": "INSTRUCCIONES",
        "lbl-game-desc": "Absorbe los nodos de energía para expandir tu base de datos. ¡Evita chocar contra los muros y tu propia cola de datos!",
        "lbl-legend-title": "Elementos del Sector",
        "lbl-item-node": "Nodo Estándar",
        "lbl-item-node-desc": "+10 Pts",
        "lbl-item-gold": "Nodo Dorado (Raro)",
        "lbl-item-gold-desc": "Puntos extra y combo inmediato",
        "lbl-item-speed": "Impulsor de Velocidad",
        "lbl-item-speed-desc": "Aumenta velocidad y puntos x2",
        "lbl-item-shield": "Escudo Cortafuegos",
        "lbl-item-shield-desc": "Inmunidad contra colisiones",
        "lbl-history-title": "Registro de Conexión",
        "share-text": "¡CyberSnake hackeado! Puntuación final: {score} | Nodos: {apples} | Combo: {combo}. ¿Puedes superarme?",
        "share-success": "¡Puntuación copiada al portapapeles!",
        "history-empty": "Sin registros de conexión anteriores."
    },
    EN: {
        "lbl-settings-title": "SETTINGS",
        "lbl-skin-title": "Skin Customizer",
        "lbl-difficulty-title": "Difficulty",
        "lbl-diff-easy": "Easy",
        "lbl-diff-normal": "Normal",
        "lbl-diff-hard": "Hard",
        "lbl-map-title": "Arena / Map",
        "lbl-map-classic": "Classic (Wrap-around)",
        "lbl-map-boxed": "Boxed (Deadly Walls)",
        "lbl-map-obstacles": "Obstacles (Ruins)",
        "lbl-map-labyrinth": "Labyrinth (CyberGrid)",
        "lbl-hud-score": "SCORE",
        "lbl-hud-multiplier": "MULTIPLIER",
        "lbl-hud-highscore": "HI-SCORE",
        "lbl-start-subtitle": "CONNECT TO SYSTEM",
        "btn-start": "INITIALIZE CONNECTION",
        "lbl-guide-title": "System Controls:",
        "lbl-guide-pause": "P / ESC to Pause",
        "lbl-pause-subtitle": "SYSTEM SUSPENDED",
        "btn-resume": "RESUME",
        "lbl-btn-restart": "RESTART",
        "btn-restart-pause": "RESTART",
        "lbl-gameover-subtitle": "SYSTEM CRASHED",
        "lbl-stat-score": "Final Score:",
        "lbl-stat-apples": "Nodes Absorbed:",
        "lbl-stat-combo": "Max Combo Multiplier:",
        "btn-retry": "RECONNECT SYSTEM",
        "btn-share": "SHARE SCORE",
        "lbl-instructions-title": "INSTRUCTIONS",
        "lbl-game-desc": "Absorb energy nodes to expand your database. Avoid crashing into walls and your own tail data stream!",
        "lbl-legend-title": "Sector Entities",
        "lbl-item-node": "Standard Node",
        "lbl-item-node-desc": "+10 Pts",
        "lbl-item-gold": "Gold Node (Rare)",
        "lbl-item-gold-desc": "Bonus score & instant combo boost",
        "lbl-item-speed": "Overclock Node",
        "lbl-item-speed-desc": "Increases speed and points x2",
        "lbl-item-shield": "Firewall Shield",
        "lbl-item-shield-desc": "Temporary crash immunity",
        "lbl-history-title": "Connection History",
        "share-text": "CyberSnake hacked! Final score: {score} | Nodes: {apples} | Combo: {combo}. Can you beat me?",
        "share-success": "Score copied to clipboard!",
        "history-empty": "No connection history records."
    }
};

// Skin Configurations
const Skins = {
    "neon-cyan": {
        id: "neon-cyan",
        name: "Neon Cyan",
        primary: "#00f0ff",
        secondary: "#0077aa",
        shadow: "#00f0ff",
        type: "glowing"
    },
    "retro-green": {
        id: "retro-green",
        name: "Retro Green",
        primary: "#39ff14",
        secondary: "#188000",
        shadow: "#39ff14",
        type: "pixel"
    },
    "rainbow": {
        id: "rainbow",
        name: "Rainbow",
        primary: "hsl(0, 100%, 50%)", // Calculated dynamically
        secondary: "hsl(180, 100%, 30%)",
        shadow: "#ff007f",
        type: "rainbow"
    },
    "cyber-metal": {
        id: "cyber-metal",
        name: "Cyber Metal",
        primary: "#e2e8f0",
        secondary: "#4a5568",
        shadow: "#00f0ff",
        core: "#ff007f",
        type: "metallic"
    }
};

// Map / Obstacle Layouts
// Grid size is assumed 30x30 cells
const Maps = {
    "classic": {
        id: "classic",
        hasBorders: false,
        obstacles: []
    },
    "boxed": {
        id: "boxed",
        hasBorders: true,
        obstacles: []
    },
    "obstacles": {
        id: "obstacles",
        hasBorders: true,
        obstacles: [
            // Inner corner shapes
            { x: 5, y: 5 }, { x: 6, y: 5 }, { x: 5, y: 6 },
            { x: 24, y: 5 }, { x: 23, y: 5 }, { x: 24, y: 6 },
            { x: 5, y: 24 }, { x: 6, y: 24 }, { x: 5, y: 23 },
            { x: 24, y: 24 }, { x: 23, y: 24 }, { x: 24, y: 23 },
            // Small center block
            { x: 14, y: 14 }, { x: 15, y: 14 }, { x: 14, y: 15 }, { x: 15, y: 15 }
        ]
    },
    "labyrinth": {
        id: "labyrinth",
        hasBorders: true,
        obstacles: [
            // Vertical pillars
            { x: 10, y: 4 }, { x: 10, y: 5 }, { x: 10, y: 6 }, { x: 10, y: 7 }, { x: 10, y: 8 },
            { x: 19, y: 4 }, { x: 19, y: 5 }, { x: 19, y: 6 }, { x: 19, y: 7 }, { x: 19, y: 8 },
            { x: 10, y: 21 }, { x: 10, y: 22 }, { x: 10, y: 23 }, { x: 10, y: 24 }, { x: 10, y: 25 },
            { x: 19, y: 21 }, { x: 19, y: 22 }, { x: 19, y: 23 }, { x: 19, y: 24 }, { x: 19, y: 25 },
            // Horizontal central walls
            { x: 5, y: 14 }, { x: 6, y: 14 }, { x: 7, y: 14 }, { x: 8, y: 14 },
            { x: 21, y: 14 }, { x: 22, y: 14 }, { x: 23, y: 14 }, { x: 24, y: 14 }
        ]
    }
};

// Game Settings State Model
class GameSettings {
    constructor() {
        this.language = "ES";
        this.soundEnabled = true;
        this.skin = "neon-cyan";
        this.difficulty = "normal"; // easy, normal, hard
        this.map = "classic"; // classic, boxed, obstacles, labyrinth
        this.highScore = 0;
        this.history = [];

        this.loadSettings();
    }

    loadSettings() {
        try {
            // Load custom settings
            const data = localStorage.getItem(KEY_SETTINGS);
            if (data) {
                const parsed = JSON.parse(data);
                if (parsed.language) this.language = parsed.language;
                if (parsed.soundEnabled !== undefined) this.soundEnabled = parsed.soundEnabled;
                if (parsed.skin) this.skin = parsed.skin;
                if (parsed.difficulty) this.difficulty = parsed.difficulty;
                if (parsed.map) this.map = parsed.map;
            }

            // Load high score
            const score = localStorage.getItem(KEY_HIGH_SCORE);
            this.highScore = score ? parseInt(score, 10) : 0;

            // Load history
            const hist = localStorage.getItem(KEY_HISTORY);
            this.history = hist ? JSON.parse(hist) : [];
        } catch (e) {
            console.error("No se pudieron cargar los datos de localStorage:", e);
        }
    }

    saveSettings() {
        try {
            localStorage.setItem(KEY_SETTINGS, JSON.stringify({
                language: this.language,
                soundEnabled: this.soundEnabled,
                skin: this.skin,
                difficulty: this.difficulty,
                map: this.map
            }));
        } catch (e) {
            console.error("Error al guardar ajustes:", e);
        }
    }

    updateHighScore(newScore) {
        if (newScore > this.highScore) {
            this.highScore = newScore;
            try {
                localStorage.setItem(KEY_HIGH_SCORE, this.highScore.toString());
            } catch (e) {
                console.error("Error al guardar la puntuación más alta:", e);
            }
            return true;
        }
        return false;
    }

    addHistoryRecord(score, apples, maxCombo) {
        const date = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        const record = { date, score, apples, maxCombo };
        this.history.unshift(record); // Prepend to show newest first
        this.history = this.history.slice(0, 5); // Keep top 5 latest runs

        try {
            localStorage.setItem(KEY_HISTORY, JSON.stringify(this.history));
        } catch (e) {
            console.error("Error al guardar historial de juegos:", e);
        }
    }

    setLanguage(lang) {
        if (translations[lang]) {
            this.language = lang;
            this.saveSettings();
            this.applyTranslations();
        }
    }

    translate(key, replacements = {}) {
        let text = translations[this.language][key] || key;
        for (const [k, v] of Object.entries(replacements)) {
            text = text.replace(`{${k}}`, v);
        }
        return text;
    }

    applyTranslations() {
        // Change HTML lang attribute
        document.documentElement.lang = this.language.toLowerCase();
        
        const dict = translations[this.language];
        for (const key of Object.keys(dict)) {
            const el = document.getElementById(key);
            if (el) {
                // Keep icon structure if it's a specific button with tags
                if (key === "btn-sound") continue;
                
                // For input labels or standard texts
                el.innerText = dict[key];
            }
        }

        // Specifically toggle active state text on lang button
        const btnLang = document.getElementById("btn-lang");
        if (btnLang) {
            btnLang.innerText = this.language === "ES" ? "EN" : "ES";
        }
    }

    getSpeedConfig() {
        switch (this.difficulty) {
            case "easy":
                return { baseFps: 8, speedStep: 0.15, maxFps: 15 };
            case "hard":
                return { baseFps: 16, speedStep: 0.4, maxFps: 28 };
            case "normal":
            default:
                return { baseFps: 12, speedStep: 0.25, maxFps: 22 };
        }
    }

    getSkinConfig() {
        return Skins[this.skin] || Skins["neon-cyan"];
    }

    getMapConfig() {
        return Maps[this.map] || Maps["classic"];
    }
}

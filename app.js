/* ==========================================================================
   SHYANTIKA'S BIRTHDAY QUEST - GAME JAVASCRIPT
   Vanilla JS coordinates states, audio synthesis, SVGs, and particle systems
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // --- Game State Object ---
    const gameState = {
        currentScreen: "screen-title",
        avatar: {
            hair: 0,
            accessory: 0,
            outfit: 0,
            aura: 0
        },
        loveClicks: 0,
        loveRequired: 24, // number of taps to open present
        audioEnabled: false,
        cupcake: {
            base: "strawberry",
            frosting: "lavender",
            topping: "cherry",
            candle: true,
            sparkles: true
        }
    };

    // --- Configurations & Data Constants ---
    const hairStyles = [
        { name: "Cute Bob", color: "#FF7B95" },
        { name: "Twin Tails", color: "#E86F88" },
        { name: "Top Bun", color: "#D9526D" },
        { name: "Long Waves", color: "#C93D5B" }
    ];

    const accessories = [
        { name: "Pink Bow", color: "#FF69B4" },
        { name: "Gold Crown", color: "#FFD700" },
        { name: "Cat Ears", color: "#523F66" },
        { name: "Round Glasses", color: "#4A354F" }
    ];

    const outfits = [
        { name: "Cute Dress", color: "#B8E2FC" },
        { name: "Comfy Hoodie", color: "#FCD3B8" },
        { name: "Retro Dungarees", color: "#C6FCB8" },
        { name: "Princess Gown", color: "#E0B8FC" }
    ];

    const auras = [
        { name: "Sparkly Stars", class: "aura-sparkles" },
        { name: "Love Hearts", class: "aura-hearts" },
        { name: "Magic Rainbow", class: "aura-rainbow" },
        { name: "None", class: "aura-none" }
    ];

    // --- Audio Synthesis Engine (Web Audio API) ---
    let audioCtx = null;
    let synthSequenceInterval = null;
    let sequenceStep = 0;
    const melodyNotes = [
        261.63, 329.63, 392.00, 329.63, // C4, E4, G4, E4
        293.66, 349.23, 440.00, 349.23, // D4, F4, A4, F4
        329.63, 392.00, 493.88, 392.00, // E4, G4, B4, G4
        349.23, 440.00, 523.25, 440.00, // F4, A4, C5, A4
        392.00, 493.88, 587.33, 493.88, // G4, B4, D5, B4
        440.00, 523.25, 659.25, 523.25, // A4, C5, E5, C5
        493.88, 587.33, 739.99, 587.33, // B4, D5, F#5, D5
        523.25, 659.25, 783.99, 1000.00 // C5, E5, G5, High finish
    ];

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === "suspended") {
            audioCtx.resume();
        }
    }

    // Play simple beep sounds
    function playTone(freq, type, duration, vol = 0.1) {
        if (!gameState.audioEnabled || !audioCtx) return;

        try {
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

            gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);

            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch (e) {
            console.log("Audio play blocked/failed:", e);
        }
    }

    // Play sound effects
    function playSoundEffect(name) {
        if (!gameState.audioEnabled) return;
        initAudio();

        if (name === "click") {
            playTone(600, "triangle", 0.08, 0.15);
        } else if (name === "success") {
            // Happy retro arpeggio
            setTimeout(() => playTone(523.25, "square", 0.1, 0.1), 0);   // C5
            setTimeout(() => playTone(659.25, "square", 0.1, 0.1), 100); // E5
            setTimeout(() => playTone(783.99, "square", 0.1, 0.1), 200); // G5
            setTimeout(() => playTone(1046.50, "square", 0.2, 0.15), 300); // C6
        } else if (name === "fail") {
            // Descending buzzer
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(220, audioCtx.currentTime);
            osc.frequency.linearRampToValueAtTime(100, audioCtx.currentTime + 0.4);
            gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.4);
        } else if (name === "coin") {
            // Heart tap coin sound
            playTone(880, "sine", 0.05, 0.12);
            setTimeout(() => playTone(1200, "sine", 0.12, 0.1), 40);
        } else if (name === "unlock") {
            // Retro fanfare
            const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
            notes.forEach((freq, idx) => {
                setTimeout(() => playTone(freq, "triangle", 0.15, 0.12), idx * 80);
            });
        }
    }

    // Play Background Chiptune Melody
    function startMelodyLoop() {
        if (!gameState.audioEnabled || synthSequenceInterval) return;
        initAudio();

        synthSequenceInterval = setInterval(() => {
            if (!gameState.audioEnabled) return;
            const note = melodyNotes[sequenceStep % melodyNotes.length];
            // Play bass note in background every 2 steps
            if (sequenceStep % 2 === 0) {
                playTone(note / 2, "triangle", 0.35, 0.08);
            }
            // Play melody note
            if (note < 900) {
                playTone(note, "sine", 0.18, 0.06);
            } else {
                // High spark note
                playTone(1046.50, "sine", 0.1, 0.04);
            }
            sequenceStep++;
        }, 180);
    }

    function stopMelodyLoop() {
        if (synthSequenceInterval) {
            clearInterval(synthSequenceInterval);
            synthSequenceInterval = null;
        }
    }

    // --- Dynamic SVG Avatar Rendering ---
    function buildAvatarSVG(hairIdx, accIdx, outfitIdx, viewMode = "normal") {
        const hair = hairStyles[hairIdx];
        const acc = accessories[accIdx];
        const outfit = outfits[outfitIdx];

        // Normal base features
        let eyesStr = `
            <circle cx="40" cy="50" r="3.5" fill="#4A354F" />
            <circle cx="60" cy="50" r="3.5" fill="#4A354F" />
            <circle cx="38.5" cy="48.5" r="1" fill="#FFF" />
            <circle cx="58.5" cy="48.5" r="1" fill="#FFF" />
        `;
        let mouthStr = `<path d="M46,59 Q50,63 54,59" stroke="#4A354F" stroke-width="2.5" fill="none" stroke-linecap="round" />`;

        if (viewMode === "happy") {
            eyesStr = `
                <path d="M35,52 Q40,46 45,52" stroke="#4A354F" stroke-width="3.5" fill="none" stroke-linecap="round" />
                <path d="M55,52 Q60,46 65,52" stroke="#4A354F" stroke-width="3.5" fill="none" stroke-linecap="round" />
            `;
            mouthStr = `<path d="M44,58 Q50,66 56,58 Z" fill="#FF7B95" stroke="#4A354F" stroke-width="2" />`;
        } else if (viewMode === "thinking") {
            eyesStr = `
                <path d="M35,50 L45,50" stroke="#4A354F" stroke-width="3.5" fill="none" stroke-linecap="round" />
                <path d="M55,50 L65,50" stroke="#4A354F" stroke-width="3.5" fill="none" stroke-linecap="round" />
            `;
            mouthStr = `<path d="M46,60 L54,60" stroke="#4A354F" stroke-width="2.5" fill="none" stroke-linecap="round" />`;
        }

        // SVG string construction
        let svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
            <!-- Definitions for gradients -->
            <defs>
                <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#FFE0D3" />
                    <stop offset="100%" stop-color="#FFCBB5" />
                </linearGradient>
                <linearGradient id="outfitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="${outfit.color}" />
                    <stop offset="100%" stop-color="#FFF" stop-opacity="0.15" />
                </linearGradient>
            </defs>
        `;

        // Render back hair components if needed
        if (hair.name === "Long Waves") {
            svg += `<path d="M22,50 Q10,70 25,90 L75,90 Q90,70 78,50 Z" fill="${hair.color}" stroke="#4A354F" stroke-width="3" />`;
        } else if (hair.name === "Twin Tails") {
            svg += `
                <circle cx="20" cy="45" r="14" fill="${hair.color}" stroke="#4A354F" stroke-width="3" />
                <circle cx="80" cy="45" r="14" fill="${hair.color}" stroke="#4A354F" stroke-width="3" />
                <rect x="25" y="42" width="6" height="8" rx="2" fill="${acc.color}" />
                <rect x="69" y="42" width="6" height="8" rx="2" fill="${acc.color}" />
            `;
        }

        // Body base (neck/shoulders)
        svg += `
            <path d="M38,70 L38,76 L62,76 L62,70 Z" fill="#FFCBB5" stroke="#4A354F" stroke-width="3" />
            <!-- Outfit -->
        `;

        if (outfit.name === "Cute Dress") {
            svg += `
                <path d="M28,76 L72,76 L80,98 L20,98 Z" fill="url(#outfitGrad)" stroke="#4A354F" stroke-width="3" />
                <!-- White collar -->
                <path d="M38,76 Q50,86 62,76 L68,76 Q50,88 32,76 Z" fill="#FFF" stroke="#4A354F" stroke-width="2" />
            `;
        } else if (outfit.name === "Comfy Hoodie") {
            svg += `
                <path d="M26,76 Q50,70 74,76 L78,98 L22,98 Z" fill="url(#outfitGrad)" stroke="#4A354F" stroke-width="3" />
                <!-- Hoodie heart logo -->
                <path d="M50,84 L46,80 Q44,78 46,76 Q48,74 50,77 Q52,74 54,76 Q56,78 54,80 Z" fill="#FF5274" />
            `;
        } else if (outfit.name === "Retro Dungarees") {
            svg += `
                <path d="M26,76 L74,76 L76,98 L24,98 Z" fill="#FFF" stroke="#4A354F" stroke-width="3" />
                <!-- Striped shirt pattern lines -->
                <line x1="32" y1="76" x2="32" y2="98" stroke="${outfit.color}" stroke-width="3" />
                <line x1="42" y1="76" x2="42" y2="98" stroke="${outfit.color}" stroke-width="3" />
                <line x1="58" y1="76" x2="58" y2="98" stroke="${outfit.color}" stroke-width="3" />
                <line x1="68" y1="76" x2="68" y2="98" stroke="${outfit.color}" stroke-width="3" />
                <!-- Dungaree straps -->
                <rect x="32" y="76" width="8" height="22" fill="#52766F" stroke="#4A354F" stroke-width="2" />
                <rect x="60" y="76" width="8" height="22" fill="#52766F" stroke="#4A354F" stroke-width="2" />
                <rect x="36" y="86" width="28" height="12" fill="#52766F" stroke="#4A354F" stroke-width="2" />
            `;
        } else { // Princess Gown
            svg += `
                <path d="M28,76 L72,76 L86,98 L14,98 Z" fill="url(#outfitGrad)" stroke="#4A354F" stroke-width="3" />
                <!-- Gown sparkle dots -->
                <circle cx="36" cy="85" r="2" fill="#FFF" />
                <circle cx="50" cy="90" r="2" fill="#FFF" />
                <circle cx="64" cy="84" r="2" fill="#FFF" />
            `;
        }

        // Head Base
        svg += `
            <circle cx="50" cy="50" r="24" fill="url(#bodyGrad)" stroke="#4A354F" stroke-width="3" />
            <!-- Cheeks blush -->
            <circle cx="33" cy="55" r="4" fill="#FF7B95" opacity="0.5" />
            <circle cx="67" cy="55" r="4" fill="#FF7B95" opacity="0.5" />
            <!-- Facial features -->
            ${eyesStr}
            ${mouthStr}
        `;

        // Render front hair components
        if (hair.name === "Cute Bob") {
            svg += `
                <path d="M26,46 C26,20 74,20 74,46 C74,54 70,58 70,58 C70,58 64,36 50,36 C36,36 30,58 30,58 Z" fill="${hair.color}" stroke="#4A354F" stroke-width="3" />
                <!-- Bangs split -->
                <path d="M44,36 Q50,44 56,36" stroke="#4A354F" stroke-width="2.5" fill="none" />
            `;
        } else if (hair.name === "Twin Tails") {
            svg += `
                <path d="M26,46 C26,22 74,22 74,46 C74,48 70,42 50,42 C30,42 26,48 26,46 Z" fill="${hair.color}" stroke="#4A354F" stroke-width="3" />
            `;
        } else if (hair.name === "Top Bun") {
            svg += `
                <!-- Bun on top -->
                <circle cx="50" cy="22" r="12" fill="${hair.color}" stroke="#4A354F" stroke-width="3" />
                <path d="M26,46 C26,22 74,22 74,46 C74,48 70,42 50,42 C30,42 26,48 26,46 Z" fill="${hair.color}" stroke="#4A354F" stroke-width="3" />
            `;
        } else { // Long Waves
            svg += `
                <path d="M26,46 C26,22 74,22 74,46 C74,48 70,40 50,40 C30,40 26,48 26,46 Z" fill="${hair.color}" stroke="#4A354F" stroke-width="3" />
            `;
        }

        // Render accessories
        if (acc.name === "Pink Bow") {
            svg += `
                <g transform="translate(50, 26)">
                    <path d="M-14,-10 L14,-10 L8,0 L14,10 L-14,10 L-8,0 Z" fill="${acc.color}" stroke="#4A354F" stroke-width="3" />
                    <circle cx="0" cy="0" r="5" fill="#FFF" stroke="#4A354F" stroke-width="2.5" />
                </g>
            `;
        } else if (acc.name === "Gold Crown") {
            svg += `
                <path d="M35,26 L40,14 L50,22 L60,14 L65,26 Z" fill="${acc.color}" stroke="#4A354F" stroke-width="3" />
                <circle cx="40" cy="12" r="2.5" fill="#FF7B95" />
                <circle cx="50" cy="20" r="2.5" fill="#B8E2FC" />
                <circle cx="60" cy="12" r="2.5" fill="#FF7B95" />
            `;
        } else if (acc.name === "Cat Ears") {
            svg += `
                <path d="M28,28 L20,10 L38,22 Z" fill="${acc.color}" stroke="#4A354F" stroke-width="3" />
                <path d="M72,28 L80,10 L62,22 Z" fill="${acc.color}" stroke="#4A354F" stroke-width="3" />
                <!-- Inner ears pink -->
                <path d="M27,25 L23,14 L33,21 Z" fill="#FF7B95" />
                <path d="M73,25 L77,14 L67,21 Z" fill="#FF7B95" />
            `;
        } else if (acc.name === "Round Glasses") {
            svg += `
                <!-- Bridge -->
                <line x1="44" y1="50" x2="56" y2="50" stroke="#4A354F" stroke-width="3" />
                <!-- Left frame -->
                <circle cx="37" cy="50" r="9" fill="none" stroke="#4A354F" stroke-width="3" />
                <!-- Right frame -->
                <circle cx="63" cy="50" r="9" fill="none" stroke="#4A354F" stroke-width="3" />
            `;
        }

        svg += `</svg>`;
        return svg;
    }

    function updateAvatarPreviews(viewMode = "normal") {
        const svgHTML = buildAvatarSVG(
            gameState.avatar.hair,
            gameState.avatar.accessory,
            gameState.avatar.outfit,
            viewMode
        );

        // Update customization preview card
        const customContainer = document.getElementById("avatar-svg-container");
        if (customContainer) {
            customContainer.innerHTML = svgHTML;
        }

        // Update level sprite walking frames
        const lvl1Sprite = document.getElementById("lvl1-player-sprite");
        if (lvl1Sprite) {
            lvl1Sprite.innerHTML = svgHTML;
        }

        const lvl2Sprite = document.getElementById("lvl2-player-sprite");
        if (lvl2Sprite) {
            lvl2Sprite.innerHTML = svgHTML;
        }
    }

    // --- State Machine Transitions ---
    function navigateToScreen(screenId) {
        // Hide all screens
        document.querySelectorAll(".game-screen").forEach(screen => {
            screen.classList.add("hidden");
            screen.classList.remove("active");
        });

        // Show targets
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.remove("hidden");
            targetScreen.classList.add("active");
            gameState.currentScreen = screenId;
            window.scrollTo({ top: 0, behavior: "smooth" });
        }

        // Stop chiptune melody if in Victory Screen, or trigger victory chimes
        if (screenId === "screen-victory") {
            stopMelodyLoop();
            playSoundEffect("unlock");
            startCherryBlossoms();
            // Paint the initial cupcake
            drawCupcake();
        } else if (screenId === "screen-lvl1") {
            updateAvatarPreviews("thinking");
        }
    }

    // --- Screen 1 Events (Title) ---
    const startBtn = document.getElementById("start-game-btn");
    const soundToggleBtn = document.getElementById("sound-toggle-btn");
    const soundIcon = document.getElementById("sound-icon");
    const soundTooltip = document.getElementById("sound-tooltip");

    startBtn.addEventListener("click", () => {
        playSoundEffect("click");
        navigateToScreen("screen-character");
        updateAvatarPreviews();
    });

    soundToggleBtn.addEventListener("click", () => {
        gameState.audioEnabled = !gameState.audioEnabled;
        if (gameState.audioEnabled) {
            soundIcon.textContent = "🔊";
            soundTooltip.classList.add("fade-out");
            initAudio();
            startMelodyLoop();
            playSoundEffect("click");
        } else {
            soundIcon.textContent = "🔇";
            soundTooltip.classList.remove("fade-out");
            stopMelodyLoop();
        }
    });

    // Fade sound tooltip after 10s anyway
    setTimeout(() => {
        if (soundTooltip) soundTooltip.classList.add("fade-out");
    }, 10000);

    // --- Screen 2 Events (Customizer) ---
    const hairValue = document.getElementById("hair-value");
    const accValue = document.getElementById("acc-value");
    const outfitValue = document.getElementById("outfit-value");
    const auraValue = document.getElementById("aura-value");
    const auraEffect = document.getElementById("avatar-aura-effect");

    function updateAuraClass() {
        const aura = auras[gameState.avatar.aura];
        auraEffect.className = ""; // clear all
        if (aura.class !== "aura-none") {
            auraEffect.classList.add(aura.class);
        }
    }

    // Hair Buttons
    document.getElementById("prev-hair").addEventListener("click", () => {
        gameState.avatar.hair = (gameState.avatar.hair - 1 + hairStyles.length) % hairStyles.length;
        hairValue.textContent = hairStyles[gameState.avatar.hair].name;
        playSoundEffect("click");
        updateAvatarPreviews();
    });
    document.getElementById("next-hair").addEventListener("click", () => {
        gameState.avatar.hair = (gameState.avatar.hair + 1) % hairStyles.length;
        hairValue.textContent = hairStyles[gameState.avatar.hair].name;
        playSoundEffect("click");
        updateAvatarPreviews();
    });

    // Accessory Buttons
    document.getElementById("prev-acc").addEventListener("click", () => {
        gameState.avatar.accessory = (gameState.avatar.accessory - 1 + accessories.length) % accessories.length;
        accValue.textContent = accessories[gameState.avatar.accessory].name;
        playSoundEffect("click");
        updateAvatarPreviews();
    });
    document.getElementById("next-acc").addEventListener("click", () => {
        gameState.avatar.accessory = (gameState.avatar.accessory + 1) % accessories.length;
        accValue.textContent = accessories[gameState.avatar.accessory].name;
        playSoundEffect("click");
        updateAvatarPreviews();
    });

    // Outfit Buttons
    document.getElementById("prev-outfit").addEventListener("click", () => {
        gameState.avatar.outfit = (gameState.avatar.outfit - 1 + outfits.length) % outfits.length;
        outfitValue.textContent = outfits[gameState.avatar.outfit].name;
        playSoundEffect("click");
        updateAvatarPreviews();
    });
    document.getElementById("next-outfit").addEventListener("click", () => {
        gameState.avatar.outfit = (gameState.avatar.outfit + 1) % outfits.length;
        outfitValue.textContent = outfits[gameState.avatar.outfit].name;
        playSoundEffect("click");
        updateAvatarPreviews();
    });

    // Aura Buttons
    document.getElementById("prev-aura").addEventListener("click", () => {
        gameState.avatar.aura = (gameState.avatar.aura - 1 + auras.length) % auras.length;
        auraValue.textContent = auras[gameState.avatar.aura].name;
        playSoundEffect("click");
        updateAuraClass();
    });
    document.getElementById("next-aura").addEventListener("click", () => {
        gameState.avatar.aura = (gameState.avatar.aura + 1) % auras.length;
        auraValue.textContent = auras[gameState.avatar.aura].name;
        playSoundEffect("click");
        updateAuraClass();
    });

    // Lock in and start!
    document.getElementById("lock-vibe-btn").addEventListener("click", () => {
        playSoundEffect("success");
        navigateToScreen("screen-lvl1");
    });

    // --- Screen 3 Events (Level 1: Meadow) ---
    const q1Choices = document.querySelectorAll("#q1-choices button");
    const q1Feedback = document.getElementById("q1-feedback");
    const q1FeedbackMsg = q1Feedback.querySelector(".feedback-msg");
    const q1NextBtn = document.getElementById("q1-next-btn");
    const q1CorrectIndex = 0; // "Soft Toy"

    q1Choices.forEach(button => {
        button.addEventListener("click", (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            q1Feedback.classList.remove("hidden", "correct", "incorrect");

            if (index === q1CorrectIndex) {
                playSoundEffect("success");
                q1Feedback.classList.add("correct");
                q1FeedbackMsg.textContent = "Correct! That cute soft toy was the perfect start to our memories! 🧸💖";
                q1NextBtn.classList.remove("hidden");
                // Disable all choices
                q1Choices.forEach(b => b.disabled = true);
                updateAvatarPreviews("happy");
            } else {
                playSoundEffect("fail");
                q1Feedback.classList.add("incorrect");
                q1FeedbackMsg.textContent = "Aww, try again! Hint: It's super fluffy, cute, and perfect for warm hugs! 🧸🎀";
                updateAvatarPreviews("thinking");
            }
        });
    });

    q1NextBtn.addEventListener("click", () => {
        playSoundEffect("click");
        // Trigger walk animation across meadow screen
        const avatar = document.getElementById("lvl1-player-sprite");
        avatar.classList.add("walk-across", "walking");

        setTimeout(() => {
            avatar.classList.remove("walking");
            navigateToScreen("screen-lvl2");
            updateAvatarPreviews("thinking");
        }, 2100);
    });

    // --- Screen 4 Events (Level 2: Forest) ---
    const q2Choices = document.querySelectorAll("#q2-choices button");
    const q2Feedback = document.getElementById("q2-feedback");
    const q2FeedbackMsg = q2Feedback.querySelector(".feedback-msg");
    const q2NextBtn = document.getElementById("q2-next-btn");
    const q2CorrectIndex = 0; // "Madammmmm"

    q2Choices.forEach(button => {
        button.addEventListener("click", (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            q2Feedback.classList.remove("hidden", "correct", "incorrect");

            if (index === q2CorrectIndex) {
                playSoundEffect("success");
                q2Feedback.classList.add("correct");
                q2FeedbackMsg.textContent = "Yes, Madammmmm! You'll always be the boss of my heart! 👑🥰";
                q2NextBtn.classList.remove("hidden");
                q2Choices.forEach(b => b.disabled = true);
                updateAvatarPreviews("happy");
            } else {
                playSoundEffect("fail");
                q2Feedback.classList.add("incorrect");
                q2FeedbackMsg.textContent = "Aww, try again! Hint: It's a very respectful but super cute way to address you! 👑🤭";
                updateAvatarPreviews("thinking");
            }
        });
    });

    q2NextBtn.addEventListener("click", () => {
        playSoundEffect("click");
        const avatar = document.getElementById("lvl2-player-sprite");
        avatar.classList.add("walk-across", "walking");

        setTimeout(() => {
            avatar.classList.remove("walking");
            navigateToScreen("screen-lvl3");
        }, 2100);
    });

    // --- Screen 5 Events (Level 3: Present Boss Clicker) ---
    const presentBox = document.getElementById("bday-present");
    const heartBtn = document.getElementById("heart-tap-btn");
    const loveFill = document.getElementById("love-fill");
    const loveText = document.getElementById("love-percent-text");
    const presentFace = presentBox.querySelector(".present-face");

    function doPresentTap(clientX, clientY) {
        if (gameState.loveClicks >= gameState.loveRequired) return;

        gameState.loveClicks++;
        playSoundEffect("coin");

        // Calculate percentage
        const pct = Math.min(100, Math.floor((gameState.loveClicks / gameState.loveRequired) * 100));
        loveFill.style.width = `${pct}%`;
        loveText.textContent = `${pct}%`;

        // Update wiggling speed and expressions based on clicks
        presentBox.classList.add("shaking");
        const speed = Math.max(0.04, 0.45 - (gameState.loveClicks * 0.018));
        presentBox.style.setProperty("--shake-speed", `${speed}s`);

        if (pct >= 25 && pct < 60) {
            presentFace.innerHTML = `<span class="eye left">o</span><span class="mouth">_</span><span class="eye right">o</span>`;
        } else if (pct >= 60 && pct < 90) {
            presentFace.innerHTML = `<span class="eye left">O</span><span class="mouth">o</span><span class="eye right">O</span>`;
        } else if (pct >= 90) {
            presentFace.innerHTML = `<span class="eye left">⭐</span><span class="mouth">▽</span><span class="eye right">⭐</span>`;
        }

        // Spawn flying heart particle
        createFloatingHeart(clientX, clientY);

        if (gameState.loveClicks >= gameState.loveRequired) {
            presentBox.classList.remove("shaking");
            setTimeout(() => {
                triggerConfettiExplosion();
                navigateToScreen("screen-victory");
            }, 600);
        }
    }

    // Heart clicks
    heartBtn.addEventListener("click", (e) => {
        // Use button coordinates as default spark center
        const rect = e.currentTarget.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top;
        doPresentTap(cx, cy);
    });

    presentBox.addEventListener("click", (e) => {
        doPresentTap(e.clientX, e.clientY);
    });

    // Create a CSS floating heart
    function createFloatingHeart(x, y) {
        const heart = document.createElement("div");
        heart.textContent = "💖";
        heart.style.position = "fixed";
        heart.style.left = `${x || window.innerWidth / 2}px`;
        heart.style.top = `${y || window.innerHeight / 2}px`;
        heart.style.fontSize = `${Math.floor(Math.random() * 20) + 16}px`;
        heart.style.pointerEvents = "none";
        heart.style.zIndex = "1000";
        heart.style.transform = "translate(-50%, -50%)";

        // Random drift styling
        const driftX = (Math.random() - 0.5) * 160;
        const driftY = -(Math.random() * 150 + 100);
        const rot = (Math.random() - 0.5) * 60;

        document.body.appendChild(heart);

        // CSS Transition float up
        heart.animate([
            { transform: "translate(-50%, -50%) scale(0.6) rotate(0deg)", opacity: 1 },
            { transform: `translate(calc(-50% + ${driftX}px), calc(-50% + ${driftY}px)) scale(1.3) rotate(${rot}deg)`, opacity: 0 }
        ], {
            duration: 1200,
            easing: "cubic-bezier(0.25, 1, 0.5, 1)"
        });

        setTimeout(() => heart.remove(), 1200);
    }

    // --- Screen 6: Victory Tab Controls ---
    const tabLetter = document.getElementById("tab-letter");
    const tabGallery = document.getElementById("tab-gallery");
    const tabCake = document.getElementById("tab-cake");

    const contentLetter = document.getElementById("content-letter");
    const contentGallery = document.getElementById("content-gallery");
    const contentCake = document.getElementById("content-cake");

    function activateTab(tabBtn, contentPane) {
        // Clear buttons
        document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active-tab"));
        // Clear contents
        document.querySelectorAll(".tab-content").forEach(pane => {
            pane.classList.add("hidden");
            pane.classList.remove("active");
        });

        // Set active
        tabBtn.classList.add("active-tab");
        contentPane.classList.remove("hidden");
        contentPane.classList.add("active");
        playSoundEffect("click");
    }

    tabLetter.addEventListener("click", () => activateTab(tabLetter, contentLetter));
    tabGallery.addEventListener("click", () => activateTab(tabGallery, contentGallery));
    tabCake.addEventListener("click", () => {
        activateTab(tabCake, contentCake);
        // Redraw cupcake when container becomes visible
        setTimeout(drawCupcake, 50);
    });

    // Polaroid card flips
    document.querySelectorAll(".polaroid-card").forEach(card => {
        card.addEventListener("click", () => {
            card.classList.toggle("flipped");
            playSoundEffect("click");
        });
    });

    // --- Confetti & Cherry Blossom Canvas Loops ---
    const canvas = document.getElementById("particle-canvas");
    const ctx = canvas.getContext("2d");
    let animationFrameId = null;
    let particles = [];

    // Resize canvas
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    // Spawn falling elements
    function startCherryBlossoms() {
        particles = [];
        // Populate initial cherry blossoms
        for (let i = 0; i < 45; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * -canvas.height,
                size: Math.random() * 8 + 6,
                speedX: Math.random() * 1.5 - 0.5,
                speedY: Math.random() * 1.2 + 0.8,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.03,
                type: "petal"
            });
        }
        if (!animationFrameId) particleLoop();
    }

    function triggerConfettiExplosion() {
        initAudio();
        playSoundEffect("unlock");

        // Spawn 150 confetti elements at center of screen
        const startX = canvas.width / 2;
        const startY = canvas.height / 2;

        for (let i = 0; i < 150; i++) {
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 15 + 5;
            const colors = ["#FFB7C5", "#FFE5B4", "#D8BFD8", "#FFF0F5", "#8E6F94", "#FF5274", "#FFD700"];

            particles.push({
                x: startX,
                y: startY,
                size: Math.random() * 7 + 4,
                speedX: Math.cos(angle) * velocity,
                speedY: Math.sin(angle) * velocity - 3, // slightly upward focus
                gravity: 0.28,
                color: colors[Math.floor(Math.random() * colors.length)],
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.2,
                decay: Math.random() * 0.015 + 0.01,
                alpha: 1,
                type: "confetti"
            });
        }
        if (!animationFrameId) particleLoop();
    }

    function particleLoop() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach((p, idx) => {
            if (p.type === "petal") {
                // Update petal position
                p.y += p.speedY;
                p.x += p.speedX + Math.sin(p.y / 30) * 0.5;
                p.rot += p.rotSpeed;

                // Draw petal
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.fillStyle = "rgba(255, 183, 197, 0.75)";
                ctx.beginPath();
                // Draw cute cherry blossom petal curve
                ctx.ellipse(0, 0, p.size, p.size / 2, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();

                // Recycle petal to top
                if (p.y > canvas.height) {
                    p.y = -20;
                    p.x = Math.random() * canvas.width;
                }
            } else if (p.type === "confetti") {
                // Update confetti physics
                p.x += p.speedX;
                p.y += p.speedY;
                p.speedY += p.gravity;
                p.rot += p.rotSpeed;
                p.alpha -= p.decay;

                // Draw confetti
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = Math.max(0, p.alpha);

                // Draw small block/ribbon
                ctx.fillRect(-p.size / 2, -p.size, p.size, p.size * 1.5);
                ctx.restore();

                // Remove dead confetti
                if (p.alpha <= 0 || p.y > canvas.height) {
                    particles.splice(idx, 1);
                }
            }
        });

        animationFrameId = requestAnimationFrame(particleLoop);
    }

    // --- Interactive Cupcake Designer Canvas ---
    const cupcakeCanvas = document.getElementById("cupcake-canvas");
    const cupcakeCtx = cupcakeCanvas.getContext("2d");

    // Colors mapping
    const baseColors = {
        strawberry: "#FFB7C5",
        vanilla: "#F3E5AB",
        matcha: "#A9DFBF",
        chocolate: "#5C4033"
    };

    const frostingColors = {
        lavender: "#E8DAEF",
        peach: "#FFE5B4",
        cherrypink: "#FF69B4",
        mint: "#D4EFDF"
    };

    // Draw logic
    function drawCupcake() {
        const c = cupcakeCtx;
        const w = cupcakeCanvas.width;
        const h = cupcakeCanvas.height;

        c.clearRect(0, 0, w, h);

        // Draw shadow base plate
        c.fillStyle = "rgba(74, 53, 79, 0.08)";
        c.beginPath();
        c.ellipse(150, 240, 100, 20, 0, 0, Math.PI * 2);
        c.fill();

        // 1. Draw Cupcake Liner / Cup Wrapper
        c.fillStyle = "#A569BD"; // Default liner purple
        if (gameState.cupcake.base === "chocolate") c.fillStyle = "#D35400"; // Orange contrast
        if (gameState.cupcake.base === "matcha") c.fillStyle = "#F39C12";    // Yellow contrast
        if (gameState.cupcake.base === "vanilla") c.fillStyle = "#EC7063";   // Coral contrast

        c.beginPath();
        c.moveTo(90, 160);
        c.lineTo(110, 230);
        c.lineTo(190, 230);
        c.lineTo(210, 160);
        c.closePath();
        c.fill();
        c.strokeStyle = "#4A354F";
        c.lineWidth = 4;
        c.stroke();

        // Liner stripes / ribs
        c.strokeStyle = "rgba(74, 53, 79, 0.2)";
        c.lineWidth = 3;
        for (let xOffset = 110; xOffset <= 190; xOffset += 16) {
            c.beginPath();
            // line up
            const ratio = (xOffset - 110) / 80;
            const topX = 90 + ratio * 120;
            c.moveTo(topX, 160);
            c.lineTo(xOffset, 230);
            c.stroke();
        }

        // 2. Draw Sponge/Cake Base
        c.fillStyle = baseColors[gameState.cupcake.base];
        c.beginPath();
        c.arc(150, 160, 58, Math.PI, 0);
        c.fill();
        c.strokeStyle = "#4A354F";
        c.lineWidth = 4;
        c.stroke();

        // 3. Draw Frosting Swirl Layers
        c.fillStyle = frostingColors[gameState.cupcake.frosting];

        // Base frosting blob
        c.beginPath();
        c.ellipse(150, 134, 66, 26, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        // Middle frosting blob
        c.beginPath();
        c.ellipse(150, 114, 52, 22, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        // Top frosting swirl dome
        c.beginPath();
        c.arc(150, 94, 25, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        // Little swirls accents
        c.fillStyle = "rgba(255, 255, 255, 0.4)";
        c.beginPath();
        c.ellipse(135, 126, 12, 5, -0.2, 0, Math.PI * 2);
        c.ellipse(142, 106, 10, 4, -0.2, 0, Math.PI * 2);
        c.fill();

        // 4. Draw Rainbow Sprinkles if enabled
        if (gameState.cupcake.topping === "sprinkles") {
            const sprinkleColors = ["#E74C3C", "#3498DB", "#F1C40F", "#2ECC71", "#FF69B4", "#FFF"];
            const sprinkleLocs = [
                { x: 110, y: 132, r: 0.5 }, { x: 130, y: 140, r: -0.8 },
                { x: 155, y: 136, r: 0.3 }, { x: 175, y: 142, r: -0.2 },
                { x: 190, y: 130, r: 0.7 }, { x: 125, y: 118, r: 0.2 },
                { x: 145, y: 120, r: -0.4 }, { x: 168, y: 116, r: 0.9 },
                { x: 142, y: 96, r: -0.6 }, { x: 158, y: 94, r: 0.5 }
            ];

            sprinkleLocs.forEach(spr => {
                c.save();
                c.translate(spr.x, spr.y);
                c.rotate(spr.r);
                c.fillStyle = sprinkleColors[Math.floor((spr.x + spr.y) % sprinkleColors.length)];
                c.fillRect(-4, -1.5, 8, 3);
                c.strokeStyle = "#4A354F";
                c.lineWidth = 1;
                c.strokeRect(-4, -1.5, 8, 3);
                c.restore();
            });
        }

        // 5. Draw Special Touch: Candle
        if (gameState.cupcake.candle) {
            // Stand stick
            c.fillStyle = "#F5B041";
            c.fillRect(146, 50, 8, 30);
            c.strokeStyle = "#4A354F";
            c.lineWidth = 3;
            c.strokeRect(146, 50, 8, 30);

            // Candle stripes
            c.fillStyle = "#E74C3C";
            c.fillRect(146, 56, 8, 4);
            c.fillRect(146, 68, 8, 4);

            // Wick
            c.strokeStyle = "#4A354F";
            c.lineWidth = 2.5;
            c.beginPath();
            c.moveTo(150, 50);
            c.lineTo(150, 43);
            c.stroke();

            // Flame (flickering orange/yellow)
            const flamePulse = Math.sin(Date.now() / 80) * 2;
            const flameGrad = c.createRadialGradient(150, 32, 2, 150, 32, 14);
            flameGrad.addColorStop(0, "#FFFFE0");
            flameGrad.addColorStop(0.3, "#F39C12");
            flameGrad.addColorStop(1, "rgba(231, 76, 60, 0)");

            c.fillStyle = flameGrad;
            c.beginPath();
            c.moveTo(150, 18 + flamePulse);
            c.quadraticCurveTo(158 + flamePulse / 2, 32, 150, 42);
            c.quadraticCurveTo(142 - flamePulse / 2, 32, 150, 18 + flamePulse);
            c.fill();
        }

        // 6. Draw Single Toppings
        if (gameState.cupcake.topping === "cherry") {
            // Stem
            c.strokeStyle = "#4A354F";
            c.lineWidth = 3;
            c.beginPath();
            c.arc(162, 60, 20, 1.2 * Math.PI, 1.7 * Math.PI);
            c.stroke();

            // Red ball
            c.fillStyle = "#C0392B";
            c.beginPath();
            c.arc(150, 78, 14, 0, Math.PI * 2);
            c.fill();
            c.stroke();

            // Reflection spark
            c.fillStyle = "#FFF";
            c.beginPath();
            c.arc(145, 73, 4, 0, Math.PI * 2);
            c.fill();
        } else if (gameState.cupcake.topping === "star") {
            // Gold Star
            c.save();
            c.translate(150, 76);
            c.fillStyle = "#F1C40F";
            c.strokeStyle = "#4A354F";
            c.lineWidth = 3.5;
            c.beginPath();
            // Standard 5 point star drawing
            let rot = Math.PI / 2 * 3;
            let step = Math.PI / 5;
            c.moveTo(0, -15);
            for (let i = 0; i < 5; i++) {
                c.lineTo(Math.cos(rot) * 15, Math.sin(rot) * 15);
                rot += step;
                c.lineTo(Math.cos(rot) * 6, Math.sin(rot) * 6);
                rot += step;
            }
            c.closePath();
            c.fill();
            c.stroke();
            c.restore();
        }

        // 7. Draw Magic Sparkles
        if (gameState.cupcake.sparkles) {
            const sparklePulse = Math.sin(Date.now() / 150) * 1.5;
            const drawSparkle = (sx, sy, size) => {
                c.save();
                c.translate(sx, sy);
                c.fillStyle = "#F1C40F";
                c.beginPath();
                c.moveTo(0, -size - sparklePulse);
                c.quadraticCurveTo(0, 0, size + sparklePulse, 0);
                c.quadraticCurveTo(0, 0, 0, size + sparklePulse);
                c.quadraticCurveTo(0, 0, -size - sparklePulse, 0);
                c.quadraticCurveTo(0, 0, 0, -size - sparklePulse);
                c.fill();
                c.restore();
            };

            drawSparkle(65, 100, 6);
            drawSparkle(235, 115, 8);
            drawSparkle(90, 205, 5);
        }
    }

    // Designer option listeners
    document.querySelectorAll(".design-option").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const target = e.currentTarget;
            const type = target.dataset.type;
            const val = target.dataset.value;

            if (type === "base") {
                gameState.cupcake.base = val;
                // Swap active class
                document.querySelectorAll("#btn-group-base .design-option").forEach(b => b.classList.remove("active"));
                target.classList.add("active");
            } else if (type === "frosting") {
                gameState.cupcake.frosting = val;
                document.querySelectorAll("#btn-group-frosting .design-option").forEach(b => b.classList.remove("active"));
                target.classList.add("active");
            } else if (type === "topping") {
                gameState.cupcake.topping = val;
                document.querySelectorAll("#btn-group-topping .design-option").forEach(b => b.classList.remove("active"));
                target.classList.add("active");
            }
            playSoundEffect("click");
            drawCupcake();
        });
    });

    // Toggle Candle
    const toggleCandle = document.getElementById("toggle-candle");
    toggleCandle.addEventListener("click", () => {
        gameState.cupcake.candle = !gameState.cupcake.candle;
        toggleCandle.classList.toggle("active");
        playSoundEffect("click");
        drawCupcake();
    });

    // Toggle Sparkles
    const toggleSparkles = document.getElementById("toggle-sparkles");
    toggleSparkles.addEventListener("click", () => {
        gameState.cupcake.sparkles = !gameState.cupcake.sparkles;
        toggleSparkles.classList.toggle("active");
        playSoundEffect("click");
        drawCupcake();
    });

    // Lighter spark button
    const lightCandleBtn = document.getElementById("light-candle-btn");
    lightCandleBtn.addEventListener("click", () => {
        playSoundEffect("success");
        // Trigger small sparks near flame
        for (let i = 0; i < 15; i++) {
            const angle = Math.random() * Math.PI * 2;
            const vel = Math.random() * 4 + 1;
            particles.push({
                x: cupcakeCanvas.getBoundingClientRect().left + 150,
                y: cupcakeCanvas.getBoundingClientRect().top + 32,
                size: Math.random() * 3 + 2,
                speedX: Math.cos(angle) * vel,
                speedY: Math.sin(angle) * vel - 1,
                gravity: 0.1,
                color: "#FFA500",
                rot: 0,
                rotSpeed: 0,
                decay: 0.03,
                alpha: 1,
                type: "confetti"
            });
        }
    });

    // Save cupcake button download
    document.getElementById("save-cupcake-btn").addEventListener("click", () => {
        playSoundEffect("unlock");

        // Export to data URL
        const dataURL = cupcakeCanvas.toDataURL("image/png");

        // Create link and simulate click
        const link = document.createElement("a");
        link.download = `shyantikas-bday-cupcake-${Date.now()}.png`;
        link.href = dataURL;
        link.click();
    });

    // Request animation frame render loop to animate flame & sparkles
    function animateCupcakeFrame() {
        if (gameState.currentScreen === "screen-victory" && document.getElementById("content-cake").classList.contains("active")) {
            drawCupcake();
        }
        requestAnimationFrame(animateCupcakeFrame);
    }
    animateCupcakeFrame();
});

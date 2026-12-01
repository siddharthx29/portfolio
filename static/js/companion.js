/* ==========================================================================
   SIDDHARTH-BOT — Live Roaming Portfolio Companion
   Smoothly walks across the viewport, tracks cursor, waves on click.
   ========================================================================== */
(function () {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    const host = document.createElement('div');
    host.id = 'sid-companion-layer';
    host.setAttribute('aria-hidden', 'true');
    host.innerHTML = `
        <div class="sid-bot-wrap" id="sidBotWrap" title="Click me!">
            <div class="sid-speech" id="sidSpeech"></div>
            <div class="sid-bot-body" id="sidBotBody">
                <svg class="sid-bot-svg" viewBox="0 0 96 112" width="74" height="86" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <!-- Soft ground shadow -->
                    <ellipse cx="48" cy="105" rx="22" ry="4" fill="rgba(0,0,0,0.45)" class="bot-shadow"/>

                    <!-- Left & Right Legs -->
                    <g class="bot-leg-left">
                        <rect x="35" y="82" width="9" height="17" rx="4.5" fill="#1e222b" stroke="#e0b354" stroke-width="1.5"/>
                        <rect x="33" y="95" width="13" height="6" rx="3" fill="#e0b354"/>
                    </g>
                    <g class="bot-leg-right">
                        <rect x="52" y="82" width="9" height="17" rx="4.5" fill="#1e222b" stroke="#e0b354" stroke-width="1.5"/>
                        <rect x="50" y="95" width="13" height="6" rx="3" fill="#e0b354"/>
                    </g>

                    <!-- Torso (Plaid-inspired warm amber/obsidian jacket) -->
                    <rect x="27" y="52" width="42" height="33" rx="11" fill="#181b22" stroke="#f3f2ee" stroke-opacity="0.22" stroke-width="1.5"/>
                    <path d="M36 53V84M48 53V84M60 53V84" stroke="#e0b354" stroke-opacity="0.22" stroke-width="1.2"/>
                    <path d="M28 64H68M28 74H68" stroke="#e0b354" stroke-opacity="0.22" stroke-width="1.2"/>
                    <!-- Core badge -->
                    <circle cx="48" cy="68" r="4.5" fill="#e0b354"/>

                    <!-- Left Arm -->
                    <g class="bot-arm-left">
                        <rect x="16" y="54" width="9" height="22" rx="4.5" fill="#1e222b" stroke="#f3f2ee" stroke-opacity="0.24" stroke-width="1.5"/>
                        <circle cx="20.5" cy="76" r="3.5" fill="#e0b354"/>
                    </g>

                    <!-- Right Arm (waves) -->
                    <g class="bot-arm-right">
                        <rect x="71" y="54" width="9" height="22" rx="4.5" fill="#1e222b" stroke="#f3f2ee" stroke-opacity="0.24" stroke-width="1.5"/>
                        <circle cx="75.5" cy="76" r="3.5" fill="#e0b354"/>
                    </g>

                    <!-- Antenna -->
                    <line x1="48" y1="14" x2="48" y2="6" stroke="#e0b354" stroke-width="2" stroke-linecap="round"/>
                    <circle cx="48" cy="5" r="3.2" fill="#34d399" class="bot-antenna-tip"/>

                    <!-- Head (Cartoonish Siddharth-bot) -->
                    <rect x="22" y="14" width="52" height="38" rx="14" fill="#14161b" stroke="#f3f2ee" stroke-opacity="0.3" stroke-width="1.6"/>

                    <!-- Stylized dark hair sweep -->
                    <path d="M23 24C23 15 31 11 48 11C64 11 73 16 73 24C67 20 57 18 46 19C35 20 28 22 23 24Z" fill="#090a0c"/>

                    <!-- Visor / Face Screen -->
                    <rect x="28" y="24" width="40" height="20" rx="8" fill="#0b0c0e" stroke="#e0b354" stroke-opacity="0.45" stroke-width="1.2"/>

                    <!-- Eyes (track cursor) -->
                    <g class="bot-eyes" id="sidBotEyes">
                        <circle cx="39" cy="33" r="3.4" fill="#f3f2ee"/>
                        <circle cx="57" cy="33" r="3.4" fill="#f3f2ee"/>
                        <circle cx="39.8" cy="33" r="1.5" fill="#0b0c0e" class="bot-pupil-l"/>
                        <circle cx="57.8" cy="33" r="1.5" fill="#0b0c0e" class="bot-pupil-r"/>
                    </g>

                    <!-- Subtle friendly smile / beard-line accent -->
                    <path d="M43 39.5C45 41.5 51 41.5 53 39.5" stroke="#e0b354" stroke-width="1.6" stroke-linecap="round"/>
                </svg>
            </div>
        </div>
    `;

    document.body.appendChild(host);

    const wrap = document.getElementById('sidBotWrap');
    const bodyEl = document.getElementById('sidBotBody');
    const speech = document.getElementById('sidSpeech');
    const pupilL = host.querySelector('.bot-pupil-l');
    const pupilR = host.querySelector('.bot-pupil-r');

    const lines = [
        "Hey! I'm Sid-Bot 👋",
        "Check out RideCompare!",
        "Built with Python & Figma",
        "Click me to say hi!",
        "MCA Student @ Rajagiri"
    ];

    let x = Math.min(window.innerWidth - 110, Math.max(24, window.innerWidth * 0.72));
    let dir = -1; // -1 left, 1 right
    let paused = false;
    let isHovered = false;
    let speed = 0.75; // px per frame
    let lastTime = performance.now();
    let speechTimer = null;
    let lineIndex = 0;

    function showSpeech(text, duration = 2800) {
        speech.textContent = text;
        speech.classList.add('visible');
        clearTimeout(speechTimer);
        speechTimer = setTimeout(() => {
            speech.classList.remove('visible');
        }, duration);
    }

    function updatePosition(now) {
        const dt = Math.min(32, now - lastTime) / 16.67;
        lastTime = now;

        const maxX = Math.max(24, window.innerWidth - 96);
        const minX = 16;

        if (!paused && !isHovered) {
            x += dir * speed * dt;
            if (x <= minX) {
                x = minX;
                dir = 1;
            } else if (x >= maxX) {
                x = maxX;
                dir = -1;
            }
            wrap.classList.add('is-walking');
            bodyEl.style.transform = dir === -1 ? 'scaleX(-1)' : 'scaleX(1)';
        } else {
            wrap.classList.remove('is-walking');
        }

        wrap.style.transform = `translate3d(${x}px, 0, 0)`;
        requestAnimationFrame(updatePosition);
    }

    // Periodic idle pause & wave
    setInterval(() => {
        if (isHovered || document.hidden) return;
        if (Math.random() < 0.45) {
            paused = true;
            wrap.classList.add('is-waving');
            if (Math.random() < 0.55) {
                showSpeech(lines[lineIndex % lines.length], 2600);
                lineIndex++;
            }
            setTimeout(() => {
                wrap.classList.remove('is-waving');
                paused = false;
            }, 2400);
        }
    }, 6500);

    // Cursor eye-tracking
    window.addEventListener('mousemove', (e) => {
        const rect = wrap.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + 34;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const angle = Math.atan2(dy, dx);
        const dist = Math.min(1.6, Math.hypot(dx, dy) / 140);
        const ox = Math.cos(angle) * dist * (dir === -1 && !paused && !isHovered ? -1 : 1);
        const oy = Math.sin(angle) * dist;

        if (pupilL && pupilR) {
            pupilL.setAttribute('cx', (39 + ox).toFixed(2));
            pupilL.setAttribute('cy', (33 + oy).toFixed(2));
            pupilR.setAttribute('cx', (57 + ox).toFixed(2));
            pupilR.setAttribute('cy', (33 + oy).toFixed(2));
        }
    }, { passive: true });

    // Hover & Click interactions
    wrap.addEventListener('mouseenter', () => {
        isHovered = true;
        wrap.classList.add('is-waving');
    });

    wrap.addEventListener('mouseleave', () => {
        isHovered = false;
        wrap.classList.remove('is-waving');
    });

    wrap.addEventListener('click', () => {
        wrap.classList.remove('is-jumping');
        void wrap.offsetWidth;
        wrap.classList.add('is-jumping');
        showSpeech(lines[lineIndex % lines.length], 2800);
        lineIndex++;
        setTimeout(() => wrap.classList.remove('is-jumping'), 650);
    });

    // Initial greeting shortly after load
    setTimeout(() => {
        showSpeech("Hey! I'm Sid-Bot 👋", 2800);
    }, 1800);

    requestAnimationFrame(updatePosition);
})();

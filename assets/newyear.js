/*
 * Copyright (c) 2025-2026 Yunyun (Wang Yaoze)
 * Licensed under the Apache License, Version 2.0.
 * See the LICENSE file in the repository root for the full text.
 * Source: https://github.com/NomenID/skin-nomen-2027
 * Project: https://nomenid.org/
 */

(function () {
    'use strict';

    var cfg = window.NomenNewYear || {};
    if (!cfg || cfg.enabled === false) {
        return;
    }

    var year = parseInt(cfg.year, 10);
    if (!year) {
        return;
    }

    var now = Date.now() / 1000;
    if (cfg.windowStart && now < Number(cfg.windowStart)) {
        return;
    }
    if (cfg.windowEnd && now >= Number(cfg.windowEnd)) {
        return;
    }
    if (!cfg.loggedIn && cfg.guest === false) {
        return;
    }

    var cookieName = cfg.cookieName || 'nomen_newyear';
    var storageKey = cfg.storageKey || ('nomen.newyear.' + year);

    if (seen()) {
        return;
    }

    var root = document.documentElement;
    var overlay = null;
    var canvas = null;
    var ctx = null;
    var raf = 0;
    var finished = false;
    var startedAt = 0;
    var lastFrame = 0;
    var nextLaunch = 0;
    var width = 0;
    var height = 0;
    var dpr = 1;
    var rockets = [];
    var particles = [];
    var stars = [];
    var motes = [];
    var palette = ['#7aa2f7', '#a9c1ff', '#f2d08a', '#ffffff', '#8ce3c3', '#c7b3ff'];
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var duration = Math.max(4000, Number(cfg.duration) || 9500);
    var previousFocus = null;
    var skipTimer = 0;

    function seen() {
        try {
            if (window.localStorage && localStorage.getItem(storageKey) === '1') {
                return true;
            }
        } catch (e) {
        }

        var cookies = (document.cookie || '').split(';');
        for (var i = 0; i < cookies.length; i++) {
            if (cookies[i].trim() === cookieName + '=' + year) {
                return true;
            }
        }

        return false;
    }

    function markSeen() {
        try {
            localStorage.setItem(storageKey, '1');
        } catch (e) {
        }

        var secure = location.protocol === 'https:' ? ';Secure' : '';
        document.cookie = cookieName + '=' + year + ';path=/;max-age=31536000;SameSite=Lax' + secure;
    }

    function report() {
        if (!cfg.loggedIn || cfg.report === false || typeof window.fetch !== 'function') {
            return;
        }

        try {
            var request = window.fetch(location.href, {
                method: 'GET',
                headers: { 'X-Nomen-NewYear': '1' },
                credentials: 'same-origin',
                cache: 'no-store',
                keepalive: true,
            });
            if (request && typeof request.catch === 'function') {
                request.catch(function () {
                });
            }
        } catch (e) {
        }
    }

    function finish(completed) {
        if (finished) {
            return;
        }
        finished = true;

        window.cancelAnimationFrame(raf);

        if (overlay) {
            overlay.classList.remove('ny--in');
            overlay.classList.add('ny--out');
        }

        markSeen();
        if (completed) {
            report();
        }

        document.dispatchEvent(new CustomEvent('nomen:newyear:done', {
            detail: { year: year, completed: completed },
        }));

        window.clearTimeout(skipTimer);
        skipTimer = window.setTimeout(function () {
            root.classList.remove('ny-open');
            if (overlay && overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
            overlay = null;
            canvas = null;
            ctx = null;
            particles = [];
            rockets = [];
            stars = [];
            motes = [];
            if (previousFocus && typeof previousFocus.focus === 'function') {
                try {
                    previousFocus.focus({ preventScroll: true });
                } catch (e) {
                }
            }
        }, 600);
    }

    function build() {
        previousFocus = document.activeElement;

        overlay = document.createElement('div');
        overlay.className = 'ny';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', cfg.label || 'Happy New Year');
        overlay.tabIndex = -1;

        canvas = document.createElement('canvas');
        canvas.className = 'ny__canvas';
        overlay.appendChild(canvas);

        var content = document.createElement('div');
        content.className = 'ny__content';

        var yearNode = document.createElement('div');
        yearNode.className = 'ny__year';
        yearNode.setAttribute('aria-hidden', 'true');
        String(year).split('').forEach(function (digit) {
            var span = document.createElement('span');
            span.textContent = digit;
            yearNode.appendChild(span);
        });

        var line = document.createElement('div');
        line.className = 'ny__line';

        var greeting = document.createElement('p');
        greeting.className = 'ny__greeting';
        greeting.textContent = cfg.label || 'Happy New Year';

        content.appendChild(yearNode);
        content.appendChild(line);
        content.appendChild(greeting);

        var skip = document.createElement('button');
        skip.type = 'button';
        skip.className = 'ny__skip';
        skip.textContent = '×';
        skip.setAttribute('aria-label', cfg.skipLabel || 'Close');
        skip.addEventListener('click', function () {
            finish(false);
        });

        overlay.appendChild(content);
        overlay.appendChild(skip);
        document.body.appendChild(overlay);

        overlay.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                event.preventDefault();
                finish(false);
            }
        });

        overlay.focus({ preventScroll: true });

        window.requestAnimationFrame(function () {
            if (overlay) {
                overlay.classList.add('ny--in');
            }
        });
    }

    function resize() {
        if (!canvas) {
            return;
        }

        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';

        ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.fillStyle = '#05070d';
            ctx.fillRect(0, 0, width, height);
        }

        stars = [];
        var count = Math.min(140, Math.round(width * height / 16000));
        for (var i = 0; i < count; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height * 0.8,
                r: 0.4 + Math.random() * 1.1,
                phase: Math.random() * Math.PI * 2,
                speed: 0.5 + Math.random() * 1.4,
            });
        }

        motes = [];
        for (var j = 0; j < 46; j++) {
            motes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                r: 0.8 + Math.random() * 2.2,
                phase: Math.random() * Math.PI * 2,
                speed: 0.25 + Math.random() * 0.7,
                drift: 0.6 + Math.random() * 1.8,
            });
        }
    }

    function launchRocket() {
        if (!width || !height) {
            return;
        }

        var x = width * (0.1 + Math.random() * 0.8);
        var target = height * (0.14 + Math.random() * 0.38);

        rockets.push({
            x: x,
            y: height + 8,
            vx: (Math.random() - 0.5) * 36,
            vy: -(height * (0.55 + Math.random() * 0.22)),
            target: target,
            trail: [],
        });
    }

    function explode(x, y) {
        var count = 68 + Math.floor(Math.random() * 52);
        var ring = Math.random() < 0.38;
        var color = palette[Math.floor(Math.random() * palette.length)];
        var secondary = palette[Math.floor(Math.random() * palette.length)];

        for (var i = 0; i < count; i++) {
            var angle = ring
                ? (i / count) * Math.PI * 2
                : Math.random() * Math.PI * 2;
            var speed = ring
                ? 135 + Math.random() * 45
                : 55 + Math.random() * 235;
            var life = 1.15 + Math.random() * 0.9;

            particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: life,
                maxLife: life,
                size: 0.9 + Math.random() * 1.9,
                color: Math.random() < 0.72 ? color : secondary,
            });
        }

        if (particles.length > 1500) {
            particles.splice(0, particles.length - 1500);
        }
    }

    function update(dt, time) {
        if (time - nextLaunch > 0) {
            launchRocket();
            if (Math.random() < 0.22) {
                window.setTimeout(launchRocket, 140 + Math.random() * 240);
            }
            nextLaunch = time + 300 + Math.random() * 620;
        }

        for (var i = rockets.length - 1; i >= 0; i--) {
            var rocket = rockets[i];
            rocket.trail.push({ x: rocket.x, y: rocket.y });
            if (rocket.trail.length > 12) {
                rocket.trail.shift();
            }

            rocket.x += rocket.vx * dt;
            rocket.y += rocket.vy * dt;
            rocket.vy += 22 * dt;

            if (rocket.y <= rocket.target) {
                explode(rocket.x, rocket.y);
                rockets.splice(i, 1);
            } else if (rocket.y < -30) {
                rockets.splice(i, 1);
            }
        }

        for (var j = particles.length - 1; j >= 0; j--) {
            var p = particles[j];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx *= 0.988;
            p.vy = p.vy * 0.988 + 30 * dt;
            p.life -= dt;
            if (p.life <= 0) {
                particles.splice(j, 1);
            }
        }
    }

    function drawStars(time) {
        for (var i = 0; i < stars.length; i++) {
            var star = stars[i];
            var twinkle = 0.5 + 0.5 * Math.sin(star.phase + time * 0.001 * star.speed);
            ctx.globalAlpha = 0.18 + twinkle * 0.55;
            ctx.fillStyle = twinkle > 0.8 ? '#f2d08a' : '#cfe0ff';
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalAlpha = 1;
    }

    function drawRocket(rocket) {
        for (var i = 0; i < rocket.trail.length; i++) {
            var point = rocket.trail[i];
            var alpha = (i / rocket.trail.length) * 0.55;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#f2d08a';
            ctx.beginPath();
            ctx.arc(point.x, point.y, 1.1, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#fff4d0';
        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, 2.1, 0, Math.PI * 2);
        ctx.fill();
    }

    function drawMotes(time) {
        for (var i = 0; i < motes.length; i++) {
            var mote = motes[i];
            var x = mote.x + Math.sin(time * 0.00022 * mote.speed + mote.phase) * 18;
            var y = mote.y - ((time * 0.012 * mote.drift) % (height + 80)) + 40;
            if (y < -20) {
                y += height + 80;
            }
            var pulse = 0.5 + 0.5 * Math.sin(mote.phase + time * 0.0008);
            ctx.globalAlpha = 0.05 + pulse * 0.16;
            ctx.fillStyle = i % 3 === 0 ? '#f2d08a' : '#cfe0ff';
            ctx.beginPath();
            ctx.arc(x, y, mote.r, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalAlpha = 1;
    }

    function drawParticles() {
        for (var i = 0; i < particles.length; i++) {
            var p = particles[i];
            var alpha = Math.max(0, p.life / p.maxLife);
            if (alpha <= 0) {
                continue;
            }

            ctx.globalAlpha = alpha * 0.16;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 3.2, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalAlpha = 1;
    }

    function frame(time) {
        if (finished || !ctx) {
            return;
        }

        if (!startedAt) {
            startedAt = time;
            lastFrame = time;
            nextLaunch = time + 260;
        }

        var dt = Math.min(50, time - lastFrame) / 1000;
        lastFrame = time;

        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(5, 7, 13, 0.24)';
        ctx.fillRect(0, 0, width, height);

        ctx.globalCompositeOperation = 'lighter';
        drawStars(time);
        drawMotes(time);
        for (var i = 0; i < rockets.length; i++) {
            drawRocket(rockets[i]);
        }
        drawParticles();
        ctx.globalCompositeOperation = 'source-over';

        update(dt, time);

        if (time - startedAt > duration) {
            finish(true);
            return;
        }

        raf = window.requestAnimationFrame(frame);
    }

    function start() {
        var before = new CustomEvent('nomen:newyear:before', {
            cancelable: true,
            detail: { year: year, config: cfg },
        });
        if (!document.dispatchEvent(before)) {
            return;
        }

        build();
        root.classList.add('ny-open');

        if (!overlay) {
            return;
        }

        resize();
        window.addEventListener('resize', resize);

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && overlay) {
                event.preventDefault();
                finish(false);
            }
        });

        if (reduceMotion) {
            window.setTimeout(function () {
                finish(true);
            }, 2600);
            return;
        }

        raf = window.requestAnimationFrame(frame);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();

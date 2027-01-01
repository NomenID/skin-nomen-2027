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

    // 笔画是按 2027 画的；换年份要么补新笔画，要么别播。
    if (year !== 2027) {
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

    var cookieName = cfg.cookieName || 'Nomen2027NewYear';
    var storageKey = cfg.storageKey || 'Nomen2027NewYear';

    if (seen()) {
        return;
    }

    var STROKES = [
        [
            ['M', 70, 70],
            ['C', 70, 45, 115, 32, 155, 42],
            ['C', 200, 52, 212, 92, 192, 128],
            ['C', 172, 164, 110, 224, 62, 280],
            ['C', 52, 292, 58, 300, 72, 300],
            ['L', 245, 300]
        ],
        [
            ['M', 395, 300],
            ['C', 335, 300, 300, 250, 300, 180],
            ['C', 300, 95, 340, 40, 395, 40],
            ['C', 450, 40, 490, 95, 490, 180],
            ['C', 490, 250, 455, 300, 395, 300]
        ],
        [
            ['M', 560, 70],
            ['C', 560, 45, 605, 32, 645, 42],
            ['C', 690, 52, 702, 92, 682, 128],
            ['C', 662, 164, 600, 224, 552, 280],
            ['C', 542, 292, 548, 300, 562, 300],
            ['L', 735, 300]
        ],
        [
            ['M', 800, 40],
            ['L', 948, 40],
            ['C', 955, 55, 945, 90, 930, 120],
            ['L', 800, 300]
        ]
    ];

    var TIMING = [
        { start: 400, draw: 950 },
        { start: 1610, draw: 1150 },
        { start: 3020, draw: 950 },
        { start: 4230, draw: 900 }
    ];

    var END = 5130;
    var HOLD = 1200;
    var duration = Math.max(5000, Number(cfg.duration) || (END + HOLD));

    var root = document.documentElement;
    var overlay = null;
    var canvas = null;
    var ctx = null;
    var raf = 0;
    var finished = false;
    var marked = false;
    var startedAt = 0;
    var lastFrame = 0;
    var width = 0;
    var height = 0;
    var dpr = 1;
    var strokes = [];
    var stars = [];
    var ripples = [];
    var background = null;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var previousFocus = null;
    var skipTimer = 0;
    var lastRipple = 0;
    var completionRipple = false;
    var wakeBoost = 1;

    var BOAT = [
        'M -32 -5 C -20 1, 20 1, 32 -5 L 24 6 C 10 11, -10 11, -24 6 Z',
        'M 0 -4 V -38',
        'M -16 -31 H 16',
        'M 0 -38 L -25 -6',
        'M 0 -38 L 25 -6',
        'M -18 19 H 18'
    ];
    var boatPaths = null;

    function seen() {
        try {
            if (window.localStorage && localStorage.getItem(storageKey)) {
                return true;
            }
        } catch (e) {
        }

        var cookies = (document.cookie || '').split(';');
        for (var i = 0; i < cookies.length; i++) {
            var entry = cookies[i].trim();
            if (entry.indexOf(cookieName + '=') === 0 && entry.length > cookieName.length + 1) {
                return true;
            }
        }

        return false;
    }

    function markSeen() {
        var stamp = String(Date.now());

        try {
            localStorage.setItem(storageKey, stamp);
        } catch (e) {
        }

        var secure = location.protocol === 'https:' ? ';Secure' : '';
        document.cookie = cookieName + '=' + stamp + ';path=/;max-age=63072000;SameSite=Lax' + secure;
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

    function markSeenOnce() {
        if (marked) {
            return;
        }
        marked = true;
        markSeen();
        report();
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

        document.dispatchEvent(new CustomEvent('nomen:newyear:done', {
            detail: { year: year, completed: completed },
        }));

        window.clearTimeout(skipTimer);
        skipTimer = window.setTimeout(function () {
            root.classList.remove('ny-open');
            window.removeEventListener('resize', resize);
            if (overlay && overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
            overlay = null;
            canvas = null;
            ctx = null;
            strokes = [];
            stars = [];
            ripples = [];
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
        overlay.setAttribute('aria-label', (cfg.label || 'Happy New Year') + ' ' + year);
        overlay.tabIndex = -1;

        canvas = document.createElement('canvas');
        canvas.className = 'ny__canvas';
        overlay.appendChild(canvas);

        var skip = document.createElement('button');
        skip.type = 'button';
        skip.className = 'ny__skip';
        skip.textContent = '×';
        skip.setAttribute('aria-label', cfg.skipLabel || 'Close');

        overlay.appendChild(skip);
        document.body.appendChild(overlay);

        skip.addEventListener('click', function (event) {
            event.stopPropagation();
            finish(false);
        });

        overlay.addEventListener('click', function () {
            finish(false);
        });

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

    function rand(min, max) {
        return min + Math.random() * (max - min);
    }

    function clamp(value, min, max) {
        return value < min ? min : (value > max ? max : value);
    }

    function smooth(from, to, value) {
        var p = clamp((value - from) / (to - from), 0, 1);
        return p * p * (3 - 2 * p);
    }

    function distance(a, b) {
        var dx = a.x - b.x;
        var dy = a.y - b.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    function sampleLine(from, to, points) {
        var steps = Math.max(2, Math.round(distance(from, to) / 5));
        for (var i = 1; i <= steps; i++) {
            var p = i / steps;
            points.push({
                x: from.x + (to.x - from.x) * p,
                y: from.y + (to.y - from.y) * p
            });
        }
    }

    function sampleCubic(from, c1, c2, to, points) {
        var estimate = distance(from, c1) + distance(c1, c2) + distance(c2, to);
        var steps = Math.max(4, Math.round(estimate / 5));
        for (var i = 1; i <= steps; i++) {
            var p = i / steps;
            var q = 1 - p;
            points.push({
                x: q * q * q * from.x + 3 * q * q * p * c1.x + 3 * q * p * p * c2.x + p * p * p * to.x,
                y: q * q * q * from.y + 3 * q * q * p * c1.y + 3 * q * p * p * c2.y + p * p * p * to.y
            });
        }
    }

    function makeStroke(definition) {
        var points = [];
        var current = null;

        for (var i = 0; i < definition.length; i++) {
            var segment = definition[i];
            if (segment[0] === 'M') {
                current = { x: segment[1], y: segment[2] };
                points.push({ x: current.x, y: current.y });
            } else if (segment[0] === 'L') {
                var lineTo = { x: segment[1], y: segment[2] };
                sampleLine(current, lineTo, points);
                current = lineTo;
            } else if (segment[0] === 'C') {
                var c1 = { x: segment[1], y: segment[2] };
                var c2 = { x: segment[3], y: segment[4] };
                var cubicTo = { x: segment[5], y: segment[6] };
                sampleCubic(current, c1, c2, cubicTo, points);
                current = cubicTo;
            }
        }

        var lengths = [0];
        var total = 0;
        for (var j = 1; j < points.length; j++) {
            total += distance(points[j - 1], points[j]);
            lengths.push(total);
        }

        return { local: points, lengths: lengths, total: total, screen: [], time: null };
    }

    function layout() {
        var ratio = width < 640 ? 0.86 : (width < 1024 ? 0.74 : 0.66);
        var boxWidth = Math.min(width * ratio, height * 1.32);
        var scale = boxWidth / 1000;
        var boxHeight = 360 * scale;
        var originX = (width - boxWidth) / 2;
        var originY = height * 0.52 - boxHeight / 2;
        var rotation = -0.052;
        var cos = Math.cos(rotation);
        var sin = Math.sin(rotation);
        var centerX = 500;
        var centerY = 180;

        function project(x, y) {
            var dx = x - centerX;
            var dy = y - centerY;
            return {
                x: originX + (centerX + dx * cos - dy * sin) * scale,
                y: originY + (centerY + dx * sin + dy * cos) * scale
            };
        }

        for (var i = 0; i < STROKES.length; i++) {
            strokes[i] = strokes[i] || makeStroke(STROKES[i]);
            var stroke = strokes[i];
            stroke.screen = stroke.local.map(function (point) {
                return project(point.x, point.y);
            });
            stroke.scale = scale;
        }

        background = null;
        buildStars();
        ripples = [];

        if (reduceMotion) {
            drawAll(strokes[strokes.length - 1], 1, true);
        }
    }

    function buildStars() {
        stars = [];
        var count = Math.round(clamp((width * height) / 14000, 60, 150));
        for (var i = 0; i < count; i++) {
            stars.push({
                x: rand(0, width),
                y: rand(0, height),
                phase: rand(0, Math.PI * 2),
                speed: rand(0.4, 1.2),
                length: rand(1.2, 3.2),
                gold: Math.random() < 0.12
            });
        }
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
        if (!ctx) {
            return;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        layout();
    }

    function paintBackground() {
        if (!ctx) {
            return;
        }

        var light = ctx.createRadialGradient(width * 0.5, height * 0.34, 0, width * 0.5, height * 0.34, width * 0.82);
        light.addColorStop(0, '#0b1d28');
        light.addColorStop(0.45, '#06121b');
        light.addColorStop(1, '#03070d');
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, width, height);

        var pool = ctx.createRadialGradient(width * 0.5, height * 0.52, 0, width * 0.5, height * 0.52, width * 0.4);
        pool.addColorStop(0, 'rgba(122, 162, 247, 0.06)');
        pool.addColorStop(0.55, 'rgba(122, 162, 247, 0.025)');
        pool.addColorStop(1, 'rgba(122, 162, 247, 0)');
        ctx.fillStyle = pool;
        ctx.fillRect(0, 0, width, height);

        ctx.save();
        ctx.strokeStyle = 'rgba(122, 162, 247, 0.05)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(width * 0.52, height * 0.5, width * 0.62, height * 0.3, -0.18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.ellipse(width * 0.52, height * 0.5, width * 0.78, height * 0.4, -0.18, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.ellipse(width * 0.5, height * 0.52, width * 0.3, height * 0.12, -0.05, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.ellipse(width * 0.5, height * 0.52, width * 0.42, height * 0.17, -0.05, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    function paintStars(time) {
        for (var i = 0; i < stars.length; i++) {
            var star = stars[i];
            var twinkle = 0.5 + 0.5 * Math.sin(star.phase + time * 0.0008 * star.speed);
            ctx.globalAlpha = 0.08 + twinkle * 0.22;
            ctx.fillStyle = star.gold ? '#f2d08a' : '#cfe0ff';
            ctx.fillRect(star.x, star.y, 0.9, star.length + twinkle * 1.6);
        }
        ctx.globalAlpha = 1;
    }

    function paintRipples(dt) {
        for (var i = ripples.length - 1; i >= 0; i--) {
            var ripple = ripples[i];
            ripple.r += ripple.speed * dt;
            ripple.alpha -= dt * 0.28;
            if (ripple.alpha <= 0) {
                ripples.splice(i, 1);
                continue;
            }

            ctx.globalAlpha = ripple.alpha;
            ctx.strokeStyle = 'rgba(190, 214, 255, 0.8)';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.ellipse(ripple.x, ripple.y, ripple.r, ripple.r * 0.42, 0, 0, Math.PI * 2);
            ctx.stroke();

            ctx.globalAlpha = ripple.alpha * 0.45;
            ctx.beginPath();
            ctx.ellipse(ripple.x, ripple.y, ripple.r * 1.7, ripple.r * 0.7, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    }

    function spawnRipple(x, y, alpha) {
        if (ripples.length > 26) {
            return;
        }
        ripples.push({
            x: x,
            y: y,
            r: 5,
            speed: rand(16, 26),
            alpha: alpha || 0.22
        });
    }

    function indexAt(stroke, progress) {
        var distanceAlong = stroke.total * clamp(progress, 0, 1);
        var lengths = stroke.lengths;
        var low = 0;
        var high = lengths.length - 1;

        while (low < high - 1) {
            var mid = (low + high) >> 1;
            if (lengths[mid] <= distanceAlong) {
                low = mid;
            } else {
                high = mid;
            }
        }

        return { low: low, high: high, distance: distanceAlong };
    }

    function pointAt(stroke, progress) {
        var info = indexAt(stroke, progress);
        var lengths = stroke.lengths;
        var span = lengths[info.high] - lengths[info.low] || 1;
        var p = clamp((info.distance - lengths[info.low]) / span, 0, 1);
        var a = stroke.screen[info.low];
        var b = stroke.screen[info.high];

        return {
            x: a.x + (b.x - a.x) * p,
            y: a.y + (b.y - a.y) * p,
            angle: Math.atan2(b.y - a.y, b.x - a.x)
        };
    }

    function paintStroke(stroke, progress) {
        var points = stroke.screen;
        if (points.length < 2 || progress <= 0) {
            return;
        }

        var visible;
        if (progress >= 1) {
            visible = points;
        } else {
            var info = indexAt(stroke, progress);
            visible = points.slice(0, info.low + 1);
            visible.push(pointAt(stroke, progress));
        }

        var chunk = 10;
        for (var i = 0; i < visible.length - 1; i += chunk) {
            var j = Math.min(visible.length - 1, i + chunk);
            var alpha = Math.min(1, (0.26 + 0.68 * (i / Math.max(1, visible.length - 1))) * wakeBoost);

            ctx.beginPath();
            ctx.moveTo(visible[i].x, visible[i].y);
            for (var k = i + 1; k <= j; k++) {
                ctx.lineTo(visible[k].x, visible[k].y);
            }

            ctx.strokeStyle = '#7aa2f7';
            ctx.lineWidth = 6;
            ctx.globalAlpha = alpha * 0.16;
            ctx.stroke();

            ctx.strokeStyle = '#dbe7ff';
            ctx.lineWidth = 1.35;
            ctx.globalAlpha = alpha;
            ctx.stroke();
        }

        ctx.globalAlpha = 1;
    }

    function getBoatPaths() {
        if (!boatPaths && typeof Path2D === 'function') {
            boatPaths = BOAT.map(function (d) {
                return new Path2D(d);
            });
        }
        return boatPaths;
    }

    function paintBoat(x, y, angle, alpha, time) {
        if (alpha <= 0 || !ctx) {
            return;
        }

        var scale = clamp(width / 1600, 0.45, 0.95);
        var paths = getBoatPaths();
        var bob = Math.sin(time * 0.0025) * 1.2;

        ctx.save();
        ctx.globalAlpha = alpha * 0.12;
        ctx.fillStyle = '#7aa2f7';
        ctx.beginPath();
        ctx.ellipse(x, y + 6, 34 * scale, 9 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        var reflection = ctx.createLinearGradient(x, y + 4, x, y + 92);
        reflection.addColorStop(0, 'rgba(242, 208, 138, ' + (alpha * 0.2).toFixed(3) + ')');
        reflection.addColorStop(1, 'rgba(242, 208, 138, 0)');
        ctx.save();
        ctx.fillStyle = reflection;
        ctx.beginPath();
        ctx.ellipse(x, y + 44, 4.5, 40, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y + bob);
        ctx.rotate(angle + Math.sin(time * 0.0018) * 0.02);
        ctx.scale(scale, scale);
        ctx.strokeStyle = 'rgba(214, 232, 255, 0.78)';
        ctx.lineWidth = 1.15 / scale;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (paths) {
            for (var i = 0; i < paths.length; i++) {
                ctx.stroke(paths[i]);
            }
        }
        ctx.restore();

        var glow = ctx.createRadialGradient(x, y - 36 * scale, 0, x, y - 36 * scale, 24 * scale);
        glow.addColorStop(0, 'rgba(242, 208, 138, 0.4)');
        glow.addColorStop(1, 'rgba(242, 208, 138, 0)');
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y - 36 * scale + bob, 24 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2d08a';
        ctx.beginPath();
        ctx.arc(x, y - 36 * scale + bob, 1.6 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function paintTip(stroke, progress) {
        if (progress <= 0) {
            return;
        }

        var point = pointAt(stroke, progress);
        var glow = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, 18);
        glow.addColorStop(0, 'rgba(219, 231, 255, 0.45)');
        glow.addColorStop(1, 'rgba(219, 231, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 18, 0, Math.PI * 2);
        ctx.fill();
    }

    function activeBoat(elapsed) {
        for (var i = 0; i < strokes.length; i++) {
            var stroke = strokes[i];
            var timing = TIMING[i];
            var end = timing.start + timing.draw;

            if (elapsed < timing.start) {
                continue;
            }

            if (elapsed <= end) {
                var progress = clamp((elapsed - timing.start) / timing.draw, 0, 1);
                var alpha = smooth(timing.start, timing.start + 220, elapsed);
                if (i < strokes.length - 1) {
                    alpha *= 1 - smooth(end - 170, end, elapsed);
                }
                var point = pointAt(stroke, progress);
                return { point: point, alpha: alpha, progress: progress, stroke: stroke, index: i };
            }

            if (i === strokes.length - 1) {
                var finalPoint = pointAt(stroke, 1);
                var holdEnd = END + HOLD;
                var fade = 1 - smooth(holdEnd, duration, elapsed);
                return { point: finalPoint, alpha: fade, progress: 1, stroke: stroke, index: i };
            }
        }

        return null;
    }

    function draw(elapsed, time, dt) {
        if (!ctx) {
            return;
        }

        paintBackground();
        paintStars(time);
        paintRipples(dt);

        wakeBoost = 1;
        if (elapsed >= END) {
            wakeBoost = 1 + 0.18 * (1 - smooth(END, END + 700, elapsed));
        }

        for (var i = 0; i < strokes.length; i++) {
            var timing = TIMING[i];
            if (elapsed < timing.start) {
                continue;
            }
            var progress = clamp((elapsed - timing.start) / timing.draw, 0, 1);
            paintStroke(strokes[i], progress);
        }

        var boat = activeBoat(elapsed);
        if (boat && boat.progress > 0) {
            paintTip(boat.stroke, boat.progress);
        }

        if (boat && boat.alpha > 0.01) {
            paintBoat(boat.point.x, boat.point.y, boat.point.angle, boat.alpha * 0.95, time);

            if (elapsed - lastRipple > 320) {
                lastRipple = elapsed;
                spawnRipple(boat.point.x, boat.point.y + 5, 0.18);
            }
        }

        for (var j = 0; j < strokes.length; j++) {
            var from = TIMING[j].start;
            var to = from + TIMING[j].draw;
            if (!strokes[j].rippled && elapsed >= from) {
                strokes[j].rippled = true;
                var begin = pointAt(strokes[j], 0);
                spawnRipple(begin.x, begin.y, 0.24);
            }
            if (j < strokes.length - 1 && !strokes[j].ended && elapsed >= to) {
                strokes[j].ended = true;
                var tail = pointAt(strokes[j], 1);
                spawnRipple(tail.x, tail.y, 0.2);
            }
        }

        if (!completionRipple && elapsed >= END) {
            completionRipple = true;
            var final = pointAt(strokes[strokes.length - 1], 1);
            spawnRipple(final.x, final.y, 0.34);
        }

        if (!reduceMotion && elapsed >= END + HOLD) {
            finish(true);
        }
    }

    function drawAll(stroke, progress, staticFrame) {
        if (!ctx) {
            return;
        }

        paintBackground();
        paintStars(1);
        for (var i = 0; i < strokes.length; i++) {
            paintStroke(strokes[i], 1);
        }

        var end = pointAt(stroke, progress);
        paintTip(stroke, progress);
        paintBoat(end.x, end.y, end.angle, 0.95, staticFrame ? 0 : 1);
    }

    function frame(time) {
        if (finished || !ctx) {
            return;
        }

        if (!startedAt) {
            startedAt = time;
            lastFrame = time;
        }

        markSeenOnce();

        var elapsed = time - startedAt;
        var dt = Math.min(50, time - lastFrame) / 1000;
        lastFrame = time;

        draw(elapsed, time, dt);
        if (finished) {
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

        if (reduceMotion) {
            markSeenOnce();
            window.setTimeout(function () {
                finish(true);
            }, 3600);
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

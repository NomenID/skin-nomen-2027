/*
 * Copyright (c) 2025-2026 Yunyun (Wang Yaoze)
 * Licensed under the GNU General Public License, version 3 only.
 * Attribution requests are in the NOTICE file.
 * Source: https://github.com/NomenID/Nomen
 * Project: https://nomenid.org/
 */

// Nomen 2027 皮肤自己的交互：外观菜单、星空开关、顶栏标题。2026 不加载这个文件。
(function () {
    function preference() {
        var saved = localStorage.getItem('theme');
        return saved === 'light' || saved === 'dark' ? saved : 'system';
    }

    function effective(pref) {
        if (pref === 'system') {
            return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        return pref;
    }

    function applySkyDefault(theme) {
        var sky = localStorage.getItem('sky');
        if (sky !== 'on' && sky !== 'off') {
            document.documentElement.setAttribute('data-sky', theme === 'dark' ? 'on' : 'off');
        }
    }

    function skyOff() {
        var root = document.documentElement;
        var sky = root.getAttribute('data-sky');
        return sky === 'off' || (!sky && root.getAttribute('data-theme') === 'light');
    }

    function sync() {
        var pref = preference();
        document.querySelectorAll('[data-theme-value]').forEach(function (btn) {
            var on = btn.getAttribute('data-theme-value') === pref;
            btn.classList.toggle('active', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        document.querySelectorAll('[data-sky-toggle]').forEach(function (input) {
            input.checked = !skyOff();
        });
    }

    function setTheme(value) {
        if (value === 'system') {
            localStorage.removeItem('theme');
        } else if (value === 'light' || value === 'dark') {
            localStorage.setItem('theme', value);
        } else {
            return;
        }
        var theme = effective(preference());
        document.documentElement.setAttribute('data-theme', theme);
        applySkyDefault(theme);
        sync();
    }

    function setSky(on) {
        localStorage.setItem('sky', on ? 'on' : 'off');
        document.documentElement.setAttribute('data-sky', on ? 'on' : 'off');
        sync();
    }

    var scheme = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    if (scheme) {
        var onSchemeChange = function () {
            if (preference() !== 'system') return;
            var theme = effective('system');
            document.documentElement.setAttribute('data-theme', theme);
            applySkyDefault(theme);
            sync();
        };
        if (scheme.addEventListener) scheme.addEventListener('change', onSchemeChange);
        else if (scheme.addListener) scheme.addListener(onSchemeChange);
    }

    function ensureSystemThemeButton() {
        var opts = document.querySelector('.mobile-theme-options');
        if (!opts || opts.querySelector('[data-theme-value="system"]')) return;
        var label = window.t ? window.t('System') : 'System';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mobile-theme-btn';
        btn.setAttribute('data-theme-value', 'system');
        btn.title = label;
        btn.setAttribute('aria-label', label);
        btn.innerHTML = '<span class="icon icon-monitor"></span>';
        opts.insertBefore(btn, opts.firstChild);
    }

    function closeMenus() {
        document.querySelectorAll('details.n-menu[open]').forEach(function (menu) {
            menu.removeAttribute('open');
        });
    }

    function headerTitle() {
        var slot = document.querySelector('[data-header-title]');
        var heading = document.querySelector('main h1');
        if (!slot || !heading) return;
        slot.textContent = heading.textContent.trim();
        if (!window.IntersectionObserver) return;
        new IntersectionObserver(function (entries) {
            document.body.classList.toggle('is-header-stuck', !entries[0].isIntersecting);
        }, { rootMargin: '-64px 0px 0px 0px' }).observe(heading);
    }

    document.addEventListener('click', function (event) {
        var themeBtn = event.target.closest('[data-theme-value]');
        if (themeBtn) setTheme(themeBtn.getAttribute('data-theme-value'));
        if (!event.target.closest('details.n-menu')) closeMenus();
    });

    document.addEventListener('change', function (event) {
        if (event.target.matches('[data-sky-toggle]')) setSky(event.target.checked);
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeMenus();
    });

    document.addEventListener('DOMContentLoaded', function () {
        ensureSystemThemeButton();
        sync();
        headerTitle();
        window.addEventListener('nomen:app-ready', headerTitle, { once: true });
        setTimeout(headerTitle, 600);
    });
})();

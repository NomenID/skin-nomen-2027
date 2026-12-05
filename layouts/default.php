<?php /*
 * Copyright (c) 2025-2026 Yunyun (Wang Yaoze)
 * Licensed under the Apache License, Version 2.0.
 * See the LICENSE file in this repository for the full text.
 * Source: https://github.com/NomenID/skin-nomen-2026
 * Project: https://nomenid.org/
 */ ?>
<?php $brand = \Nomen\Src\Brand::all(); ?>
<?php $self = basename(dirname(__DIR__)); ?>
<!DOCTYPE html>
<html lang="<?= htmlspecialchars(\Nomen\Src\I18n::code()) ?>" dir="<?= \Nomen\Src\I18n::dir() ?>">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="canonical" href="<?= htmlspecialchars($brand['base_url']) ?><?= rtrim(strtolower(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)), '/') ?: '/' ?>">
    <title><?php $t = $title ?? $brand['name']; echo htmlspecialchars($t === $brand['name'] ? $t : "$t - " . $brand['name']); ?></title>
    <?= \Nomen\Src\Loading::styleTag('/css/style.css?v=83122aef') ?>
    <?= \Nomen\Src\Loading::styleTag('/css/ui.css?v=856e92e6') ?>
    <?= \Nomen\Src\Loading::styleTag(\Nomen\Src\Skins::assetUrl($self, 'ui-2027.css')) ?>
    <?php if (\Nomen\Src\I18n::isRtl()): ?>
        <?= \Nomen\Src\Loading::styleTag('/css/rtl.css?v=95eebc68') ?>
    <?php endif; ?>
    <?php foreach ((array)($extraCss ?? []) as $extraCssItem): ?>
        <?php if ((string)$extraCssItem !== ''): ?>
            <?= \Nomen\Src\Loading::styleTag((string)$extraCssItem) ?>
        <?php endif; ?>
    <?php endforeach; ?>
    <?php foreach (\Nomen\Src\Plugins::styles() as $href): ?>
        <?= \Nomen\Src\Loading::styleTag($href, false) ?>
    <?php endforeach; ?>
    <link rel="icon" href="<?= htmlspecialchars($brand['logo']) ?>">
    <meta name="csrf-token" content="<?= htmlspecialchars(\Nomen\Src\Csrf::getToken()) ?>">
    <script nonce="<?= \Nomen\Src\Csp::nonce() ?>">
        // 阻止主题切换闪烁：没有偏好时跟随系统；背景画面默认开启
        (function(){
            var root = document.documentElement;
            var saved = localStorage.getItem('theme');
            var theme = saved === 'light' || saved === 'dark'
                ? saved
                : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
            root.setAttribute('data-theme', theme);
            var sky = localStorage.getItem('sky');
            if (sky !== 'on' && sky !== 'off') sky = 'on';
            root.setAttribute('data-sky', sky);
        })();
    </script>
    <?= \Nomen\Src\Hooks::filter('layout.head', '', 'default') ?>
</head>
<body class="nomen-lazy-sky">
    <?= \Nomen\Src\Hooks::filter('layout.body.start', '', 'default') ?>
    <?php if (!\Nomen\Src\Loading::needed()): ?>
        <?php require \Nomen\Src\Skins::template('_site_sky'); ?>
    <?php endif; ?>
    <header class="header">
        <div class="header-inner">
            <a href="/" class="logo">
                <img src="<?= htmlspecialchars($brand['logo']) ?>" alt="<?= htmlspecialchars($brand['name']) ?>" class="logo-icon" width="32" height="32">
                <span class="logo-text"><?= htmlspecialchars($brand['name']) ?></span>
            </a>
            <button class="mobile-menu-btn" id="mobile-menu-btn" aria-label="<?= t('Menu') ?>" aria-expanded="false" aria-controls="mobile-menu-drawer">
                <span></span><span></span><span></span>
            </button>
            <span class="header-title" data-header-title></span>
            <?php
            $navUserId = \Nomen\Src\Session::get('user_id');
            $navUserId = $navUserId ? (int)$navUserId : null;
            $navItems = \Nomen\Src\Nav::items($navUserId);
            $navAvatar = $navUserId ? \Nomen\Controllers\DashboardController::avatarUrlForUser($navUserId) : null;
            $navName = $navUserId ? (string)\Nomen\Src\Session::get('username', '') : '';
            $navInitial = $navName !== '' ? mb_strtoupper(mb_substr($navName, 0, 1)) : '?';
            $notifUnread = $navUserId ? \Nomen\Src\NotificationHelper::unreadCount($navUserId) : 0;
            $notifLatest = $notifUnread > 0 ? \Nomen\Src\NotificationHelper::latestUnread($navUserId) : null;
            $mainItems = [];
            $userItems = [];
            $notifItem = null;
            foreach ($navItems as $item) {
                if ($item['key'] === 'notifications') {
                    $notifItem = $item;
                } elseif (($item['group'] ?? 'main') === 'user') {
                    $userItems[] = $item;
                } else {
                    $mainItems[] = $item;
                }
            }
            ?>
            <nav class="nav nav--main" id="mainNav" aria-label="<?= t('Menu') ?>">
                <?php foreach ($mainItems as $item): ?>
                    <a href="<?= htmlspecialchars($item['href']) ?>" class="nav-link"><?= htmlspecialchars($item['label']) ?></a>
                <?php endforeach; ?>
            </nav>
            <div class="header-tools">
                <?php if ($navUserId): ?>
                    <?php if ($notifItem): ?>
                    <a href="<?= htmlspecialchars($notifItem['href']) ?>" class="icon-btn nav-notif" title="<?= htmlspecialchars($notifItem['label']) ?>" aria-label="<?= htmlspecialchars($notifItem['label']) ?>" data-notif-unread="<?= $notifUnread ?>"
                       <?php if ($notifLatest): ?>
                       data-notif-latest-id="<?= (int)$notifLatest['id'] ?>"
                       data-notif-latest-title="<?= htmlspecialchars($notifLatest['title']) ?>"
                       data-notif-latest-link="<?= htmlspecialchars($notifLatest['link'] ?: ('/notifications/' . (int)$notifLatest['id'])) ?>"
                       <?php endif; ?>><span class="icon icon-bell"></span><?php if ($notifUnread > 0): ?><span class="nav-notif__count"><?= $notifUnread > 99 ? '99+' : $notifUnread ?></span><?php endif; ?></a>
                    <?php endif; ?>
                    <details class="n-menu">
                        <summary class="n-menu__trigger--user">
                            <?php if ($navAvatar): ?><img src="<?= htmlspecialchars($navAvatar) ?>" alt="" class="nav-avatar"><?php else: ?><span class="nav-avatar nav-avatar--initial" aria-hidden="true"><?= htmlspecialchars($navInitial) ?></span><?php endif; ?>
                            <span class="n-menu__name"><?= htmlspecialchars($navName) ?></span>
                            <svg class="lang-chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
                        </summary>
                        <div class="n-menu__panel">
                            <?php foreach ($userItems as $item): ?>
                            <a href="<?= htmlspecialchars($item['href']) ?>" class="n-menu__item"><?php if ($item['icon'] !== ''): ?><span class="icon icon-<?= htmlspecialchars($item['icon']) ?>" aria-hidden="true"></span><?php endif; ?><span><?= htmlspecialchars($item['label']) ?></span></a>
                            <?php endforeach; ?>
                            <?php if ($userItems): ?><hr class="n-menu__divider"><?php endif; ?>
                            <button type="button" class="n-menu__item n-menu__item--danger" data-action="logout"><span class="icon icon-logout" aria-hidden="true"></span><span><?= t('Sign out') ?></span></button>
                        </div>
                    </details>
                <?php else: ?>
                    <a href="/login" class="nav-link"><?= t('Sign in') ?></a>
                    <a href="/register" class="btn btn-primary btn-sm"><?= t('Sign up') ?></a>
                <?php endif; ?>
                <?php if (\Nomen\Src\I18n::switchingAllowed()): require \Nomen\Src\Skins::template('_lang_picker'); endif; ?>
                <details class="n-menu n-menu--theme">
                    <summary class="theme-toggle" title="<?= t('Appearance') ?>" aria-label="<?= t('Toggle light / dark theme') ?>">
                        <span class="icon icon-sun"></span>
                        <span class="icon icon-moon"></span>
                    </summary>
                    <div class="n-menu__panel">
                        <p class="n-menu__label"><?= t('Theme') ?></p>
                        <div class="n-segmented" role="group" aria-label="<?= t('Theme') ?>">
                            <button type="button" class="n-segmented__btn" data-theme-value="system"><span class="icon icon-monitor" aria-hidden="true"></span><?= t('System') ?></button>
                            <button type="button" class="n-segmented__btn" data-theme-value="light"><span class="icon icon-sun" aria-hidden="true"></span><?= t('Light') ?></button>
                            <button type="button" class="n-segmented__btn" data-theme-value="dark"><span class="icon icon-moon" aria-hidden="true"></span><?= t('Dark') ?></button>
                        </div>
                        <label class="n-switch-row">
                            <span><?= t('Starfield background') ?></span>
                            <input type="checkbox" class="n-switch" data-sky-toggle>
                        </label>
                    </div>
                </details>
            </div>
        </div>
    </header>

    <main class="main main--landing">
        <?= $content ?>
    </main>

    <?php \Nomen\Src\Footer::render('default'); ?>

    <?php
    $drawerLinks = [];
    if ($navUserId) {
        foreach ($navItems as $item) {
            $drawerLinks[] = [
                'href'  => $item['href'],
                'label' => $item['label'],
                'icon'  => $item['icon'] !== '' ? $item['icon'] : 'file',
                'badge' => $item['key'] === 'notifications' ? ($notifUnread ?? 0) : null,
            ];
        }
        $drawerLinks[] = ['type' => 'divider'];
        $drawerLinks[] = ['label' => t('Sign out'), 'icon' => 'logout', 'danger' => true, 'action' => 'logout'];
    }
    echo \Nomen\Src\Response::viewPartial('_mobile_menu', [
        'menuLinks' => $drawerLinks,
        'menuUser' => $navUserId ? ['name' => (string)\Nomen\Src\Session::get('username', ''), 'avatar' => $navAvatar] : null,
    ]);
    ?>

    <script src="<?= \Nomen\Src\I18n::catalogUrl() ?>"></script>
    <script src="/js/app.js?v=a626a655"></script>
    <script src="<?= htmlspecialchars(\Nomen\Src\Skins::assetUrl($self, 'ui-2027.js')) ?>"></script>
    <?php foreach (\Nomen\Src\Plugins::scripts() as $src): ?>
        <script src="<?= htmlspecialchars($src) ?>"></script>
    <?php endforeach; ?>
    <?php if (!empty($extraJs)): ?>
        <script src="<?= htmlspecialchars($extraJs) ?>"></script>
    <?php endif; ?>
    <?= \Nomen\Src\Hooks::filter('layout.body.end', '', 'default') ?>
    <?php require __DIR__ . '/../partials/newyear.php'; ?>
    <?= \Nomen\Src\Csrf::field() ?>
</body>
</html>

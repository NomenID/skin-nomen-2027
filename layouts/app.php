<?php
/*
 * Copyright (c) 2025-2026 Yunyun (Wang Yaoze)
 * Licensed under the Apache License, Version 2.0.
 * See the LICENSE file in this repository for the full text.
 * Source: https://github.com/NomenID/skin-nomen-2026
 * Project: https://nomenid.org/
 */

/**
 * 应用区（真 SPA）布局。区别于 default.php：没有 PHP 头部/页脚/抽屉，
 * 只输出星野背景 + SPA 挂载点，界面外壳由前端 AppLayout 组件渲染。
 *
 * @var string $content  app-shell 渲染出的挂载点
 */
$brand = \Nomen\Src\Brand::all();
$self = basename(dirname(__DIR__));
?><!DOCTYPE html>
<html lang="<?= htmlspecialchars(\Nomen\Src\I18n::code()) ?>" dir="<?= \Nomen\Src\I18n::dir() ?>">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex">
    <title><?php $t = $title ?? $brand['name']; echo htmlspecialchars($t === $brand['name'] ? $t : "$t - " . $brand['name']); ?></title>
    <?= \Nomen\Src\Loading::styleTag('/css/style.css?v=83122aef') ?>
    <?= \Nomen\Src\Loading::styleTag('/css/ui.css?v=856e92e6') ?>
    <?= \Nomen\Src\Loading::styleTag(\Nomen\Src\Skins::assetUrl($self, 'ui-2027.css')) ?>
    <?php if (\Nomen\Src\I18n::isRtl()): ?>
        <?= \Nomen\Src\Loading::styleTag('/css/rtl.css?v=95eebc68') ?>
    <?php endif; ?>
    <?php foreach (\Nomen\Src\Plugins::styles() as $href): ?>
        <?= \Nomen\Src\Loading::styleTag($href, false) ?>
    <?php endforeach; ?>
    <link rel="icon" href="<?= htmlspecialchars($brand['logo']) ?>">
    <script nonce="<?= \Nomen\Src\Csp::nonce() ?>">
        // 没有偏好时跟随系统；背景画面默认开启
        (function(){
            var root = document.documentElement;
            var saved = localStorage.getItem('theme');
            var theme = saved === 'light' || saved === 'dark'
                ? saved
                : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
            root.setAttribute('data-theme', theme);
            var sky = localStorage.getItem('sky');
            if (sky !== 'on' && sky !== 'off') {
                sky = 'on';
                try { localStorage.setItem('sky', 'on'); } catch (e) {}
            }
            root.setAttribute('data-sky', sky);
        })();
    </script>
    <?= \Nomen\Src\Hooks::filter('layout.head', '', 'app') ?>
</head>
<body class="nomen-lazy-sky">
    <?= \Nomen\Src\Hooks::filter('layout.body.start', '', 'app') ?>
    <?php // 天空背景不在首屏解析：加载层退场后按需注入 ?>
    <?= $content ?>
    <script src="<?= \Nomen\Src\I18n::catalogUrl() ?>"></script>
    <?= \Nomen\Src\ViteAssets::entry('src/entries/app.js') ?>
    <?php foreach (\Nomen\Src\Plugins::scripts() as $src): ?>
        <script src="<?= htmlspecialchars($src) ?>"></script>
    <?php endforeach; ?>
    <?= \Nomen\Src\Hooks::filter('layout.body.end', '', 'app') ?>
    <?php require __DIR__ . '/../partials/newyear.php'; ?>
</body>
</html>

<?php
/*
 * Copyright (c) 2025-2026 Yunyun (Wang Yaoze)
 * Licensed under the Apache License, Version 2.0.
 * See the LICENSE file in this repository for the full text.
 * Source: https://github.com/NomenID/skin-nomen-2026
 * Project: https://nomenid.org/
 */

/**
 * 管理后台 SPA 布局：侧栏 / 顶栏 / 页面内容都由 Vue 渲染，
 * 这里只负责文档骨架、主题初始化和资源加载。
 *
 * @var string $content admin-shell 渲染出的挂载点
 */
$brand = \Nomen\Src\Brand::all();
$self = basename(dirname(__DIR__));
?><!DOCTYPE html>
<html lang="<?= htmlspecialchars(\Nomen\Src\I18n::code()) ?>" dir="<?= \Nomen\Src\I18n::dir() ?>">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">
    <title><?= htmlspecialchars($brand['name']) ?> <?= htmlspecialchars(\Nomen\Src\I18n::t('Admin')) ?></title>
    <?= \Nomen\Src\Loading::styleTag('/css/style.css?v=83122aef') ?>
    <?= \Nomen\Src\Loading::styleTag('/css/ui.css?v=856e92e6') ?>
    <?= \Nomen\Src\Loading::styleTag(\Nomen\Src\Skins::assetUrl($self, 'ui-2027.css')) ?>
    <?= \Nomen\Src\Loading::styleTag('/css/admin.css?v=5a0e418c') ?>
    <?php if (\Nomen\Src\I18n::isRtl()): ?>
        <?= \Nomen\Src\Loading::styleTag('/css/rtl.css?v=95eebc68') ?>
    <?php endif; ?>
    <?php foreach (\Nomen\Src\Plugins::styles() as $href): ?>
        <?= \Nomen\Src\Loading::styleTag($href, false) ?>
    <?php endforeach; ?>
    <link rel="icon" href="<?= htmlspecialchars($brand['logo']) ?>">
    <script nonce="<?= \Nomen\Src\Csp::nonce() ?>">
        (function(){
            var saved = localStorage.getItem('theme');
            var theme = saved === 'light' || saved === 'dark'
                ? saved
                : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
            document.documentElement.setAttribute('data-theme', theme);
        })();
    </script>
    <script src="<?= \Nomen\Src\I18n::catalogUrl() ?>"></script>
    <?= \Nomen\Src\Hooks::filter('layout.head', '', 'admin') ?>
</head>
<body class="admin-body">
    <?= \Nomen\Src\Hooks::filter('layout.body.start', '', 'admin') ?>
    <?= $content ?>
    <?= \Nomen\Src\ViteAssets::entry('src/entries/admin.js') ?>
    <?php foreach (\Nomen\Src\Plugins::scripts() as $src): ?>
        <script src="<?= htmlspecialchars($src) ?>"></script>
    <?php endforeach; ?>
    <?= \Nomen\Src\Hooks::filter('layout.body.end', '', 'admin') ?>
</body>
</html>

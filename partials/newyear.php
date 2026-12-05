<?php
/*
 * Copyright (c) 2025-2026 Yunyun (Wang Yaoze)
 * Licensed under the Apache License, Version 2.0.
 * See the LICENSE file in the repository root for the full text.
 * Source: https://github.com/NomenID/skin-nomen-2027
 * Project: https://nomenid.org/
 */

$now = time();
$utcYear = (int)gmdate('Y', $now);
$newYear = (int)gmdate('n', $now) === 12 ? $utcYear + 1 : $utcYear;
$start = (int)gmmktime(0, 0, 0, 12, 31, $newYear - 1);
$end = (int)gmmktime(0, 0, 0, 1, 4, $newYear);

$window = \Nomen\Src\Hooks::filter('newyear.window', ['start' => $start, 'end' => $end], $newYear);
$start = (int)($window['start'] ?? $start);
$end = (int)($window['end'] ?? $end);

$loggedIn = (bool)\Nomen\Src\Session::get('user_id');
$cookie = 'nomen_newyear';
$seen = (string)($_COOKIE[$cookie] ?? '');

// 动画看完后页面脚本带着这个头发一次同样的请求回来，日志只写一次
if ($loggedIn && $seen === (string)$newYear && (string)($_SERVER['HTTP_X_NOMEN_NEWYEAR'] ?? '') === '1') {
    $userId = (int)\Nomen\Src\Session::get('user_id');
    $key = 'newyear:seen:' . $userId . ':' . $newYear;
    if (\Nomen\Src\Cache::get($key) === null) {
        \Nomen\Src\Cache::put($key, 1, 30 * 86400);
        \Nomen\Src\ActivityLog::record([
            'action'      => 'newyear.seen',
            'category'    => \Nomen\Src\ActivityLog::CAT_SYSTEM,
            'target_type' => 'event',
            'target_id'   => (string)$newYear,
            'target_name' => 'New Year ' . $newYear,
            'summary'     => 'Saw the New Year animation',
        ]);
    }

    setcookie($cookie, '', [
        'expires'  => time() - 3600,
        'path'     => '/',
        'samesite' => 'Lax',
        'secure'   => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    ]);
}

if ($seen === (string)$newYear) {
    return;
}

$config = [
    'enabled'     => true,
    'guest'       => true,
    'loggedIn'    => $loggedIn,
    'report'      => $loggedIn,
    'year'        => $newYear,
    'label'       => t('Happy New Year'),
    'skipLabel'   => t('Close'),
    'storageKey'  => 'nomen.newyear.' . $newYear,
    'cookieName'  => $cookie,
    'duration'    => 9500,
    'windowStart' => $start,
    'windowEnd'   => $end,
];

$config = \Nomen\Src\Hooks::filter('newyear.config', $config, $newYear);

if (empty($config['enabled']) || $now < $start || $now >= $end) {
    return;
}
if (!$loggedIn && empty($config['guest'])) {
    return;
}

$config['windowStart'] = $start;
$config['windowEnd'] = $end;

$self = basename(dirname(__DIR__));
$json = (string)json_encode($config, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
?>
<link rel="stylesheet" href="<?= htmlspecialchars(\Nomen\Src\Skins::assetUrl($self, 'newyear.css')) ?>">
<script nonce="<?= \Nomen\Src\Csp::nonce() ?>">
    window.NomenNewYear = Object.assign({}, <?= $json ?>, window.NomenNewYear || {});
</script>
<script src="<?= htmlspecialchars(\Nomen\Src\Skins::assetUrl($self, 'newyear.js')) ?>" defer></script>

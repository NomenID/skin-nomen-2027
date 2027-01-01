# Nomen 2027

Nomen 的第二套官方皮肤。浅色优先、素面、粘性顶栏，默认带一层很淡的星野，可以在外观菜单里关掉。

项目页：<https://nomenid.org/w/skin-nomen-2027>

## Install

Download the zip from [Releases](https://github.com/NomenID/skin-nomen-2027/releases) and unzip it inside
your site's `skins/` directory. The result should look like this:

```
skins/nomen-2027/skin.json
skins/nomen-2027/layouts/
skins/nomen-2027/assets/
```

Then add `nomen-2027` to `enabled` in `config/skins.php`. To make it the site default for guests, set
`'default' => 'nomen-2027'` (or `DEFAULT_SKIN=nomen-2027`). Signed-in users can pick it under
Settings → Preferences → Appearance.

Requires Nomen 1.14.3 or newer. The skin is also bundled with the core package; installing the zip is for
sites that want to update the skin without replacing core.

## Version

Version numbers follow `year.number`, like `2027.0`.

- `2027.0-beta1` was the first preview, shipped with Nomen 1.14.2.
- `2027.0-beta2` gave the skin its own styles, followed the system theme and fixed the mobile layout.
- `2027.0-beta3` added the New Year easter egg, shipped with Nomen 1.15.0.
- `2027.1` is the first stable release: the New Year animation is redrawn and ships with Nomen 1.20.0.
- `2027.2` updates the core CSS cache versions and ships with Nomen 1.20.1.
- `2027.3` ships with the Nomen 1.21.0 QuickBuild; no functional skin changes.
- `2027.4` fixes the New Year animation stopping on its last frame, and only remembers it after the whole
  animation has played; its display window was 1 January 00:00 to 6 January 00:00 UTC.
- `2027.5` remembers the New Year animation on its first frame, so closing or refreshing early does not
  replay it; it narrows the display window to 1 January 00:00 to 2 January 00:00 UTC.
- There will be no long `2027.0.x` line; fixes accumulate into the next number or a beta suffix.

## 和 2026 的区别

- 没有主题偏好时跟随系统；也可以固定亮色或暗色。偏好只存在浏览器里，不写数据库。
- 默认开启星野；可以在外观菜单里关掉，开着也不抢内容。
- 顶栏、用户菜单、外观菜单是新结构。

2026 只做兼容性维护，不再加新东西。

## 许可

Apache-2.0，见 [LICENSE](LICENSE)。

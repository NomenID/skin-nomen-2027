# Nomen 2027

Nomen 的第二套官方皮肤。浅色优先、素面、粘性顶栏，默认不带背景画面；星野在深色下仍可在外观菜单里打开。

## 安装

clone 到站点的 `skins/nomen-2027/`：

```
git clone https://github.com/NomenID/skin-nomen-2027.git skins/nomen-2027
```

然后在 `config/skins.php` 的 `enabled` 列表里带上 `nomen-2027`。新装的站默认已带，
是否设为默认皮肤看 `config/skins.php` 的 `default`（或环境变量 `DEFAULT_SKIN`）。

## 版本

`2027.0.0-beta` 是开发版，随核心包分发、默认启用，但不是默认皮肤。
正式版直接发 `2027.1`，不按 2027.0.x 一路打补丁。

## 和 2026 的区别

- 没有主题偏好时默认浅色（2026 跟随系统）。
- 默认关掉背景画面；开着也不抢内容。
- 顶栏、用户菜单、外观菜单是新结构。

2026 停留在 1.x，只做兼容性维护，不再加新东西。

## 许可

Apache-2.0，见 [LICENSE](LICENSE)。

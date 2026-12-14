#!/usr/bin/env bash
# Generic WebDAV quick-setup for decky-webdav
# 适用于无法在 Big Picture 模式下输入时，在桌面模式终端中运行。
#
# 用法：
#   1. cd /home/deck/homebrew/plugins/decky-webdav
#   2. bash ./defaults/quickstart/webdav.sh "https://your-server.example.com/dav/"
#
# 也可不带参数运行，脚本会交互式询问地址。
# 账号密码交给 rclone 交互式询问，不写入脚本、不留历史记录。
#
# 常见端点参考：
#   坚果云     https://dav.jianguoyun.com/dav/
#   TeraCloud  https://webdav.teracloud.jp/dav/
#   InfiniCLOUD https://webdav.infini-cloud.net/dav/
#   ownCloud   https://example.com/remote.php/webdav/
#   Nextcloud  https://example.com/remote.php/dav/files/USERNAME/
#   群晖 NAS   https://example.com:5006/

set -e

URL="${1-}"
if [ -z "$URL" ]; then
  printf "WebDAV 地址（例：https://nas.example.com:5006/）："
  read -r URL
fi
if [ -z "$URL" ]; then
  echo "地址为空，已退出。"; exit 1
fi

LAUNCHER="$(dirname "$0")/../../bin/rcloneLauncher"
if [ ! -x "$LAUNCHER" ]; then
  echo "找不到 bin/rcloneLauncher，请在插件目录内运行本脚本。"; exit 1
fi

echo ""
echo "=== 配置自定义 WebDAV ==="
echo "端点：$URL"
echo "接下来按提示输入 用户名 与 密码（密码输入时不会回显）。"
echo ""

# 先删除已有 remote，避免 config create 报 already exists
"$LAUNCHER" config delete backend >/dev/null 2>&1 || true
exec "$LAUNCHER" config create backend webdav url="$URL" vendor=other

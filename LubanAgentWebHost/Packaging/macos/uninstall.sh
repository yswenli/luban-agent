#!/bin/bash
# 卸载 Luban Agent WebHost（macOS）。
# 只删程序与 LaunchAgent；~/.luban-agent 是 CLI / 桌面外壳共用的数据根，不删。
set -euo pipefail

PREFIX="${PREFIX:-/usr/local}"
APP="$PREFIX/lib/luban-agent"
BIN="$PREFIX/bin/luban-agent-webhost"
PLIST="$HOME/Library/LaunchAgents/com.yswenli.luban-agent.webhost.plist"

if [ -f "$PLIST" ]; then
    launchctl unload "$PLIST" 2>/dev/null || true
    rm -f "$PLIST"
    echo "已移除 LaunchAgent"
fi

[ -f "$BIN" ] && rm -f "$BIN" && echo "已删除 $BIN"
[ -d "$APP" ] && rm -rf "$APP" && echo "已删除 $APP"

echo "数据根 ~/.luban-agent 保留（与 CLI / 桌面外壳共用，需要时手工删除）"

#!/bin/bash
# Luban Agent WebHost —— macOS 安装脚本（Apple Silicon）
#
#   ./install.sh              装到 /usr/local（需要 sudo）
#   PREFIX=~/.local ./install.sh   装到用户目录，不需要 sudo
#   ./install.sh --agent      同时注册 LaunchAgent（登录后自动启动）
#
# 只拷程序，不动数据根：宿主按 LUBAN_AGENT_HOME 或默认 ~/.luban-agent 落盘
#（SQLite 库、证书、发现文件、插件），与 CLI / 桌面外壳共用同一份。
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
PREFIX="${PREFIX:-/usr/local}"
WITH_AGENT=0
[ "${1:-}" = "--agent" ] && WITH_AGENT=1

if [ "$(uname -s)" != "Darwin" ]; then
    echo "此安装脚本仅用于 macOS；Linux 请用 .deb，Windows 请用 .msi。" >&2
    exit 1
fi

if ! mkdir -p "$PREFIX/lib" 2>/dev/null || [ ! -w "$PREFIX/lib" ]; then
    echo "目录 $PREFIX/lib 不可写，请用 sudo 运行，或改用 PREFIX=~/.local ./install.sh" >&2
    exit 1
fi

# 数据根归「调用者」所有：sudo 建出来的目录归 root，之后普通用户启动就写不进去
#（表现为 SQLite unable to open database file、模型解压 Access denied）。
if [ "$(id -u)" = "0" ] && [ -n "${SUDO_USER:-}" ] && [ "$SUDO_USER" != "root" ]; then
    DATA_USER="$SUDO_USER"
    DATA_HOME="$(dscl . -read "/Users/$DATA_USER" NFSHomeDirectory 2>/dev/null | awk '{print $2}')"
    DATA_HOME="${DATA_HOME:-$HOME}"
else
    DATA_USER="$(id -un)"
    DATA_HOME="$HOME"
fi

DATA="${LUBAN_AGENT_HOME:-$DATA_HOME/.luban-agent}"
APP="$PREFIX/lib/luban-agent"
BIN="$PREFIX/bin/luban-agent-webhost"

echo "==> 安装程序到 $APP"
rm -rf "$APP"
mkdir -p "$APP"
cp -R "$HERE/app/." "$APP/"
chmod 755 "$APP/LubanAgentWebHost"
# 宿主启动时要在 wwwroot 下写 runtime-config.js、镜像插件页面，安装目录必须对运行者可写
if [ "$(id -u)" = "0" ] && [ "$DATA_USER" != "root" ]; then
    chown -R "$DATA_USER" "$APP"
fi
# 从网络下载的包带隔离属性，不清掉会被 Gatekeeper 直接拦
xattr -dr com.apple.quarantine "$APP" 2>/dev/null || true

echo "==> 数据根 $DATA"
mkdir -p "$DATA"
# 上一次用 sudo 跑过时，数据根与里面的库/模型都归 root：改成调用者，否则普通用户启动即失败
if [ "$(stat -f %Su "$DATA" 2>/dev/null)" != "$DATA_USER" ]; then
    echo "    修正数据根所有权 -> $DATA_USER"
    chown -R "$DATA_USER" "$DATA"
fi

echo "==> 生成启动器 $BIN"
mkdir -p "$PREFIX/bin"
cat > "$BIN" <<EOF
#!/bin/bash
# 工作目录放在数据根，相对路径的 logs 落在用户可写位置
mkdir -p "$DATA" && cd "$DATA" || exit 1
exec "$APP/LubanAgentWebHost" "\$@"
EOF
chmod 755 "$BIN"

if [ "$WITH_AGENT" = "1" ]; then
    PLIST="$HOME/Library/LaunchAgents/com.yswenli.luban-agent.webhost.plist"
    mkdir -p "$HOME/Library/LaunchAgents"
    sed -e "s|__BIN__|$BIN|g" -e "s|__DATA__|$DATA|g" \
        "$HERE/com.yswenli.luban-agent.webhost.plist" > "$PLIST"
    launchctl unload "$PLIST" 2>/dev/null || true
    launchctl load "$PLIST"
    echo "==> 已注册 LaunchAgent（登录后自动启动，端口 18080）"
fi

cat <<EOF

安装完成。启动：

  $BIN --http --port 18080

浏览器打开 http://127.0.0.1:18080 ，首次启动的终端里会打印内置管理员初始密码。

数据根：$DATA（与 CLI / 桌面外壳共用）
卸载：  sudo "$HERE/uninstall.sh"
EOF

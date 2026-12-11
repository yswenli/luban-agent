#!/usr/bin/env bash
# 在 Linux/macOS 侧构建可分发产物：
#   unix-build.sh <仓库根目录(WSL 路径)> <版本> [--deb-only|--mac-only]
#
# Windows 开发机经 WSL 调用，例如：
#   wsl -d Ubuntu-20.04 -- bash /mnt/d/.../LubanAgentWebHost/Packaging/unix-build.sh /mnt/d/... 3.26.12.103
set -euo pipefail

ROOT=${1:?仓库根目录}
VERSION=${2:?版本号}
ONLY=${3:-all}

PKG="$ROOT/LubanAgentWebHost/Packaging"
STAGE="$ROOT/artifacts/release/stage"
OUT="$ROOT/artifacts/release"
mkdir -p "$OUT"

# 统一换行，避免 CRLF 让 shebang 失效
find "$PKG" -type f \( -name "*.sh" -o -path "*/DEBIAN/*" \) -print0 | xargs -0 -r sed -i 's/\r$//'

if [ "$ONLY" != "--mac-only" ]; then
    echo "==> deb"
    bash "$PKG/linux/build-deb.sh" "$STAGE/linux-x64" "$VERSION" \
         "$OUT/luban-agent-webhost_${VERSION}_amd64.deb"
fi

if [ "$ONLY" != "--deb-only" ]; then
    echo "==> macOS tar.gz"
    NAME="LubanAgentWebHost-${VERSION}-osx-arm64"
    WORK=$(mktemp -d)
    trap 'rm -rf "$WORK"' EXIT
    PKGROOT="$WORK/$NAME"
    mkdir -p "$PKGROOT/app"
    cp -a "$STAGE/osx-arm64/." "$PKGROOT/app/"
    find "$PKGROOT/app" -type d -exec chmod 755 {} +
    find "$PKGROOT/app" -type f -exec chmod 644 {} +
    chmod 755 "$PKGROOT/app/LubanAgentWebHost"
    install -m 755 "$PKG/macos/install.sh"   "$PKGROOT/install.sh"
    install -m 755 "$PKG/macos/uninstall.sh" "$PKGROOT/uninstall.sh"
    install -m 644 "$PKG/macos/com.yswenli.luban-agent.webhost.plist" "$PKGROOT/"
    cat > "$PKGROOT/README.txt" <<'TXT'
Luban Agent WebHost —— macOS (Apple Silicon) 安装说明
====================================================

1. 安装（默认装到 /usr/local，需要管理员密码）：
       sudo ./install.sh
   装到用户目录、不要 sudo：
       PREFIX=~/.local ./install.sh
   顺便注册开机自启（LaunchAgent）：
       sudo ./install.sh --agent

2. 启动：
       /usr/local/bin/luban-agent-webhost --http --port 18080
   浏览器打开 http://127.0.0.1:18080 ，首次启动的终端会打印内置管理员初始密码。

3. 数据根：~/.luban-agent（SQLite 库、证书、发现文件、插件、日志）
   与 luban-agent-cli / 桌面外壳共用同一份，安装脚本不改动它。

4. 卸载：
       sudo ./uninstall.sh
   只删程序和 LaunchAgent，数据根保留。

注意事项
--------
* 包里是自包含 .NET 10 运行时，不需要另装 .NET。
* 二进制未做 Apple 公证（notarization），install.sh 会清掉 quarantine 属性；
  若手动拷贝 app 目录，执行：xattr -dr com.apple.quarantine <目录>
* 仅含 arm64（Apple Silicon）。Intel Mac 请用源码 dotnet publish -r osx-x64。
TXT
    tar -czf "$OUT/$NAME.tar.gz" -C "$WORK" "$NAME"
    echo "mac: $OUT/$NAME.tar.gz ($(du -h "$OUT/$NAME.tar.gz" | cut -f1))"
fi

echo "==> sha256"
cd "$OUT"
sha256sum ./*.msi ./*.deb ./*.tar.gz 2>/dev/null | sed 's|  \./|  |' > SHA256SUMS || true
cat SHA256SUMS

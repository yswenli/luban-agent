#!/usr/bin/env bash
# 构建 .deb（在 Linux 上运行；Windows 开发机通过 WSL 调用，见 ../pack.ps1）
# 用法：build-deb.sh <publish目录> <版本> <输出.deb>
set -euo pipefail

PAYLOAD=${1:?publish 目录}
VERSION=${2:?版本号}
OUTPUT=${3:?输出文件}
PKGDIR=$(cd "$(dirname "$0")" && pwd)

WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
ROOT="$WORK/root"

mkdir -p "$ROOT/opt/luban-agent" "$ROOT/usr/bin" "$ROOT/lib/systemd/system" \
         "$ROOT/etc/default" "$ROOT/usr/share/doc/luban-agent-webhost" "$ROOT/DEBIAN"

cp -a "$PAYLOAD/." "$ROOT/opt/luban-agent/"

# 从 Windows drvfs 拷过来的权限不可信，统一归一化
find "$ROOT/opt/luban-agent" -type d -exec chmod 755 {} +
find "$ROOT/opt/luban-agent" -type f -exec chmod 644 {} +
chmod 755 "$ROOT/opt/luban-agent/LubanAgentWebHost"

install -m 755 "$PKGDIR/luban-agent-webhost"         "$ROOT/usr/bin/luban-agent-webhost"
install -m 644 "$PKGDIR/luban-agent-webhost.service" "$ROOT/lib/systemd/system/luban-agent-webhost.service"
install -m 644 "$PKGDIR/luban-agent.default"         "$ROOT/etc/default/luban-agent"
install -m 644 "$PKGDIR/copyright"                   "$ROOT/usr/share/doc/luban-agent-webhost/copyright"
install -m 755 "$PKGDIR/DEBIAN/postinst"             "$ROOT/DEBIAN/postinst"
install -m 755 "$PKGDIR/DEBIAN/prerm"                "$ROOT/DEBIAN/prerm"
install -m 755 "$PKGDIR/DEBIAN/postrm"               "$ROOT/DEBIAN/postrm"

SIZE=$(du -sk "$ROOT/opt" | cut -f1)
sed -e "s/@VERSION@/$VERSION/" -e "s/@SIZE@/$SIZE/" "$PKGDIR/DEBIAN/control.in" > "$ROOT/DEBIAN/control"

mkdir -p "$(dirname "$OUTPUT")"
rm -f "$OUTPUT"
dpkg-deb --root-owner-group -Zxz --build "$ROOT" "$OUTPUT" >/dev/null
echo "deb: $OUTPUT ($(du -h "$OUTPUT" | cut -f1))"

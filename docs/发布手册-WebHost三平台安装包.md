# 发布手册 - WebHost 三平台安装包（Windows / Ubuntu / macOS）

> 记录 2026-12-09 实际发布 3.0.11.28 的全过程。下次发布照做即可；第 9 节是已知可优化项。
> 相关文件：`LubanAgentWebHost/Packaging/`（脚本与安装器定义）、`artifacts/release/`（产物）。

## 1. 产出一览

| 平台 | 文件名 | 大小（3.27.1.21 实测） | 安装形态 |
|---|---|---|---|
| Windows 10/11 x64 | `LubanAgentWebHost-<ver>-win-x64.msi` | 120.4 MB | perUser，装到 `%LOCALAPPDATA%\Programs\LubanAgent`，免 UAC |
| Ubuntu 22.04+/Debian 12+ x64 | `luban-agent-webhost_<ver>_amd64.deb` | 116.7 MB | `/opt/luban-agent` + systemd 服务 |
| macOS 12+ Apple Silicon | `LubanAgentWebHost-<ver>-osx-arm64.tar.gz` | 146.1 MB | 解包执行 `install.sh` |
| 校验 | `SHA256SUMS` | — | `sha256sum -c` |
| Release 正文 | `GitHub-Release-<ver>.md` | — | 直接粘贴到 Release 描述 |

命名规则：Windows/macOS 用 `LubanAgentWebHost-<ver>-<rid>.<ext>`，Linux 遵循 Debian 规范 `包名_版本_架构.deb`。
`<ver>` 是 csproj 的四段版本（当前 `3.27.1.21`）。

## 2. 下次发布：五步

```powershell
# 0. 前置（只需一次）
dotnet tool install --global wix --version 5.0.2   # 不要装 7.x，见 §8.1

# 1. 改版本：只改 LubanAgentWebHost.csproj 的 <Version>，全站（页面「关于」、401 页、包名）随之生效
# 2. 构建三平台包（自动读版本号）
pwsh -File LubanAgentWebHost/Packaging/pack.ps1

# 3. 抽查（§6 有完整清单，最少跑这三条）
Get-FileHash artifacts/release/*.msi
wsl -d Ubuntu-20.04 -- dpkg-deb -I /mnt/d/.../artifacts/release/luban-agent-webhost_<ver>_amd64.deb
wsl -d Ubuntu-20.04 -- tar -tzf /mnt/d/.../artifacts/release/LubanAgentWebHost-<ver>-osx-arm64.tar.gz | head

# 4. 上传 Release（§7）
# 5. 更新 GitHub-Release-<ver>.md 里的版本号、大小与说明
```

单平台调试：`-Rids win-x64` 只出 Windows，`-SkipUnix` 跳过 WSL，`-KeepStage` 保留中间发布目录排查问题。

## 3. 构建链路

```
dotnet publish（每 RID 一次，自包含）
        │  499 MB → 剔除 pdb / lib / 语言包 / Playwright 驱动
        ▼
artifacts/release/stage/<rid>            ≈ 273 MB（win-x64）
        ├─ WiX 5  ────────────────►  .msi（cabd，LZX）
        ├─ dpkg-deb（WSL）────────►  .deb（xz）
        └─ GNU tar（WSL）─────────►  .tar.gz（保留 0755 执行位）
                                     ▼
                               SHA256SUMS
```

发布参数统一（`Packaging/pack.ps1` 内固定，勿在别处另写一套）：

```powershell
dotnet publish LubanAgentWebHost/LubanAgentWebHost.csproj -c Release -r <rid> --self-contained true `
  -p:DebugType=None -p:DebugSymbols=false `
  -p:SatelliteResourceLanguages=none -p:PlaywrightPlatform=none `
  -p:PublishSingleFile=false `
  [-p:PlatformTarget=AnyCPU]      # 仅 osx-* / linux-arm* 需要
```

体积构成（3.27.1.21 实测）：剔除 pdb / 原生 `.lib` / 卫星语言包 / Playwright 驱动后的 stage 为
win-x64 256.5 MB、linux-x64 270.9 MB、osx-arm64 308.3 MB；压缩后 MSI 120.4 MB、deb 116.7 MB、tar.gz 146.1 MB。
剔除项的大头（3.0.11.28 时的构成）：SkiaSharp PDB 96 MB、Playwright 驱动 109 MB（含 node.exe 95 MB）、
onnxruntime `.lib` 21 MB；包内保留 52 MB 嵌入模型。**模型保留在包里**（离线可用检索），Docker 镜像仍按需下载。

## 4. 三平台安装包内部结构

**Windows（WiX 5，`windows/LubanAgentWebHost.wxs`）**

| 项 | 值 |
|---|---|
| Scope | `perUser`，无 UAC |
| 安装目录 | `%LOCALAPPDATA%\Programs\LubanAgent` |
| 快捷方式 | 开始菜单 `Luban Agent` → `Luban Agent WebHost.lnk`（`Directory="AppMenuFolder"` 必写） |
| ARP | 图标取自 `favicon.ico`，含 HelpLink，禁止修改/修复 |
| 升级 | `MajorUpgrade AllowSameVersionUpgrades="yes"`（三段版本号粒度粗） |
| 版本 | `ProductVersion` 只接受三段 → `3.0.11`；文件名与程序集仍 `3.0.11.28` |

**Ubuntu（`linux/build-deb.sh` + `DEBIAN/`）**

| 路径 | 说明 |
|---|---|
| `/opt/luban-agent/` | 程序（root:root 755/644，`LubanAgentWebHost` 0755） |
| `/usr/bin/luban-agent-webhost` | 包装脚本：`cd $LUBAN_AGENT_HOME` 后 exec |
| `/lib/systemd/system/luban-agent-webhost.service` | `User=luban-agent`，`ExecStart=... $LUBAN_WEBHOST_ARGS`，`Restart=on-failure` |
| `/etc/default/luban-agent` | conffile，默认 `--http --port 18080` |
| `/var/lib/luban-agent` | 数据根（库、工作区、证书、日志），postinst 建目录并 chown |
| 依赖 | `libc6, libssl3|libssl1.1, libicu74|…|libicu66, zlib1g, ca-certificates`；建议 `git, python3` |

生命周期：postinst 建系统用户 + `daemon-reload` + `enable` + `restart`；`apt remove` 停服但保留数据，`apt purge` 才删 `/var/lib/luban-agent` 与用户。

**macOS（`macos/`）**

```
LubanAgentWebHost-<ver>-osx-arm64/
├── app/                  # 自包含程序，LubanAgentWebHost 0755
├── install.sh            # 默认 /usr/local，PREFIX=~/.local 免 sudo，--agent 注册 LaunchAgent
├── uninstall.sh          # 只删程序与 LaunchAgent
├── com.yswenli.luban-agent.webhost.plist
└── README.txt
```

`install.sh` 会 `xattr -dr com.apple.quarantine`（未公证，不去隔离属性会被 Gatekeeper 拦）。

## 5. 设计决定（改之前先读）

1. **不覆盖 `LUBAN_AGENT_HOME`**。实测宿主把连接串里的相对 `DataSource` 重写到数据根，与 CWD 无关：
   建库落在 `~/.luban-agent`（Linux 服务为 `/var/lib/luban-agent`），所以安装器不设该变量，
   保证与 `luban-agent-cli`、桌面外壳共用同一份数据（证书、`webhost.json` 发现文件、插件）。
2. **Linux 用系统服务、Windows 用 perUser、macOS 用用户级脚本**。宿主是本地单用户服务，
   前两者都不需要提权即可写数据；Linux 走系统服务是为了开机自启与日志归集。
3. **Linux 默认 `--http`**，TLS 交给外层反代；容器外的自签 HTTPS 场景本包不支持（服务以普通用户跑，装不了受信任根）。
4. **Windows 不做服务注册**：目前只有 `--stop`/`--url`，没有 SCM 支持；要开机自启得等 `--install-service`。

## 6. 验证清单

发布前至少过一遍（3.27.1.21 全部通过）：

```powershell
# ① MSI 安装/卸载/快捷方式
msiexec /i artifacts\release\LubanAgentWebHost-3.27.1.21-win-x64.msi /qn /norestart
Test-Path "$env:LOCALAPPDATA\Programs\LubanAgent\LubanAgentWebHost.exe"
Get-ChildItem "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Luban Agent"
msiexec /x artifacts\release\LubanAgentWebHost-3.27.1.21-win-x64.msi /qn /norestart

# ② 打包产物能否真跑（用临时数据根，不污染 ~/.luban-agent）
# 先确认端口真的没人监听，否则健康检查会打到别的实例（见 §8-19）
Get-NetTCPConnection -LocalPort 18311 -State Listen -ErrorAction SilentlyContinue   # 必须为空
$env:LUBAN_AGENT_HOME="$env:TEMP\luban-smoke\home"
& "$env:LOCALAPPDATA\Programs\LubanAgent\LubanAgentWebHost.exe" --http --port 18311 --no-trust-cert
Invoke-WebRequest http://127.0.0.1:18311/system/health -UseBasicParsing   # 期望 200 且 version 匹配
& "$env:LOCALAPPDATA\Programs\LubanAgent\LubanAgentWebHost.exe" --status
& "$env:LOCALAPPDATA\Programs\LubanAgent\LubanAgentWebHost.exe" --stop

# ③ deb 结构与脚本
wsl -d Ubuntu-20.04 -- dpkg-deb -I /mnt/d/.../luban-agent-webhost_<ver>_amd64.deb
wsl -d Ubuntu-20.04 -- dpkg-deb -x /mnt/d/.../luban-agent-webhost_<ver>_amd64.deb /tmp/debx
wsl -d Ubuntu-20.04 -- bash -n /mnt/d/.../LubanAgentWebHost/Packaging/linux/build-deb.sh

# ④ macOS 包权限
wsl -d Ubuntu-20.04 -- tar -tvzf /mnt/d/.../LubanAgentWebHost-<ver>-osx-arm64.tar.gz | grep -E "install.sh|app/LubanAgentWebHost$"
```

macOS 安装脚本目前只能在真机验证（无 mac 构建机），至少保证 `bash -n` 通过、执行位 0755。

## 7. 发到 GitHub Release

仓库：`https://github.com/yswenli/luban-agent`（本机到 github.com 常被重置，需要换网络）。

```bash
VER=$(grep -oP '(?<=<Version>)[^<]+' LubanAgentWebHost/LubanAgentWebHost.csproj | head -1)
git tag -a "v$VER" -m "Luban Agent WebHost $VER" && git push origin "v$VER"

gh release create "v$VER" \
  "artifacts/release/LubanAgentWebHost-$VER-win-x64.msi" \
  "artifacts/release/luban-agent-webhost_${VER}_amd64.deb" \
  "artifacts/release/LubanAgentWebHost-$VER-osx-arm64.tar.gz" \
  artifacts/release/SHA256SUMS \
  --title "Luban Agent WebHost $VER" \
  --notes-file "artifacts/release/GitHub-Release-$VER.md"
```

手动替代：网页端新建 tag → 拖入四个文件 → 正文粘贴 `GitHub-Release-<ver>.md`。
注意 GitHub 单文件上限 2 GB，当前三包都在 150 MB 以内。

## 8. 踩过的坑（按出现频率排）

1. **WiX 7 需要 OSMF 订阅**：`wix build` 直接报 `WIX7015` 要求接受 EULA。已钉 `dotnet tool install --global wix --version 5.0.2`
   （5.x 免订阅）；升级前先确认许可证，不要随手 `dotnet tool update wix`。
2. **MSI ProductVersion 只吃三段**：四段会报错。当前策略是截三段 + `AllowSameVersionUpgrades`，ARP 里看不到小版本号。
3. **`PlatformTarget=x64` 挡住跨平台发布**：csproj 钉了 x64，`-r osx-arm64` 报 `NETSDK1032`。命令行加 `-p:PlatformTarget=AnyCPU` 即可。
4. **PDB 与 `.lib` 藏在 `runtimes/**`**：csproj 的 `StripNativeDebugArtifacts` 只删 `$(OutDir)` 顶层，`runtimes/win-x64/native/libSkiaSharp.pdb`（96 MB）和 `onnxruntime_providers_*.lib`（21 MB）会照进包。`pack.ps1` 里按扩展名递归删。
5. **`PlaywrightPlatform=none` 必须显式传**：否则 109 MB 驱动（含 `node.exe`）进包，而浏览器驱动本来就是首用按需下载。
6. **MSI 快捷方式默认落在组件目录**：`<Shortcut>` 不写 `Directory="AppMenuFolder"` 会生成在安装目录里，开始菜单没有入口。
7. **deb 从 Windows 拷来的权限不可信**：`drvfs` 下全是 777，`build-deb.sh` 里统一 `find -type d 755 / -type f 644`，再单独 `chmod 755` 主程序。
8. **tar 必须在 Linux 侧打**：Windows 的 `tar.exe` 保留不了 0755，macOS 的 `install.sh` 会失效；统一在 WSL 里 `chmod` 后 `tar -czf`。
9. **PowerShell 往 `wsl bash -lc` 传带 `$VAR` 的命令会被提前展开**：表现为 `tar (child): : Cannot open`。规避方式是脚本文件 + 位置参数，别在内联字符串里用 `$`。
10. **未签名**：Windows SmartScreen「未知发布者」、macOS 需手动放行；这是当前最大的转化损耗（见 §9）。
11. **读 csproj 版本号会退化成首字符**：`($csproj.Project.PropertyGroup | %{ $_.Version } | ?{ $_ })[0]` 在只有一个 `<Version>` 时，管道返回的是标量字符串，`[0]` 取的是第一个字符——版本 `3.0.11.28` 变成 `3`，产物名和 MSI 都跟着错。必须写成 `@(...)[0]`。`pack.ps1` 已修，改脚本时别改回去。
12. **`wixpdb` 与 msi 同名不同扩展**：`Remove-Item "$msi.wixpdb"` 拼出来是 `xxx.msi.wixpdb`，删不掉 160 KB 的 `xxx.wixpdb`。要用 `[IO.Path]::ChangeExtension($msi, '.wixpdb')`。
13. **macOS 上用 `sudo` 装完，数据根会归 root**：`sudo ./install.sh` 里 `mkdir -p ~/.luban-agent` 以 root 执行，之后普通用户启动就报 `SQLite Error 14: unable to open database file`、模型解压 `Access denied`，日志还试图写进 `/usr/local/lib/luban-agent/logs`。已做三层修复：安装脚本按 `SUDO_USER` 建目录并对已存在的目录 `chown -R`；宿主把 `LuBanLoggingOptions:Directory` 与 `TokenBudget:AuditDirectory` 的相对路径改解析到数据根；启动前先探一次数据根可写，不可写直接打印 `sudo chown -R "<用户>" ~/.luban-agent` 后退出，不再连环报错。
14. **安装目录本身也必须对运行者可写**：宿主每次启动都会往自身 `wwwroot` 写 `runtime-config.js`（页面启动配置），插件页面镜像也落在 `wwwroot/plugin-web`。`/usr/local/lib/luban-agent`（sudo 安装）与 `/opt/luban-agent`（deb，服务以 `luban-agent` 运行）默认都是 root 所有，写不进去就启动失败。现在 `install.sh` 会把 `$APP` `chown -R` 给安装用户，deb `postinst` 会 `chown -R luban-agent:luban-agent /opt/luban-agent`；宿主侧失败时抛的是「安装目录不可写：<路径>」加对应修复命令，不再是一串 `Access denied`。升级 dpkg 包后 `postinst` 会重跑，权限自动归位。
15. **Linux 依赖写死在 `control.in` 里，会随发行版过期**：两处踩过。① ICU 只有带版本号的包（`libicuXX`，没有通用的 `libicu`），必须列全备选，否则 Ubuntu 25.10 / Debian 13（`libicu76`）直接 `Unsatisfied dependencies` 装不上；现在列到 `libicu76`，新发行版出来后要往下补一个。② `libe_sqlite3.so`（SQLitePCLRaw 自带）要求 **glibc ≥ 2.34**，Ubuntu 20.04（2.31）上能启动、只有数据库初始化炸 `The type initializer for 'Microsoft.Data.Sqlite.SqliteConnection' threw an exception`，报错完全看不出是 glibc；`Depends` 已改为 `libc6 (>= 2.34)`，支持范围是 **Ubuntu 22.04+ / Debian 12+**。想在 20.04/11 上跑得把 `SQLitePCLRaw.lib.e_sqlite3` 钉到更老的版本重建，或换系统 SQLite provider。
16. **仓库开了 `core.autocrlf=true`，`.sh` 会在 git 触碰工作区时变成 CRLF**：`git stash push`/`pop`、`git checkout -- <file>` 之后，`unix-build.sh`、`install.sh` 等工作区文件被重写成 CRLF，WSL 里执行直接报 `set: pipefail: invalid option name`，打包在 deb 环节中断（MSI 已经出来了，容易误以为整条链路没问题）。规避：改完 `.sh` 用 `bash -n` 验语法；发生过 stash/checkout 就把行尾转回 LF（`$t.Replace("\r\n","\n")` 后以 UTF-8 无 BOM 写回）。**根治手段已落地**：仓库根已加 `.gitattributes`，对 `*.sh`、`Packaging/linux/DEBIAN/*`、`Packaging/linux/luban-agent-webhost`、`.service`/`.default`、macOS `.plist`、`Dockerfile`、`docker-compose.yml` 等强制 `eol=lf`；`pack.ps1` 等 PowerShell 脚本不受影响（仍为 CRLF）。新增 Unix 侧脚本后用 `git check-attr eol -- <file>` 确认返回 `lf`，索引里用 `git show :<file>` 按字节确认 `CR=0`。
17. **`-Rids a,b` 经 `pwsh -File` 传入会变成单个字符串**：日志里看到 `publish linux-x64,osx-arm64` 就是踩了这个，`dotnet publish` 因 RID 非法直接失败。改用 `pwsh -NoProfile -Command "& '...\pack.ps1' -SkipWindows -Rids linux-x64,osx-arm64"`，参数才会按数组展开。
18. **只重出 Unix 包**：MSI 成功后 Unix 环节失败时，不用整条重跑；`-SkipWindows -Rids linux-x64,osx-arm64` 即可，SHA256SUMS 会把已存在的 MSI 一并纳入。
19. **冒烟测试的端口可能已被 WSL / Docker 的端口转发占着，健康检查会打到旧实例上**：3.27.1.21 这轮选了 18098，`GET /system/health` 返回 200，但 `version` 是上一版 `3.26.12.251`，`--status` 又说「没有运行中的实例」——原因是 18098 已被 `wslrelay.exe`（WSL）与 `com.docker.backend.exe`（Docker Desktop）转发，应答来自 WSL/Docker 里跑的旧容器。判据有两条：数据根里没有 `webhost` 目录、`--status` 认不到实例。**测之前必须 `Get-NetTCPConnection -LocalPort <port> -State Listen` 为空**，并核对 `health.data.version` 与本次版本号一致（`--version` 只验程序自身，验不出端口被占）。

## 9. 后续可优化（按收益排序）

| 优先级 | 事项 | 说明 |
|---|---|---|
| P0 | GitHub Actions `release.yml` | tag 触发，`windows-latest` 出 MSI、`ubuntu-latest` 出 deb、`macos-14` 出 tar.gz，自动挂 Release；`.wxs`/脚本已就绪，只差矩阵 |
| P0 | Authenticode 签名 | Azure Trusted Signing（月付约 $10）或 OV 证书；同时解决 SmartScreen 与 WinGet 可信度 |
| P1 | WinGet 提交 | 有签名 MSI 后 `wingetcreate new <msi url>` → PR 到 `microsoft/winget-pkgs` |
| P1 | Scoop bucket | `bucket/lubanagent-webhost.json` + `checkver`/`autoupdate`，成本最低的开发者入口 |
| P2 | 补齐架构 | `win-arm64`、`linux-arm64`（`-p:PlatformTarget=AnyCPU`）、`osx-x64`（Intel Mac） |
| P2 | macOS 原生格式 | 在 mac 构建机上出 `.pkg`（productbuild）或 `.dmg`，并做 notarization |
| P2 | Windows 服务化 | 补 `--install-service` 后，安装器可选注册 SCM 或计划任务，替代手工启动 |
| P3 | 体积 | MSI 分「完整版/精简版（不含 52 MB 模型）」两个变体；Linux 服务同样支持首启下载 |
| P3 | 自动更新 | 宿主加 `--check-update` 读 GitHub latest；包管理器渠道靠 `upgrade` |
| P3 | 供应链 | `packages.lock.json` + CycloneDX SBOM，随 Release 一起发 |

## 10. 版本升级检查表

- [ ] `LubanAgentWebHost.csproj` 的 `<Version>` 已改，`git tag v<ver>` 一致
- [ ] CSProj 版本在页面「关于」与 `/system/health` 里能对上
- [ ] 密钥/证书类文件未进包（`~/.luban-agent` 不在 payload 内）
- [ ] `SHA256SUMS` 已重新生成且与上传文件一致
- [ ] `GitHub-Release-<ver>.md` 里的版本号、体积、限制说明已更新
- [ ] 三平台抽查通过（§6）
- [ ] README「快速开始」的安装包表格与体积/落点说明跟新包一致（已改为安装包优先，改动安装器时记得同步）

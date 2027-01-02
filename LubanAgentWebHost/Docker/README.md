# LubanAgentWebHost Docker

本目录存放 WebHost 的容器化配置。镜像在**本机（Windows 开发机）构建**：先把 .NET 产物发布到本地目录，再以该目录为上下文打镜像（Dockerfile 内不做还原与编译，避免把私有 NuGet 源凭据带进镜像）。产物通过 `docker save` 导出成 tar，在 Ubuntu 上 `docker load` 后直接跑。

| 文件 | 作用 |
|---|---|
| `Dockerfile` | 运行时镜像：`runtime:10.0`（SAEA.MVC 只需 Microsoft.NETCore.App）+ git/libgomp1/curl/tzdata/python3，非 root `app` 用户（uid 1654），`HEALTHCHECK` 探 `/system/health` |
| `.dockerignore` | 剔除 Playwright 驱动（252 MB）、嵌入模型包（52 MB）与调试符号，构建时由脚本复制到发布目录根部 |
| `build-image.ps1` | 一步完成 `dotnet publish` + `docker build`，镜像标签取 csproj `<Version>`，`-SaveTo` 可顺带导出 tar |
| `docker-compose.yml` | 单容器编排：`.env` 注入、宿主目录外挂到 `/data`、端口、30s 停止宽限期 |
| `.env.example` | 运行期配置模板（外挂目录、容器内路径、模型下载地址、管理员密码、端口） |
| `install.sh` | **Ubuntu 一键安装**：装 Docker → 导入/拉取镜像 → 建数据目录并 chown → 生成 .env → `compose up` → 等健康 → 打印入口与初始密码 |

## 环境要求

- 本机打包：.NET 10 SDK + Docker（Linux 容器模式）
- Ubuntu 部署：Ubuntu 20.04+/Debian 11+ x86_64、Docker（脚本可代装）

## 本机构建与导出

```powershell
# 在 LubanAgentWebHost/Docker 目录下
pwsh -File ./build-image.ps1 -SaveTo release
# 产物：镜像 luban-agent-webhost:<csproj 版本> 与 latest
#       artifacts/release/luban-agent-webhost-<版本>.tar（约 478 MB）
```

脚本实际执行三步，等价命令：

```powershell
dotnet publish ..\LubanAgentWebHost.csproj -c Release -r linux-x64 --self-contained false `
    -o ..\bin\docker-publish\linux-x64 -p:DebugType=None -p:DebugSymbols=false
docker build -f Dockerfile -t luban-agent-webhost:3.27.1.21 ..\bin\docker-publish\linux-x64
docker save -o ..\..\artifacts\release\luban-agent-webhost-3.27.1.21.tar luban-agent-webhost:3.27.1.21
```

ARM 宿主加 `-Runtime linux-arm64` 重新发布打镜像。

**为什么不在 Ubuntu 上直接 `docker compose build`**：`LubanAgentCore` 依赖的 `LuBan.*` 框架包发布在私有 nexus 源，仓库里的 `NuGet.Config` 只声明 nuget.org，且当前版本（如 `2027.1.2.1`）尚未同步到公开源。把 nexus 账号密码通过 `--build-arg` 传进构建，会留在镜像层历史里，所以统一走「本机发布 + tar 交付」。

## 部署到 Ubuntu

把三个文件（`install.sh`、`docker-compose.yml`、`.env.example`）和镜像 tar 放到服务器同一目录：

```bash
mkdir -p ~/luban && cd ~/luban
scp -P 22 'D:\WorkBench\Walle\luban\luban-agent\artifacts\release\luban-agent-webhost-3.27.1.21.tar' user@server:~/luban/
scp -P 22 'D:\WorkBench\Walle\luban\luban-agent\LubanAgentWebHost\Docker\{install.sh,docker-compose.yml,.env.example}' user@server:~/luban/
```

然后在服务器上执行**安装命令**：

```bash
cd ~/luban && sudo bash install.sh
```

默认行为：外挂目录 `~/workspace/docker-data/luba-agent`、端口 `18080`、管理员密码随机生成（脚本会把日志里的「初始密码」抓出来打印）。常用可选项：

```bash
sudo bash install.sh --port 8080                       # 换宿主端口
sudo bash install.sh --password 'YourPass123'          # 指定管理员密码
sudo bash install.sh --data-dir /data/luba-agent       # 换外挂目录（不要放 /tmp 或 tmpfs）
sudo bash install.sh --image ~/luban/xxx.tar           # 显式指定镜像包（默认自动找同目录 tar）
sudo bash install.sh --image harbor.example.com/devops/luban-agent-webhost:3.27.1.21   # 直接指定镜像名
sudo bash install.sh --registry registry.example.com/luban/luban-agent-webhost:3.27.1.21
```

`--image` 两种都收：路径指向文件就 `docker load` 导入；写镜像名/镜像 ID 就直接用本机那份（本机没有时先 `docker pull`，例如 Harbor 流水线已经推好、服务器 `docker images` 里能看到的场景）。`--registry` 则强制先 pull。

脚本是幂等的：重复执行不会覆盖 `.env` 里已有的自定义项，只校正 `LUBAN_DATA_DIR`／端口／镜像地址，数据目录原样保留。

## 本机运行（Windows / Docker Desktop）

```powershell
copy .env.example .env
# 改 LUBAN_DATA_DIR 为宿主绝对路径，例如 D:/WorkBench/workspace/docker-data/luba-agent
docker compose up -d
docker compose logs -f
```

启动后访问 `http://127.0.0.1:18080/`，登录内置管理员 `yswenli`；不设置 `LubanAgentWeb__AdminPassword` 时密码随机生成，只在首次启动日志里打印一次。

## 配置（`.env`）

`.env` 同时承担两件事：compose 用它做 `${VAR}` 插值，并通过 `env_file` 整份注入容器。**值一律不加引号**——compose 会剥引号而 `docker run --env-file` 不会，统一不加才能两边一致。

| 键 | 说明 |
|---|---|
| `LUBAN_DATA_DIR` | 外挂目录的宿主绝对路径，映射到容器 `/data`；缺失时 compose 直接报错 |
| `LUBAN_WEBHOST_PORT` / `LUBAN_WEBHOST_TAG` | 宿主端口（容器内固定 18080）、镜像标签 |
| `LUBAN_WEBHOST_IMAGE` | 完整镜像地址，`install.sh --registry` 时由脚本写入；不填则用 `luban-agent-webhost:<TAG>` |
| `LUBAN_AGENT_HOME=/data` | 数据根：SQLite 库、模型、仓库、工作区、JWT 密钥、插件 |
| `HOME=/data` | 框架级 `~/.luban-agent`（skills/rules/mcps）与 git 凭据跟随它；镜像已默认设为 `/data`，随挂载保留 |
| `LuBanLoggingOptions__Directory=/data/logs` | 滚动日志目录，随挂载卷保留；镜像内默认是进程目录下的 `logs`（`/app/logs`，`app` 用户可写但不随卷保留） |
| `LuBanLoggingOptions__EnableConsole=true` | 镜像内默认 `false`；打开后 `docker logs` 才能看到框架日志 |
| `LuBanAgent__Tools__Retrieval__DownloadUrl` | 嵌入模型包地址，首启下载到 `/data/models`；留空则离线启动、检索功能自动禁用 |
| `LuBanAgent__Tools__Script__PythonPath=python3` | 脚本工具解释器；Debian 只有 `python3`，没有 `python` |
| `LubanAgentWeb__AdminPassword` | 内置管理员初始密码；留空随机生成 |
| `LubanAgentWeb__UseHttps=false` | 容器内走 HTTP，TLS 交给外层反向代理 |

## 数据外挂与权限

外挂目录（默认 `~/workspace/docker-data/luba-agent`）里会看到：

```
luban-ai-agent.db      SQLite 主库（含 -wal / -shm）
localmemory.db         本地记忆库
models/                嵌入模型（首启下载，52 MB 解压后约 130 MB）
webhost/               JWT 密钥、Web 插件、云效 PRD 账本
repositories/          Web 端克隆的仓库
projects/              工作区根（在「设置 → 工作区」里填容器内路径 /data/projects/<项目名>）
logs/                  滚动日志
webhost.json           宿主自述文件（端口与实例信息）
.cache/                运行时缓存
```

- 容器以 `app`（uid 1654）运行，宿主目录必须归 1654 所有，否则建库直接失败（`数据目录不可写`）。`install.sh` 已自动 `chown -R 1654:1654`；手工启动请先 `sudo mkdir -p <目录> && sudo chown -R 1654:1654 <目录>`。
- 备份直接打包宿主目录即可，不依赖 docker：
  ```bash
  tar czf ~/luba-agent-backup-$(date +%F).tgz -C ~/workspace/docker-data luba-agent
  ```
- 同一个外挂目录同一时间只给一个容器用（SQLite 是文件锁语义）。

## 嵌入模型

镜像**不带**模型包。首次启动时按 `LuBanAgent__Tools__Retrieval__DownloadUrl` 下载到 `<外挂目录>/models/bge-small-zh-v1.5.zip`（实测 52.4 MB），解压到同目录 `bge-small-zh-v1.5/`；两者都留在外挂目录里，容器重建不会重下。下载失败只记日志并禁用检索（LLM Wiki 知识库问答不可用），其余功能照常启动。

离线部署时把该键留空，并提前把 zip 或解压后的模型目录放进 `<外挂目录>/models/`（zip 优先采用）。

## HTTPS

镜像默认以 `--http` 启动，TLS 由外层反向代理（Nginx/Caddy/Traefik）终止，`LubanAgentWeb__UseHttps=false` 与之对应。若坚持容器内自签 HTTPS，需要去掉启动参数里的 `--http`：

```yaml
    # docker-compose.yml
    command: ["--port", "18080"]
```

同时把 `LubanAgentWeb__UseHttps` 置为 `true`（或删掉该行），证书落在 `<外挂目录>/webhost-cert.pfx` 复用；浏览器首次访问需信任该证书。

## 已知限制（Linux 容器）

- **凭据加密不可用**：`DpapiCredentialProtector.IsAvailable` 只在 Windows 为 true，在设置页保存供应商/连接器密钥会报「当前平台不支持凭据加密」，请改用环境变量注入。
- **浏览器工具不可用**：镜像未带 Chromium 及 `libnss3` 等系统库；需要该能力时自行建派生镜像安装依赖。
- **无 ssh 客户端**：镜像未装 `openssh-client`，`git@host:repo` 形式的远端无法克隆；HTTPS 远端正常。
- **git 身份需预置**（`HOME=/data` 后写入外挂目录的 `.gitconfig`，随目录保留）：
  ```bash
  sudo docker exec -it luban-agent-webhost git config --global user.name "Luban Agent"
  sudo docker exec -it luban-agent-webhost git config --global user.email "agent@example.com"
  ```
- **Shell 工具走 bash/sh**：容器内没有 cmd/powershell，模型给出的 Windows 命令会失败；脚本工具用 `python3`。
- **路径语义**：工作区、附件、项目路径都是容器内路径，宿主机路径需先挂到 `/data` 之下。
- **入口地址里的内网 IP 是容器 IP**：启动日志打印的「浏览器入口」含的是容器内网地址（如 `172.18.0.2`），宿主机访问请用 `http://<服务器IP>:<端口>/` 再登录。日志只枚举容器自己的网卡，宿主机的网卡地址（哪怕宿主机有多块网卡）不会出现在「其他入口」里。

## 运维

```bash
cd ~/luban

# 看日志（首次启动的内置管理员密码在这里）
sudo docker compose logs -f

# 停止 / 启动（数据在外挂目录，不受影响）
sudo docker compose down
sudo docker compose up -d

# 升级到新版本：导入新 tar 后重建容器
sudo docker load -i luban-agent-webhost-3.27.1.21.tar
sudo bash install.sh --image luban-agent-webhost-3.27.1.21.tar

# 离线重置密码（先停容器；密码只打印一次）
sudo docker compose stop
sudo docker run --rm -v ~/workspace/docker-data/luba-agent:/data \
    -u 1654:1654 luban-agent-webhost:latest --reset-password yswenli
sudo docker compose start

# 查看磁盘占用（模型与日志是大头）
du -sh ~/workspace/docker-data/luba-agent/*
```

镜像约 478 MB（`docker images` 显示值，未压缩）；构建上下文约 143 MiB，已剔除 Playwright 驱动与模型包。
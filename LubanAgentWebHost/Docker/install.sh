#!/usr/bin/env bash
# Luban Agent WebHost —— Ubuntu 一键安装 / 启动脚本
#
# 做四件事：确保 Docker 就绪 → 准备外挂数据目录 → 生成 .env → 拉起容器并等到健康。
# 数据（SQLite 库、模型、仓库、工作区、JWT 密钥、插件、日志）全部落在 --data-dir 指定的
# 宿主机目录里，容器删了重建都不丢。
#
# 常用：
#   sudo bash install.sh                        # 默认外挂 ~/workspace/docker-data/luba-agent
#   sudo bash install.sh --image luban-agent-webhost-3.26.12.103.tar
#   sudo bash install.sh --registry registry.example.com/luban/luban-agent-webhost:3.26.12.103
#   sudo bash install.sh --port 8080 --password 'YourPass123'
#
# 环境：Ubuntu 20.04+ / Debian 11+，x86_64（ARM 宿主用 build-image.ps1 -Runtime linux-arm64 出镜像）。

set -euo pipefail

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
COMPOSE_FILE="$SCRIPT_DIR/docker-compose.yml"
ENV_FILE="$SCRIPT_DIR/.env"
ENV_EXAMPLE="$SCRIPT_DIR/.env.example"

DATA_DIR=""
PORT="18080"
ADMIN_PASSWORD=""
IMAGE_TAR=""
IMAGE_REPO=""
INSTALL_DOCKER=1
CONTAINER="luban-agent-webhost"

die() { echo "错误：$*" >&2; exit 1; }
info() { echo "==> $*"; }

usage() {
    cat <<'TXT'
用法：sudo bash install.sh [选项]

  --data-dir <目录>      外挂数据目录（默认 $HOME/workspace/docker-data/luba-agent）
  --port <端口>          宿主机端口（默认 18080，容器内固定 18080）
  --password <密码>      内置管理员初始密码（默认随机生成，只打印一次）
  --image <tar|镜像>     tar 文件则 docker load 导入；镜像名/镜像 ID 则直接用本地镜像
                        （本机没有时先 docker pull），例如 harbor.example.com/devops/luban-agent-webhost:3.26.12.103
  --registry <镜像地址>  强制从镜像仓库拉取，例如 registry.example.com/luban/luban-agent-webhost:3.26.12.103
  --no-install-docker    缺 Docker 时只报错、不自动安装（默认用 get.docker.com 官方脚本装）
  -h, --help             打印本说明

镜像来源优先级：--image（tar 或镜像名）> --registry > 本机已有镜像 > 脚本同目录的 luban-agent-webhost*.tar。
TXT
}

while [ $# -gt 0 ]; do
    case "$1" in
        --data-dir) DATA_DIR=${2:?--data-dir 需要目录参数}; shift 2 ;;
        --port) PORT=${2:?--port 需要端口参数}; shift 2 ;;
        --password) ADMIN_PASSWORD=${2:?--password 需要密码参数}; shift 2 ;;
        --image) IMAGE_TAR=${2:?--image 需要 tar 路径或镜像名}; shift 2 ;;
        --registry) IMAGE_REPO=${2:?--registry 需要镜像地址}; shift 2 ;;
        --no-install-docker) INSTALL_DOCKER=0; shift ;;
        -h|--help) usage; exit 0 ;;
        *) die "未知参数：$1（-h 看说明）" ;;
    esac
done

[ "$(id -u)" -eq 0 ] && SUDO="" || SUDO="sudo"

# 普通用户执行时，数据目录落在该用户的家目录下，而不是 /root
TARGET_HOME=${HOME}
if [ "$(id -u)" -eq 0 ] && [ -n "${SUDO_USER:-}" ]; then
    TARGET_HOME=$(getent passwd "$SUDO_USER" | cut -d: -f6)
fi

# 参数里的 ~ 不会被 shell 展开（引号包住时更是原样传递），这里自己展开
case "$DATA_DIR" in
    "~") DATA_DIR="$TARGET_HOME" ;;
    "~/"*) DATA_DIR="$TARGET_HOME/${DATA_DIR#\~/}" ;;
esac
[ -n "$DATA_DIR" ] || DATA_DIR="$TARGET_HOME/workspace/docker-data/luba-agent"

# 绑定挂载的宿主目录必须是绝对路径：相对路径会被 Docker 当成命名卷，带 ~ 的路径会被
# 当成字面目录，容器里再拼到 CWD 下（表现为 /app/~/workspace/... 权限拒绝）
case "$DATA_DIR" in
    /*) ;;
    *) die "--data-dir 必须是绝对路径（或写成 ~/xxx）：$DATA_DIR" ;;
esac
case "$DATA_DIR" in
    *'~'*) die "--data-dir 里不能再出现 ~：$DATA_DIR" ;;
esac

[ -f "$COMPOSE_FILE" ] || die "找不到 $COMPOSE_FILE（请与 docker-compose.yml 放在同一目录）"

# 脚本放在外挂目录里也能装，但下面 chown 会把脚本一起改归容器用户 1654，之后普通账号改不动
case "$SCRIPT_DIR/" in
    "$DATA_DIR"/*)
        echo "提示：脚本当前在数据目录内（$DATA_DIR），chown 后这些文件会归 1654 所有；"
        echo "      建议把 install.sh、docker-compose.yml、.env.example 挪到 ~/luban 之类的独立目录再执行。"
        ;;
esac

# ---------- 1. Docker ----------
if ! command -v docker >/dev/null 2>&1; then
    [ "$INSTALL_DOCKER" -eq 1 ] || die "未安装 Docker（去掉 --no-install-docker 可自动安装）"
    info "未检测到 Docker，使用官方脚本安装"
    curl -fsSL https://get.docker.com | $SUDO sh
    $SUDO systemctl enable --now docker
fi

if ! $SUDO docker compose version >/dev/null 2>&1; then
    info "补装 docker compose 插件"
    $SUDO apt-get update -y >/dev/null
    $SUDO apt-get install -y docker-compose-v2 >/dev/null 2>&1 \
        || $SUDO apt-get install -y docker-compose-plugin >/dev/null 2>&1 \
        || die "docker compose 插件安装失败，请手动安装 docker-compose-plugin 后重试"
fi

# 非 root 且不在 docker 组时，本会话用 sudo 跑 docker，并提示重新登录后免 sudo
DOCKER="docker"
if ! docker info >/dev/null 2>&1; then
    DOCKER="$SUDO docker"
    if [ "$(id -u)" -ne 0 ] && ! id -nG "$(id -un)" | tr ' ' '\n' | grep -qx docker; then
        $SUDO usermod -aG docker "$(id -un)" >/dev/null 2>&1 || true
        info "已把 $(id -un) 加入 docker 组；重新登录后可直接用 docker 命令"
    fi
fi

# ---------- 2. 镜像 ----------
IMAGE_REF="luban-agent-webhost:latest"

if [ -n "$IMAGE_TAR" ]; then
    if [ -f "$IMAGE_TAR" ]; then
        info "导入镜像包 $IMAGE_TAR"
        $DOCKER load -i "$IMAGE_TAR"
    elif $DOCKER image inspect "$IMAGE_TAR" >/dev/null 2>&1; then
        # 传的是镜像名/镜像 ID：本机已有就直接用，不再 pull
        info "使用本机已有镜像 $IMAGE_TAR"
        IMAGE_REF="$IMAGE_TAR"
    else
        info "本机没有 $IMAGE_TAR，尝试从仓库拉取"
        $DOCKER pull "$IMAGE_TAR" \
            || die "$IMAGE_TAR 既不是本地文件、本机也没有该镜像，拉取也失败；请检查镜像名或先 docker load 导入 tar"
        IMAGE_REF="$IMAGE_TAR"
    fi
elif [ -n "$IMAGE_REPO" ]; then
    info "拉取镜像 $IMAGE_REPO"
    $DOCKER pull "$IMAGE_REPO"
    IMAGE_REF="$IMAGE_REPO"
elif $DOCKER image inspect luban-agent-webhost:latest >/dev/null 2>&1; then
    info "使用本机已有镜像 luban-agent-webhost:latest"
else
    AUTO_TAR=$(ls -1 "$SCRIPT_DIR"/luban-agent-webhost*.tar "$SCRIPT_DIR"/luban-agent-webhost*.tar.gz 2>/dev/null | head -n1 || true)
    [ -n "$AUTO_TAR" ] || die "本机没有 luban-agent-webhost:latest 镜像。请把 build-image.ps1 导出的 tar 放到 $SCRIPT_DIR 下，或用 --image / --registry 指定来源。"
    info "导入脚本同目录的镜像包 $AUTO_TAR"
    $DOCKER load -i "$AUTO_TAR"
fi

# ---------- 3. 外挂目录 ----------
info "准备数据目录 $DATA_DIR"
$SUDO mkdir -p "$DATA_DIR" "$DATA_DIR/projects" "$DATA_DIR/logs"
# 容器内以 app(1654) 运行，宿主目录必须归它所有，否则建库与写日志会 Data directory is not writable
$SUDO chown -R 1654:1654 "$DATA_DIR"
$SUDO chmod 755 "$DATA_DIR"

# ---------- 4. .env ----------
if [ ! -f "$ENV_FILE" ]; then
    [ -f "$ENV_EXAMPLE" ] || die "缺少配置模板 $ENV_EXAMPLE"
    cp "$ENV_EXAMPLE" "$ENV_FILE"
    info "已生成 $ENV_FILE"
fi

# 用当前参数覆盖关键项（已有的其它自定义配置原样保留）
sed_escape() { printf '%s' "$1" | sed -e 's/[\/&|]/\\&/g'; }

set_env() {
    local key=$1 value=$2
    if grep -q "^${key}=" "$ENV_FILE"; then
        $SUDO sed -i "s|^${key}=.*|${key}=$(sed_escape "$value")|" "$ENV_FILE"
    else
        # 模板末尾可能没有换行：先补一个，否则新键会粘到最后一行上
        if [ -n "$(tail -c1 "$ENV_FILE")" ]; then
            echo "" | $SUDO tee -a "$ENV_FILE" >/dev/null
        fi
        echo "${key}=${value}" | $SUDO tee -a "$ENV_FILE" >/dev/null
    fi
}

set_env LUBAN_DATA_DIR "$DATA_DIR"
set_env LUBAN_WEBHOST_PORT "$PORT"
set_env LUBAN_WEBHOST_IMAGE "$IMAGE_REF"
[ -n "$ADMIN_PASSWORD" ] && set_env LubanAgentWeb__AdminPassword "$ADMIN_PASSWORD"

# 容器内路径必须固定挂在 /data 下：写成宿主路径（尤其带 ~）会被当成相对路径拼到 /app，
# 表现为「数据目录不可写：/app/~/workspace/...」。这里每次校正，避免手改 .env 又踩回去。
for kv in "LUBAN_AGENT_HOME=/data" "HOME=/data" "LuBanLoggingOptions__Directory=/data/logs"; do
    key=${kv%%=*}
    want=${kv#*=}
    had=$(grep -m1 "^${key}=" "$ENV_FILE" 2>/dev/null | cut -d= -f2- || true)
    if [ "$had" != "$want" ]; then
        set_env "$key" "$want"
        [ -n "$had" ] && info "已把 $key 由「$had」校正为「$want」（容器内路径，宿主机目录用 LUBAN_DATA_DIR）"
    fi
done

# ---------- 5. 启动 ----------
info "启动容器（docker compose up -d）"
cd "$SCRIPT_DIR"
$DOCKER compose up -d

info "等待服务就绪（最长 3 分钟）"
READY=0
for _ in $(seq 1 60); do
    if $DOCKER inspect --format '{{.State.Health.Status}}' "$CONTAINER" 2>/dev/null | grep -qx healthy; then
        READY=1
        break
    fi
    # healthcheck 起效前（start-period）容器可能还没有健康状态，退一步看进程是否在跑
    if ! $DOCKER inspect --format '{{.State.Running}}' "$CONTAINER" 2>/dev/null | grep -qx true; then
        echo "容器已退出，最近日志：" >&2
        $DOCKER logs --tail 40 "$CONTAINER" >&2 || true
        exit 1
    fi
    sleep 3
done
[ "$READY" -eq 1 ] || echo "警告：健康检查尚未通过，稍后执行 docker compose logs -f 查看原因" >&2

# 启动期报错不会让容器立刻退出（restart: unless-stopped 会反复重启），这里直接点出来
if $DOCKER logs --tail 80 "$CONTAINER" 2>&1 | grep -q '数据目录不可写'; then
    echo "启动失败：容器内数据根不可写。检查 .env 里 LUBAN_AGENT_HOME 必须是 /data，" >&2
    echo "且外挂目录（$DATA_DIR）归 uid 1654 所有。" >&2
    exit 1
fi

# ---------- 6. 收尾信息 ----------
IP=$(hostname -I 2>/dev/null | awk '{print $1}')
IP=${IP:-127.0.0.1}

echo
echo "Luban Agent WebHost 已启动"
echo "  访问地址：http://${IP}:${PORT}/"
echo "  数据目录：${DATA_DIR}"
echo "  配置文件：${ENV_FILE}"
echo "  日志：    docker compose -f ${COMPOSE_FILE} logs -f"

PWD_HINT=$($DOCKER logs "$CONTAINER" 2>&1 | grep -m1 '初始密码' || true)
if [ -n "$PWD_HINT" ]; then
    echo "  ${PWD_HINT#*] }"
fi
echo
echo "首次使用：登录内置管理员 yswenli（密码见上，或 docker logs 里『初始密码』一行）"
echo "工作区路径填容器内路径：/data/projects/<项目名>，宿主侧对应 ${DATA_DIR}/projects/<项目名>"
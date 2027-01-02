# LubanAgentWebHost 运行时镜像（Linux 容器）
#
# 构建上下文是 dotnet publish 的产物目录，不是仓库根目录；同目录 build-image.ps1
# 一步完成发布、.dockerignore 落位与镜像构建（标签取 csproj <Version>），等价命令：
#   dotnet publish LubanAgentWebHost/LubanAgentWebHost.csproj -c Release -r linux-x64 `
#       --self-contained false -o LubanAgentWebHost/bin/docker-publish/linux-x64 `
#       -p:DebugType=None -p:DebugSymbols=false
#   Copy-Item LubanAgentWebHost\Docker\.dockerignore LubanAgentWebHost\bin\docker-publish\linux-x64\
#   docker build -f LubanAgentWebHost/Docker/Dockerfile `
#       -t luban-agent-webhost:<csproj 版本> LubanAgentWebHost/bin/docker-publish/linux-x64
# 手工构建若漏掉 .dockerignore 落位，会把 .playwright/ 与 EmbeddingModels/ 打进镜像。
#
# HTTP 宿主是 SAEA.MVC 而非 ASP.NET Core：产物 runtimeconfig.json 只声明
# Microsoft.NETCore.App，不需要 ASP.NET Core 共享框架，故用 dotnet/runtime:10.0。
FROM mcr.microsoft.com/dotnet/runtime:10.0

# git：工作区克隆与 Git 工具；libgomp1：OpenMP 运行库（兼容需要它的原生库）；curl：HEALTHCHECK；
# tzdata：容器内本地时间格式化（TZ 生效的前提）；
# python3：脚本工具的 RunPython（PythonPath 默认 "python"，需在 .env 里指定为 python3）
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        git \
        libgomp1 \
        curl \
        ca-certificates \
        tzdata \
        python3 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 单层写入并直接改属主：先 COPY 再 RUN chown 会把整个产物再复制一层，
# 镜像会凭空多出数百 MB。
COPY --chown=app:app . ./

# LUBAN_AGENT_HOME 决定数据库、工作区、JWT 密钥、插件等运行期文件的位置，统一放挂载卷。
# HOME 决定框架级 ~/.luban-agent（skills/rules/mcps）与 git 凭据的位置，与 LUBAN_AGENT_HOME
# 一起指向 /data，确保两类文件都落在挂载卷上（.env.example 保持相同取值）。
# 嵌入模型包不进镜像：首次启动按 LuBanAgent__Tools__Retrieval__DownloadUrl 下载到 /data/models。
ENV LUBAN_AGENT_HOME=/data \
    HOME=/data \
    DOTNET_RUNNING_IN_CONTAINER=true \
    TZ=Asia/Shanghai

# 卷目录必须由运行用户持有，否则建库与写 self-describing 文件会失败。
# /app 自身也要改属主：COPY --chown 只作用于复制进去的内容，目录本身仍是 root:root，
# 而 SAEA.Common.LogHelper 静态构造会创建 <程序目录>/Logs（PathHelper.GetCurrentPath("Logs")），
# 要求 /app 对 app 用户可写；wwwroot/runtime-config.js 的重写由 COPY --chown 保证可写。
RUN mkdir -p /data /app/Logs && chown app:app /data /app /app/Logs

USER app

EXPOSE 18080
VOLUME ["/data"]

# 默认按 --http 启动（TLS 交给外层反向代理）；若改用容器内自签 HTTPS，
# 需去掉 CMD 中的 --http，并保证 /data/webhost-cert.pfx 可复用
# （LUBAN_AGENT_HOME=/data 时 AgentHome.WebHostCertificateFile 指向该路径）。
HEALTHCHECK --interval=30s --timeout=5s --start-period=90s --retries=3 \
    CMD curl -fsS "http://127.0.0.1:18080/system/health" || exit 1

ENTRYPOINT ["dotnet", "LubanAgentWebHost.dll"]
CMD ["--http", "--port", "18080"]
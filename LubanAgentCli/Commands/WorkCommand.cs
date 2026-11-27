/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*机器名称：WALLE
*Author：yswenli
*命名空间：LubanAgentCli.Commands
*文件名： WorkCommand
*版本号： V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/7/31
*描述：工作区管理命令（list/new/switch/delete/info/authorize）
*
*****************************************************************************/
namespace LubanAgentCli.Commands;

/// <summary>
/// 工作区管理命令
/// </summary>
public class WorkCommand : CommandBase
{
    private readonly IWorkspaceManagementService _workspaces;
    private readonly IChatSessionService _chatSessions;
    private readonly ISessionManager _sessions;
    private readonly ISessionWorkspaceQuery _sessionQuery;
    private readonly SessionRunRegistry _runRegistry;
    private readonly CliWorkspaceSelection _selection;
    private readonly string _userId;

    /// <summary>
    /// 命令名称
    /// </summary>
    public override string Name => "work";

    /// <summary>
    /// 命令描述
    /// </summary>
    public override string Description => "工作区管理（-list/-new/-switch/-delete/-info/-authorize）";

    /// <summary>
    /// 创建命令实例
    /// </summary>
    /// <param name="configManager">配置管理器</param>
    /// <param name="configuration">应用配置</param>
    /// <param name="workspaces">工作区管理服务（名称/路径解析与增删改查）</param>
    /// <param name="chatSessions">会话管理服务（切换工作区后恢复最近会话/补建）</param>
    /// <param name="sessions">会话管理器（删除选中工作区后清空当前会话引用）</param>
    /// <param name="sessionQuery">会话与工作区绑定查询（会话数统计）</param>
    /// <param name="runRegistry">进程级会话运行态登记（删除工作区前判断是否有会话在跑）</param>
    /// <param name="selection">CLI 工作区选中态（替代核心层已删除的「当前工作区」指针）</param>
    /// <param name="userContext">当前用户上下文</param>
    /// <param name="writer">TUI 输出写入器</param>
    /// <param name="ui">TUI 模态交互服务</param>
    public WorkCommand(
        ConfigManager configManager,
        IConfiguration configuration,
        IWorkspaceManagementService workspaces,
        IChatSessionService chatSessions,
        ISessionManager sessions,
        ISessionWorkspaceQuery sessionQuery,
        SessionRunRegistry runRegistry,
        CliWorkspaceSelection selection,
        IUserContext userContext,
        ITuiOutputWriter writer,
        ITuiUiService ui)
        : base(configManager, configuration, writer, ui)
    {
        _workspaces = workspaces;
        _chatSessions = chatSessions;
        _sessions = sessions;
        _sessionQuery = sessionQuery;
        _runRegistry = runRegistry;
        _selection = selection;
        _userId = userContext.ResolveUserKey();
    }

    /// <summary>
    /// 执行命令（无参数时显示帮助）
    /// </summary>
    public override Task ExecuteAsync()
    {
        ShowHelp();
        return Task.CompletedTask;
    }

    /// <summary>
    /// 执行带子命令的命令
    /// </summary>
    public override async Task<bool> ExecuteAsync(string[] args)
    {
        if (args.Length == 0)
        {
            ShowHelp();
            return true;
        }

        var subCommand = args[0].ToLower();
        switch (subCommand)
        {
            case "-list":
            case "-l":
                await ListWorkspaces();
                break;
            case "-new":
            case "-n":
                await NewWorkspace(args);
                break;
            case "-switch":
            case "-s":
                await SwitchWorkspace(args);
                break;
            case "-delete":
            case "-d":
                await DeleteWorkspace(args);
                break;
            case "-info":
            case "-i":
                await ShowInfo();
                break;
            case "-authorize":
            case "-a":
            // 注意：-a 在 ConsoleAppService.SubCommandAliases 中被全局映射为 -add，
            // 因此 /work -a 实际到达本命令时已被展开为 -add。这里同时接受 -add 以保证快捷键可用。
            case "-add":
                await Authorize();
                break;
            default:
                Writer.WriteLine($"未知子命令: {subCommand}");
                ShowHelp();
                break;
        }
        return true;
    }

    /// <summary>
    /// 列出所有工作区
    /// </summary>
    private async Task ListWorkspaces()
    {
        var workspaces = (await _workspaces.ListAsync()).ToList();
        if (workspaces.Count == 0)
        {
            Writer.WriteInfo("暂无工作区");
            return;
        }

        var current = _selection.WorkspaceId;
        var rows = new List<IReadOnlyList<string>>();
        foreach (var ws in workspaces)
        {
            var sessions = await _sessionQuery.GetByWorkspaceAsync(ws.WorkspaceId, _userId);
            var isCurrent = string.Equals(current, ws.WorkspaceId, StringComparison.Ordinal);
            var marker = isCurrent ? "* " : "  ";
            rows.Add(new[]
            {
                $"{marker}{ws.Name}",
                ws.Type == WorkspaceTypes.LlmWiki ? "LLM Wiki" : "普通",
                ws.RootPath,
                ws.IsAuthorized ? "✓" : "✗",
                sessions.Count.ToString(),
                ws.LastActiveAt?.ToString("yyyy-MM-dd HH:mm") ?? "-"
            });
        }

        var selected = Ui.ShowTable("工作区列表（回车切换）", new[] { "名称", "类型", "根目录", "授权", "会话数", "最后活跃" }, rows, selectable: true);
        if (selected >= 0 && selected < workspaces.Count)
        {
            var ws = workspaces[selected];
            // 切换只恢复最近会话；CLI 需要会话载体，没有时由选中态服务补建，激活槽位才能跟到新工作区
            await _selection.SelectAsync(_workspaces, _chatSessions, ws);
            Writer.WriteSuccess($"已切换到工作区: {ws.Name}");
            Writer.WriteInfo($"  根目录: {ws.RootPath}");
            Writer.WriteInfo($"  授权状态: {(ws.IsAuthorized ? "已授权" : "未授权")}");
            Writer.WriteInfo("  输入 /agi 开始工作");
        }
    }

    /// <summary>
    /// 创建新工作区
    /// </summary>
    private async Task NewWorkspace(string[] args)
    {
        string? path = null;
        if (args.Length < 2)
        {
            var values = Ui.ShowForm("创建新工作区", new[]
            {
                new FormField("工作区路径")
            });
            if (values is null) return;

            path = values[0].Trim();
        }
        else
        {
            path = args[1];
        }

        if (!Directory.Exists(path))
        {
            Writer.WriteError($"目录不存在: {path}");
            return;
        }

        var fullPath = Path.GetFullPath(path);
        var existing = await _workspaces.FindByRootPathAsync(fullPath);
        if (existing != null)
        {
            Writer.WriteError($"工作区已存在: {existing.Name} ({existing.RootPath})");
            return;
        }

        var ws = await _workspaces.CreateAsync(name: null, path, WorkspaceTypes.Normal);
        Writer.WriteSuccess($"已创建工作区: {ws.Name} - {ws.RootPath}");
        Writer.WriteInfo($"输入 /work -switch {ws.Name} 切换到此工作区");
    }

    /// <summary>
    /// 切换工作区
    /// </summary>
    private async Task SwitchWorkspace(string[] args)
    {
        string? keyword = null;
        if (args.Length < 2)
        {
            var allWorkspaces = await _workspaces.ListAsync();
            if (allWorkspaces.Count == 0)
            {
                Writer.WriteError("暂无工作区，请先使用 /work -new 创建");
                return;
            }

            var chosen = Ui.Choose("选择要切换的工作区",
                allWorkspaces.Select(w => w.Name).ToList());
            if (chosen is null) return;

            keyword = allWorkspaces[chosen.Value].Name;
        }
        else
        {
            keyword = args[1];
        }

        // 优先精确匹配名称，避免模糊匹配误切
        WorkspaceInfo? target = null;
        var allWorkspacesList = await _workspaces.ListAsync();
        target = allWorkspacesList.FirstOrDefault(w =>
            string.Equals(w.Name, keyword, StringComparison.OrdinalIgnoreCase));

        // 精确匹配失败时尝试按路径匹配
        if (target == null)
        {
            try
            {
                var fullPath = Path.GetFullPath(keyword);
                target = allWorkspacesList.FirstOrDefault(w =>
                    string.Equals(w.RootPath, fullPath, StringComparison.OrdinalIgnoreCase));
            }
            catch
            {
                // 路径不合法，忽略
            }
        }

        // 仍找不到，最后使用模糊匹配（仅当唯一匹配时才切换）
        if (target == null)
        {
            var fuzzyMatches = await _workspaces.SearchAsync(keyword);
            if (fuzzyMatches.Count == 1)
            {
                target = fuzzyMatches[0];
            }
            else if (fuzzyMatches.Count > 1)
            {
                Writer.WriteError("找到多个匹配的工作区，请更精确指定：");
                foreach (var ws in fuzzyMatches)
                    Writer.WriteInfo($"  - {ws.Name} ({ws.RootPath})");
                return;
            }
        }

        if (target == null)
        {
            Writer.WriteError($"找不到工作区: {keyword}");
            return;
        }

        await _selection.SelectAsync(_workspaces, _chatSessions, target);

        Writer.WriteSuccess($"已切换到工作区: {target.Name}");
        Writer.WriteInfo($"  根目录: {target.RootPath}");
        Writer.WriteInfo($"  授权状态: {(target.IsAuthorized ? "已授权" : "未授权")}");
        Writer.WriteInfo("  输入 /agi 开始工作");
    }

    /// <summary>
    /// 删除工作区
    /// </summary>
    private async Task DeleteWorkspace(string[] args)
    {
        string? keyword = null;
        if (args.Length < 2)
        {
            var allWorkspaces = await _workspaces.ListAsync();
            if (allWorkspaces.Count == 0)
            {
                Writer.WriteError("暂无工作区");
                return;
            }

            var chosen = Ui.Choose("选择要删除的工作区",
                allWorkspaces.Select(w => w.Name).ToList());
            if (chosen is null) return;

            keyword = allWorkspaces[chosen.Value].Name;
        }
        else
        {
            keyword = args[1];
        }

        // 优先精确匹配名称，避免模糊匹配误删
        WorkspaceInfo? target = null;
        var allWorkspacesList = await _workspaces.ListAsync();
        target = allWorkspacesList.FirstOrDefault(w =>
            string.Equals(w.Name, keyword, StringComparison.OrdinalIgnoreCase));

        // 精确匹配失败时尝试按路径匹配
        if (target == null)
        {
            try
            {
                var fullPath = Path.GetFullPath(keyword);
                target = allWorkspacesList.FirstOrDefault(w =>
                    string.Equals(w.RootPath, fullPath, StringComparison.OrdinalIgnoreCase));
            }
            catch
            {
                // 路径不合法，忽略
            }
        }

        // 仍找不到，最后使用模糊匹配（仅当唯一匹配时才删除）
        if (target == null)
        {
            var fuzzyMatches = await _workspaces.SearchAsync(keyword);
            if (fuzzyMatches.Count == 1)
            {
                target = fuzzyMatches[0];
            }
            else if (fuzzyMatches.Count > 1)
            {
                Writer.WriteError("找到多个匹配的工作区，请更精确指定：");
                foreach (var ws in fuzzyMatches)
                    Writer.WriteInfo($"  - {ws.Name} ({ws.RootPath})");
                return;
            }
        }

        if (target == null)
        {
            Writer.WriteError($"找不到工作区: {keyword}");
            return;
        }

        // 运行中先拒绝：级联删会话之后本轮仍会继续写，界面里的活动消息也会变成孤儿
        if (await _runRegistry.IsWorkspaceRunningAsync(_sessionQuery, target.WorkspaceId, _userId))
        {
            Writer.WriteError("该工作区下有正在进行中的会话，请先停止再删除");
            return;
        }

        var confirm = Ui.Confirm("删除工作区", $"删除工作区将同时删除其下所有会话和索引，确认删除 '{target.Name}'？", defaultValue: false);
        if (!confirm) return;

        var wasCurrent = string.Equals(_selection.WorkspaceId, target.WorkspaceId, StringComparison.Ordinal);

        // 统一删除入口：会话软删 → LLM Wiki 索引物理删 → 工作区逻辑删；
        // 删除当前选中的工作区时，同时清空宿主选中态与当前会话引用。
        await _workspaces.DeleteAsync(target.WorkspaceId);

        if (wasCurrent)
        {
            _selection.Set(null);
            _sessions.ClearCurrentSession();
            Writer.WriteWarning("当前工作区已删除，请使用 /work -switch 切换到其他工作区");
        }

        Writer.WriteSuccess($"已删除工作区: {target.Name}");
    }

    /// <summary>
    /// 显示当前工作区详情
    /// </summary>
    private async Task ShowInfo()
    {
        var wsId = _selection.WorkspaceId;
        var ws = string.IsNullOrEmpty(wsId)
            ? null
            : (await _workspaces.ListAsync()).FirstOrDefault(w => w.WorkspaceId == wsId);
        if (ws == null)
        {
            Writer.WriteError("当前无活动工作区");
            return;
        }

        var sessions = await _sessionQuery.GetByWorkspaceAsync(ws.WorkspaceId, _userId);
        Writer.WriteHeader($"工作区: {ws.Name}");
        Writer.WriteInfo($"  类型: {(ws.Type == WorkspaceTypes.LlmWiki ? "LLM Wiki" : "普通")}");
        Writer.WriteInfo($"  根目录: {ws.RootPath}");
        Writer.WriteInfo($"  授权状态: {(ws.IsAuthorized ? "已授权" : "未授权")}");
        Writer.WriteInfo($"  会话数: {sessions.Count}");
        Writer.WriteInfo($"  最后活跃: {ws.LastActiveAt?.ToString("yyyy-MM-dd HH:mm") ?? "-"}");
    }

    /// <summary>
    /// 授权当前工作区
    /// </summary>
    private async Task Authorize()
    {
        var wsId = _selection.WorkspaceId;
        var ws = string.IsNullOrEmpty(wsId)
            ? null
            : (await _workspaces.ListAsync()).FirstOrDefault(w => w.WorkspaceId == wsId);
        if (ws == null)
        {
            Writer.WriteError("当前无活动工作区");
            return;
        }

        if (ws.IsAuthorized)
        {
            Writer.WriteSuccess("工作区已授权");
            return;
        }

        await _workspaces.GrantAccessAsync(ws.WorkspaceId);
    }

    /// <summary>
    /// 显示帮助
    /// </summary>
    private void ShowHelp()
    {
        Writer.WriteLine();
        Writer.WriteHeader("工作区管理用法：");
        Writer.WriteLine("  /work -list               - 列出所有工作区");
        Writer.WriteLine("  /work -new <路径>         - 创建新工作区");
        Writer.WriteLine("  /work -switch <名称>      - 切换工作区（按名称或路径）");
        Writer.WriteLine("  /work -delete <名称>      - 删除工作区（级联删除会话和索引）");
        Writer.WriteLine("  /work -info               - 显示当前工作区详情");
        Writer.WriteLine("  /work -authorize          - 授权当前工作区");
        Writer.WriteLine("  简写: /w -l, /w -n 路径, /w -s 名称, /w -d 名称, /w -i, /w -a");
    }
}

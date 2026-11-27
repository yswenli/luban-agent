/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*机器名称：WALLE
*Author：yswenli
*命名空间：LubanAgentCodex.Views.Controls
*文件名： Sidebar
*版本号： V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/8/19
*描述：左侧边栏，包含工作区列表、会话树、LLM Wiki 知识库和项目信息
*
*****************************************************************************/

namespace LubanAgentCodex.Views.Controls;

/// <summary>
/// 左侧边栏控件
/// </summary>
public partial class Sidebar : UserControl
{
    private StackPanel? _workspacePanel;
    private ListBox? _llmWikiListBox;
    private StackPanel? _pluginSection;
    private ListBox? _pluginEntryListBox;
    private IWorkspaceManager? _workspaceManager;
    private IChatSessionService? _sessionService;
    private CodexWorkspaceSelection? _selection;
    private DiContainer? _services;
    private AgentPluginHost? _pluginHost;

    /// <summary>自动命名完成后的标题变更广播：只影响会话列表展示，远程模式下随列表刷新带出。</summary>
    private SessionTitleNotifier? _titleNotifier;

    // 会话运行徽标：sessionId → 圆点控件（重建列表时按运行集合恢复）
    private readonly Dictionary<string, Border> _sessionRunningBadges = new(StringComparer.Ordinal);
    // 会话待确认徽标：sessionId → 圆点控件
    private readonly Dictionary<string, Border> _sessionPendingBadges = new(StringComparer.Ordinal);

    /// <summary>
    /// 会话运行状态查询（由主窗口注入，用于重建列表时恢复徽标）。
    /// </summary>
    public Func<string, bool>? SessionRunningProvider { get; set; }

    /// <summary>
    /// 工作区运行态查询（由主窗口注入）：指定工作区下是否有会话正在运行。
    /// </summary>
    public Func<string, Task<bool>>? WorkspaceRunningProvider { get; set; }

    /// <summary>
    /// 会话待确认状态查询（由主窗口注入，用于重建列表时恢复徽标）。
    /// </summary>
    public Func<string, bool>? SessionPendingConfirmProvider { get; set; }

    /// <summary>
    /// 工作区选择事件
    /// </summary>
    public event EventHandler<WorkspaceInfo>? WorkspaceSelected;

    /// <summary>
    /// 会话选择事件
    /// </summary>
    public event EventHandler<SessionItem>? SessionSelected;

    /// <summary>
    /// LLM Wiki 初始化请求事件（参数：选择的工作区）
    /// </summary>
    public event EventHandler? LlmWikiInitRequested;

    /// <summary>
    /// 请求初始化工作区 AGENTS.md（参数：目标工作区）
    /// </summary>
    public event EventHandler<WorkspaceInfo>? AgentsMdInitRequested;

    /// <summary>
    /// 工作区设置中心打开请求（由底部「⚙ 设置」按钮触发）
    /// </summary>
    public event EventHandler? SettingsRequested;

    /// <summary>
    /// 插件管理窗口打开请求（由底部「插件」按钮触发）
    /// </summary>
    public event EventHandler? PluginManageRequested;

    /// <summary>
    /// 插件侧栏入口被选中（参数：该入口对应的面板注册键）。
    /// </summary>
    public event EventHandler<PluginSidebarRowModel>? PluginEntrySelected;

    /// <summary>
    /// 初始化左侧边栏控件并加载 XAML 定义，挂接知识库列表、插件入口与底部设置/插件/GitHub 按钮事件。
    /// </summary>
    public Sidebar()
    {
        InitializeComponent();
    }

    private void InitializeComponent()
    {
        AvaloniaXamlLoader.Load(this);
        _workspacePanel = this.FindControl<StackPanel>("WorkspacePanel");
        _llmWikiListBox = this.FindControl<ListBox>("LlmWikiListBox");
        _pluginSection = this.FindControl<StackPanel>("PluginSection");
        _pluginEntryListBox = this.FindControl<ListBox>("PluginEntryListBox");
        if (_llmWikiListBox != null)
        {
            _llmWikiListBox.AddHandler(Button.ClickEvent, OnLlmWikiItemButtonClick);
            // ListBoxItem 内部会标记 PointerPressed 已处理，需用 handledEventsToo 才能收到冒泡事件
            _llmWikiListBox.AddHandler(InputElement.PointerPressedEvent, OnLlmWikiListBoxPointerPressed, RoutingStrategies.Bubble, handledEventsToo: true);
        }

        // 插件侧栏入口：选中即请求宿主内容区挂载对应面板
        if (_pluginEntryListBox != null)
            _pluginEntryListBox.SelectionChanged += OnPluginEntrySelectionChanged;

        // 底部「⚙ 设置」按钮：打开工作区设置中心（技能 / 规则 / MCP）
        if (this.FindControl<Button>("SettingsBtn") is Button settingsBtn)
            settingsBtn.Click += (s, e) => SettingsRequested?.Invoke(this, EventArgs.Empty);

        // 底部「插件」按钮：打开插件管理窗口
        if (this.FindControl<Button>("PluginManageBtn") is Button pluginBtn)
            pluginBtn.Click += (s, e) => PluginManageRequested?.Invoke(this, EventArgs.Empty);

        // 底部「GitHub ↗」按钮：在默认浏览器打开仓库地址
        if (this.FindControl<Button>("GitHubBtn") is Button githubBtn)
            githubBtn.Click += (s, e) => OpenGitHub();
    }

    /// <summary>
    /// 插件侧栏入口选中：请求主窗口在内容区挂载对应面板。
    /// </summary>
    private void OnPluginEntrySelectionChanged(object? sender, SelectionChangedEventArgs e)
    {
        if (_pluginEntryListBox?.SelectedItem is PluginSidebarRowModel row)
            PluginEntrySelected?.Invoke(this, row);
    }

    /// <summary>
    /// 刷新插件侧栏入口（订阅宿主贡献变化后自动调用）。
    /// </summary>
    private void RefreshPluginEntries()
    {
        if (_pluginEntryListBox is null || _pluginSection is null) return;

        var rows = _pluginHost?.GetSidebarEntries()
            .Select(entry => new PluginSidebarRowModel
            {
                Id = entry.Id,
                Label = string.IsNullOrWhiteSpace(entry.Label) ? entry.Id : entry.Label,
            })
            .ToList() ?? new List<PluginSidebarRowModel>();

        _pluginEntryListBox.ItemsSource = rows;
        _pluginSection.IsVisible = rows.Count > 0;
    }

    /// <summary>
    /// 解析插件宿主单例并订阅其侧栏贡献变化（仅订阅一次）。
    /// </summary>
    private void EnsurePluginHost(DiContainer services)
    {
        if (_pluginHost is null)
        {
            _pluginHost = services.GetService<AgentPluginHost>();
            if (_pluginHost is not null)
            {
                // 贡献变更可能来自后台线程（插件卸载），统一切回 UI 线程刷新
                _pluginHost.SidebarEntriesChanged += (_, _) =>
                {
                    if (Dispatcher.UIThread.CheckAccess()) RefreshPluginEntries();
                    else Dispatcher.UIThread.Post(RefreshPluginEntries);
                };
            }
        }

        RefreshPluginEntries();
    }

    /// <summary>
    /// 在默认浏览器中打开 GitHub 仓库
    /// </summary>
    private void OpenGitHub()
    {
        try
        {
            var url = "https://github.com/yswenli/luban-agent";
            System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(url)
            {
                UseShellExecute = true,
            });
        }
        catch (Exception ex)
        {
            System.Diagnostics.Debug.WriteLine($"打开 GitHub 失败: {ex.Message}");
        }
    }

    /// <summary>
    /// LLM Wiki 知识库列表项内按钮（删除）的路由处理
    /// </summary>
    private void OnLlmWikiItemButtonClick(object? sender, RoutedEventArgs e)
    {
        if (e.Source is Button btn && btn.Name == "DeleteLlmWikiBtn" && btn.DataContext is LlmWikiRowModel model)
        {
            _ = DeleteLlmWikiAsync(model);
        }
    }

    /// <summary>
    /// 知识库列表指针事件（对齐工作区「会话列表」）：单击 / 双击均切换到该知识库的会话，
    /// 双击显式触发切换，单击同样可快速打开；删除按钮与右键不触发。
    /// </summary>
    private void OnLlmWikiListBoxPointerPressed(object? sender, PointerPressedEventArgs e)
    {
        // 点击删除按钮不触发切换
        if (IsFromDeleteButton(e.Source)) return;

        // 右键不触发切换
        if (e.GetCurrentPoint(_llmWikiListBox).Properties.IsRightButtonPressed) return;

        // 从事件源向上回溯，找到对应的知识库列表项模型
        var model = FindLlmWikiRowModelFromSource(e.Source);
        if (model?.Workspace is null) return;

        // 单击或双击都切换到该知识库的会话（双击交互对齐「工作区会话列表」）
        WorkspaceSelected?.Invoke(this, model.Workspace);
    }

    /// <summary>
    /// 从指针事件源向上回溯，找到 DataContext 为 LlmWikiRowModel 的控件
    /// </summary>
    private static LlmWikiRowModel? FindLlmWikiRowModelFromSource(object? source)
    {
        var ctrl = source as Control;
        while (ctrl != null)
        {
            if (ctrl.DataContext is LlmWikiRowModel model) return model;
            ctrl = ctrl.Parent as Control;
        }
        return null;
    }

    /// <summary>
    /// 判断指针事件源是否来自「删除知识库」按钮（含其子元素）
    /// </summary>
    private static bool IsFromDeleteButton(object? source)
    {
        var ctrl = source as Control;
        while (ctrl != null)
        {
            if (ctrl.Name == "DeleteLlmWikiBtn") return true;
            ctrl = ctrl.Parent as Control;
        }
        return false;
    }

    /// <summary>
    /// 设置服务提供者并加载数据
    /// </summary>
    public void SetServiceProvider(DiContainer services)
    {
        _services = services;
        _workspaceManager = services.GetRequiredService<IWorkspaceManager>();
        _sessionService = services.GetRequiredService<IChatSessionService>();
        _selection = services.GetService<CodexWorkspaceSelection>();
        EnsurePluginHost(services);

        // 首条消息的自动命名完成时重建会话列表，标题立即反映到侧边栏
        if (_titleNotifier is null && services.GetService<SessionTitleNotifier>() is { } notifier)
        {
            _titleNotifier = notifier;
            notifier.Changed += OnSessionTitleChanged;
        }

        LoadWorkspaces();
        LoadLlmWikiItems();
    }

    /// <summary>
    /// 从路径获取显示名称（处理末尾分隔符）
    /// </summary>
    private static string GetDisplayName(string rootPath)
    {
        if (string.IsNullOrWhiteSpace(rootPath)) return "未命名工作区";
        var trimmed = rootPath.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
        var name = Path.GetFileName(trimmed);
        return string.IsNullOrWhiteSpace(name) ? "未命名工作区" : name;
    }

    /// <summary>
    /// 自动命名完成：标题只影响列表展示，重建一次工作区/会话树即可。
    /// </summary>
    private void OnSessionTitleChanged(SessionTitleChanged change)
    {
        if (Dispatcher.UIThread.CheckAccess()) LoadWorkspaces();
        else Dispatcher.UIThread.Post(LoadWorkspaces);
    }

    /// <summary>
    /// 加载工作区列表
    /// </summary>
    private async void LoadWorkspaces()
    {
        if (_workspacePanel == null || _workspaceManager == null || _sessionService == null)
            return;

        _workspacePanel.Children.Clear();
        _sessionRunningBadges.Clear();
        _sessionPendingBadges.Clear();
        _workspacePanel.Children.Add(BuildNewWorkspaceButton());

        var workspaces = await _workspaceManager.GetUserWorkspacesAsync();
        var currentWorkspaceId = _selection?.WorkspaceId;

        foreach (var ws in workspaces)
        {
            // 知识库（LLM Wiki）不显示在工作区列表，仅显示于「LLM Wiki 知识库」分区
            if (ws.Type == WorkspaceTypes.LlmWiki) continue;

            var isActive = ws.WorkspaceId == currentWorkspaceId;

            // 工作区行
            var wsRow = new Border
            {
                Padding = new Thickness(8, 4),
                Cursor = new Cursor(StandardCursorType.Hand),
                Background = isActive ? Brush.Parse("#2D2D30") : Brushes.Transparent,
                BorderThickness = isActive ? new Thickness(2, 0, 0, 0) : new Thickness(0),
                BorderBrush = isActive ? Brush.Parse("#007ACC") : null,
            };

            var wsGrid = new Grid
            {
                ColumnDefinitions = new ColumnDefinitions("Auto,*,Auto,Auto")
            };

            // 文件夹图标（矢量 PathIcon，尊重 Foreground，跟随主题配色）
            var wsIcon = new PathIcon
            {
                Data = StreamGeometry.Parse("M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"),
                Width = 14,
                Height = 14,
                Margin = new Thickness(0, 0, 8, 0),
                VerticalAlignment = VerticalAlignment.Center,
                Foreground = Brush.Parse("#CCCCCC"),
            };
            var wsName = new TextBlock
            {
                Text = string.IsNullOrWhiteSpace(ws.Name) ? GetDisplayName(ws.RootPath) : ws.Name,
                FontSize = 13,
                Foreground = Brushes.White,
                VerticalAlignment = VerticalAlignment.Center,
                TextTrimming = TextTrimming.CharacterEllipsis,
            };
            // 新建会话按钮（常显）
            var newSessionBtn = new Button
            {
                Content = "✚",
                FontSize = 14,
                Padding = new Thickness(4, 2),
                Margin = new Thickness(0, 0, 4, 0),
                Background = Brushes.Transparent,
                BorderThickness = new Thickness(0),
                Foreground = Brush.Parse("#CCCCCC"),
                VerticalAlignment = VerticalAlignment.Center,
            };
            ToolTip.SetTip(newSessionBtn, "新建会话");
            newSessionBtn.Click += async (s, e) =>
            {
                await CreateSessionForWorkspaceAsync(ws);
            };

            // 删除工作区按钮（替代原「⋯」菜单中的删除项）
            var deleteBtn = new Button
            {
                Content = "−",
                FontSize = 16,
                FontWeight = FontWeight.Bold,
                Padding = new Thickness(4, 2),
                Margin = new Thickness(0, 0, 2, 0),
                Background = Brushes.Transparent,
                BorderThickness = new Thickness(0),
                Foreground = Brush.Parse("#C62828"),
                Cursor = new Cursor(StandardCursorType.Hand),
                VerticalAlignment = VerticalAlignment.Center,
            };
            ToolTip.SetTip(deleteBtn, "删除工作区");
            deleteBtn.Click += async (s, e) =>
            {
                try
                {
                    var owner = TopLevel.GetTopLevel(this) as Window;
                    if (owner == null) return;

                    var display = string.IsNullOrWhiteSpace(ws.Name) ? GetDisplayName(ws.RootPath) : ws.Name;

                    if (await Dialogs.RejectDeleteIfWorkspaceRunningAsync(owner, WorkspaceRunningProvider, ws.WorkspaceId))
                    {
                        return;
                    }

                    var ok = await Dialogs.ShowConfirmAsync(owner, "确认删除",
                        $"确定要删除工作区 \"{display}\" 吗？",
                        "删除后将清理该工作区的会话、索引与 .luban-agent 配置目录，工作区目录及其它文件保留。",
                        "确定删除", danger: true);
                    if (ok)
                    {
                        // D6：统一走 WorkspaceManager.DeleteWorkspaceAsync（清理会话/索引/.luban-agent 配置 + 工作区记录），
                        // 避免此前「物理删除且遗漏 llmwiki_file/llmwiki_chunk 清理」留下的孤儿索引。
                        await _workspaceManager!.DeleteWorkspaceAsync(ws.WorkspaceId);

                        // 删掉的正是宿主选中的工作区：清空选中态与当前会话引用（会话已级联删除）
                        if (_selection?.WorkspaceId == ws.WorkspaceId)
                        {
                            _selection.Set(null);
                            _services?.GetService<ISessionManager>()?.ClearCurrentSession();
                        }

                        LoadWorkspaces();
                        LoadLlmWikiItems();
                    }
                }
                catch (Exception ex)
                {
                    System.Diagnostics.Debug.WriteLine($"删除工作区失败: {ex.Message}");
                }
            };

            Grid.SetColumn(wsIcon, 0);
            Grid.SetColumn(wsName, 1);
            Grid.SetColumn(newSessionBtn, 2);
            Grid.SetColumn(deleteBtn, 3);
            wsGrid.Children.Add(wsIcon);
            wsGrid.Children.Add(wsName);
            wsGrid.Children.Add(newSessionBtn);
            wsGrid.Children.Add(deleteBtn);
            wsRow.Child = wsGrid;

            // 工作区右键菜单：初始化 AGENTS.md
            var wsCopy = ws;
            var initItem = new Avalonia.Controls.MenuItem();
            var wsInitPanel = new StackPanel
            {
                Orientation = Orientation.Horizontal,
                Spacing = 8,
                VerticalAlignment = VerticalAlignment.Center,
            };
            wsInitPanel.Children.Add(new PathIcon
            {
                Data = StreamGeometry.Parse("M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"),
                Width = 14,
                Height = 14,
                Foreground = Brush.Parse("#CCCCCC"),
                VerticalAlignment = VerticalAlignment.Center,
            });
            wsInitPanel.Children.Add(new TextBlock { Text = "初始化 AGENTS.md", Foreground = Brush.Parse("#CCCCCC") });
            initItem.Header = wsInitPanel;
            initItem.Click += (s, e) => AgentsMdInitRequested?.Invoke(this, wsCopy);

            var wsFlyout = new MenuFlyout();
            wsFlyout.Items.Add(initItem);
            wsRow.ContextFlyout = wsFlyout;

            // 单击切换工作区；双击工作区名进入行内重命名（替代原菜单里的「重命名」弹窗）
            wsRow.PointerPressed += (s, e) =>
            {
                if (e.GetCurrentPoint(wsRow).Properties.IsRightButtonPressed)
                    return; // 右键只弹菜单，不切换工作区
                if (e.Source is Button || e.Source is TextBox) return;
                if (e.ClickCount == 2)
                {
                    BeginRenameWorkspace(wsGrid, ws, 1);
                    return;
                }
                WorkspaceSelected?.Invoke(this, ws);
            };

            _workspacePanel.Children.Add(wsRow);

            // 加载该工作区的会话
            var sessions = await _sessionService.ListAsync(ws.WorkspaceId);
            foreach (var session in sessions.OrderByDescending(s => s.UpdatedAt ?? s.CreatedAt))
            {
                var sessRow = new Border
                {
                    Padding = new Thickness(6, 4),
                    Cursor = new Cursor(StandardCursorType.Hand),
                    CornerRadius = new CornerRadius(4),
                };

                var sessStack = new StackPanel { Orientation = Orientation.Horizontal, Margin = new Thickness(32, 0, 0, 0) };
                // 会话图标（矢量 PathIcon，尊重 Foreground，跟随主题配色）
                var sessIcon = new PathIcon
                {
                    Data = StreamGeometry.Parse("M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"),
                    Width = 12,
                    Height = 12,
                    Margin = new Thickness(0, 0, 8, 0),
                    VerticalAlignment = VerticalAlignment.Center,
                    Foreground = Brush.Parse("#CCCCCC"),
                };
                var sessName = new TextBlock
                {
                    Text = session.Title ?? "新会话",
                    FontSize = 12,
                    Foreground = Brush.Parse("#CCCCCC"),
                    TextTrimming = TextTrimming.CharacterEllipsis,
                    MaxWidth = 200,
                };

                var isRunning = SessionRunningProvider?.Invoke(session.SessionId) ?? false;
                var runningBadge = new Border
                {
                    Width = 8,
                    Height = 8,
                    CornerRadius = new CornerRadius(4),
                    Background = Brush.Parse("#4CAF50"),
                    Margin = new Thickness(8, 0, 0, 0),
                    VerticalAlignment = VerticalAlignment.Center,
                    IsVisible = isRunning,
                };

                // 待确认徽标：橙色，提示该后台会话有工具确认在等待用户聚焦
                var pendingBadge = new Border
                {
                    Width = 8,
                    Height = 8,
                    CornerRadius = new CornerRadius(4),
                    Background = Brush.Parse("#FF9800"),
                    Margin = new Thickness(4, 0, 0, 0),
                    VerticalAlignment = VerticalAlignment.Center,
                    IsVisible = SessionPendingConfirmProvider?.Invoke(session.SessionId) ?? false,
                };

                sessStack.Children.Add(sessIcon);
                sessStack.Children.Add(sessName);
                sessStack.Children.Add(runningBadge);
                sessStack.Children.Add(pendingBadge);
                sessRow.Child = sessStack;

                _sessionRunningBadges[session.SessionId] = runningBadge;
                _sessionPendingBadges[session.SessionId] = pendingBadge;

                // 会话右键菜单
                var sessFlyout = new MenuFlyout();
                // 删除会话菜单项（矢量 PathIcon 垃圾桶图标 + 文案，深红危险色与删除按钮保持一致）
                var deleteSessItem = new Avalonia.Controls.MenuItem();
                var sessDelPanel = new StackPanel
                {
                    Orientation = Orientation.Horizontal,
                    Spacing = 8,
                    VerticalAlignment = VerticalAlignment.Center,
                };
                sessDelPanel.Children.Add(new PathIcon
                {
                    Data = StreamGeometry.Parse("M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"),
                    Width = 14,
                    Height = 14,
                    Foreground = Brush.Parse("#C62828"),
                    VerticalAlignment = VerticalAlignment.Center,
                });
                sessDelPanel.Children.Add(new TextBlock { Text = "删除会话", Foreground = Brush.Parse("#C62828") });
                deleteSessItem.Header = sessDelPanel;

                var sessionCopy = session; // 捕获副本
                deleteSessItem.Click += async (s, e) =>
                {
                    try
                    {
                        var parentWindow = TopLevel.GetTopLevel(this) as Window;
                        if (parentWindow == null) return;

                        // 运行中先拒绝：删库之后本轮仍会继续写，界面里的活动消息也会变成孤儿
                        if (SessionRunningProvider?.Invoke(sessionCopy.SessionId) == true)
                        {
                            await Dialogs.ShowErrorAsync(parentWindow, "该会话正在进行中，请先停止再删除");
                            return;
                        }

                        var result = await Dialogs.ShowConfirmAsync(parentWindow, "确认删除",
                            $"确定要删除会话 \"{sessionCopy.Title ?? "新会话"}\" 吗？",
                            null, "确定删除", danger: true);
                        if (result == true)
                        {
                            await _sessionService!.DeleteAsync(sessionCopy.SessionId);
                            LoadWorkspaces(); // 刷新列表
                        }
                    }
                    catch (Exception ex)
                    {
                        System.Diagnostics.Debug.WriteLine($"删除会话失败: {ex.Message}");
                    }
                };

                sessFlyout.Items.Add(deleteSessItem);
                sessRow.ContextFlyout = sessFlyout;

                sessRow.PointerPressed += (s, e) =>
                {
                    if (e.GetCurrentPoint(sessRow).Properties.IsRightButtonPressed)
                        return; // 右键不触发选择
                    if (e.ClickCount == 2)
                    {
                        _ = RenameSessionAsync(sessionCopy); // 双击重命名会话
                        return;
                    }
                    SessionSelected?.Invoke(this, new SessionItem
                    {
                        SessionId = sessionCopy.SessionId,
                        Title = sessionCopy.Title ?? "新会话",
                        IsRunning = SessionRunningProvider?.Invoke(sessionCopy.SessionId) ?? false,
                    });
                };

                _workspacePanel.Children.Add(sessRow);
            }
        }
    }

    /// <summary>
    /// 更新指定会话的运行徽标显示（由主窗口在会话运行状态变化时调用）。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="isRunning">是否正在运行。</param>
    public void UpdateSessionRunning(string sessionId, bool isRunning)
    {
        if (_sessionRunningBadges.TryGetValue(sessionId, out var badge))
            badge.IsVisible = isRunning;
    }

    /// <summary>
    /// 更新指定会话的待确认徽标显示（由主窗口在会话待确认状态变化时调用）。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="pending">是否有待处理确认。</param>
    public void UpdateSessionPendingConfirm(string sessionId, bool pending)
    {
        if (_sessionPendingBadges.TryGetValue(sessionId, out var badge))
            badge.IsVisible = pending;
    }

    /// <summary>
    /// 构建「新建工作区」按钮（列表顶部常驻，渐变 + hover 高亮）
    /// </summary>
    private Button BuildNewWorkspaceButton()
    {
        // 样式对齐底部「⚙ 设置」按钮：透明背景 + 浅灰边框 + 浅灰文字
        var content = new StackPanel
        {
            Orientation = Orientation.Horizontal,
            Spacing = 6,
            VerticalAlignment = VerticalAlignment.Center,
            HorizontalAlignment = HorizontalAlignment.Center,
        };
        content.Children.Add(new TextBlock { Text = "✚", FontSize = 14, Foreground = Brush.Parse("#CCCCCC") });
        content.Children.Add(new TextBlock { Text = "新建工作区", FontSize = 13, FontWeight = FontWeight.SemiBold });

        var btn = new Button
        {
            Margin = new Thickness(12, 8, 12, 8),
            Height = 38,
            CornerRadius = new CornerRadius(9),
            Cursor = new Cursor(StandardCursorType.Hand),
            HorizontalAlignment = HorizontalAlignment.Stretch,
            HorizontalContentAlignment = HorizontalAlignment.Center,
            VerticalContentAlignment = VerticalAlignment.Center,
            Foreground = Brush.Parse("#CCCCCC"),
            Background = Brushes.Transparent,
            BorderBrush = Brush.Parse("#333333"),
            BorderThickness = new Thickness(1),
            Padding = new Thickness(8, 6),
            FontSize = 12,
            Content = content,
        };

        btn.Click += async (s, e) => await CreateNewWorkspaceAsync();
        return btn;
    }

    /// <summary>
    /// 弹出新建工作区对话框并创建工作区
    /// </summary>
    private async Task CreateNewWorkspaceAsync()
    {
        if (_workspaceManager == null) return;
        try
        {
            var owner = TopLevel.GetTopLevel(this) as Window;
            if (owner == null) return;

            var dialog = new NewWorkspaceDialog();
            var ok = await dialog.ShowDialog<bool?>(owner);
            if (ok != true) return;

            var ws = await _workspaceManager.CreateWorkspaceAsync(dialog.WorkspacePath!, dialog.WorkspaceName);
            LoadWorkspaces();
            WorkspaceSelected?.Invoke(this, ws);
        }
        catch (Exception ex)
        {
            System.Diagnostics.Debug.WriteLine($"创建工作区失败: {ex.Message}");
            await ShowErrorAsync($"创建工作区失败：{ex.Message}");
        }
    }

    /// <summary>
    /// 内联错误提示弹窗
    /// </summary>
    private async Task ShowErrorAsync(string msg)
    {
        var owner = TopLevel.GetTopLevel(this) as Window;
        await Dialogs.ShowErrorAsync(owner, msg);
    }

    /// <summary>
    /// 为指定工作区创建新会话：入库后刷新侧边栏并切换到该会话
    /// </summary>
    private async Task CreateSessionForWorkspaceAsync(WorkspaceInfo ws)
    {
        if (_sessionService == null) return;
        try
        {
            // 会话归属当前用户由服务内部绑定，避免直接插库时漏带用户导致列表查不到
            var newSession = await _sessionService.CreateAsync("新对话", ws.WorkspaceId);
            LoadWorkspaces();
            SessionSelected?.Invoke(this, new SessionItem
            {
                SessionId = newSession.SessionId,
                Title = newSession.Title ?? "新对话",
            });
        }
        catch (Exception ex)
        {
            System.Diagnostics.Debug.WriteLine($"创建会话失败: {ex.Message}");
        }
    }

    /// <summary>
    /// 双击会话项重命名
    /// </summary>
    private async Task RenameSessionAsync(SessionInfo session)
    {
        if (_sessionService == null) return;
        try
        {
            var parentWindow = TopLevel.GetTopLevel(this) as Window;
            if (parentWindow == null) return;

            var dialog = new RenameDialog(session.Title ?? "新会话");
            var result = await dialog.ShowDialog<string?>(parentWindow);
            if (!string.IsNullOrWhiteSpace(result) && result != session.Title)
            {
                await _sessionService.RenameAsync(session.SessionId, result);
                LoadWorkspaces();
            }
        }
        catch (Exception ex)
        {
            System.Diagnostics.Debug.WriteLine($"重命名会话失败: {ex.Message}");
        }
    }

    /// <summary>
    /// 双击工作区名进入行内重命名：临时用 TextBox 替换名称列，回车保存、Esc 取消、失焦视为保存。
    /// </summary>
    /// <param name="wsGrid">工作区行 Grid（4 列：图标｜名称｜新建会话｜删除）</param>
    /// <param name="ws">待重命名的工作区</param>
    /// <param name="nameColumn">名称所在列索引</param>
    private void BeginRenameWorkspace(Grid wsGrid, WorkspaceInfo ws, int nameColumn)
    {
        // 已在编辑中则忽略，避免重复插入 TextBox
        if (wsGrid.Children.OfType<TextBox>().Any()) return;

        var original = wsGrid.Children
            .OfType<TextBlock>()
            .FirstOrDefault(t => Grid.GetColumn(t) == nameColumn);
        if (original == null) return;

        var index = wsGrid.Children.IndexOf(original);

        var editor = new TextBox
        {
            Text = ws.Name ?? "",
            FontSize = 13,
            Padding = new Thickness(2, 0),
            VerticalAlignment = VerticalAlignment.Center,
            Background = Brush.Parse("#1E1E1E"),
            Foreground = Brushes.White,
            BorderThickness = new Thickness(1),
            BorderBrush = Brush.Parse("#007ACC"),
        };
        Grid.SetColumn(editor, nameColumn);

        var finished = false;

        // 还原为只读文本（Remove 会触发 LostFocus，finished 标志可防止递归）
        void Restore()
        {
            wsGrid.Children.Remove(editor);
            if (!wsGrid.Children.Contains(original))
                wsGrid.Children.Insert(Math.Min(index, wsGrid.Children.Count), original);
        }

        async Task FinishAsync(bool commit)
        {
            if (finished) return;
            finished = true;

            var newName = (editor.Text ?? "").Trim();
            Restore();

            if (!commit) return;
            if (string.IsNullOrWhiteSpace(newName) || newName == ws.Name) return;

            try
            {
                // 统一走 WorkspaceManager（含更新内存中的当前工作区实例，避免 UI 仍显示旧名）
                if (_workspaceManager != null)
                    await _workspaceManager.RenameWorkspaceAsync(ws.WorkspaceId, newName);
                ws.Name = newName;
                LoadWorkspaces();
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"重命名工作区失败: {ex.Message}");
                await ShowErrorAsync($"重命名工作区失败：{ex.Message}");
            }
        }

        editor.KeyDown += async (s, e) =>
        {
            if (e.Key == Key.Enter)
            {
                e.Handled = true;
                await FinishAsync(true);
            }
            else if (e.Key == Key.Escape)
            {
                e.Handled = true;
                await FinishAsync(false);
            }
        };

        // 失焦视为提交（与常见文件树重命名行为一致）
        editor.LostFocus += async (s, e) => await FinishAsync(true);

        wsGrid.Children.Remove(original);
        wsGrid.Children.Insert(Math.Min(index, wsGrid.Children.Count), editor);
        editor.Focus();
        editor.SelectAll();
    }

    /// <summary>
    /// 加载 LLM Wiki 知识库列表
    /// 规则：知识库只能初始化一个；已存在时「初始化知识库」按钮隐藏，需先删除再初始化。
    /// </summary>
    private void LoadLlmWikiItems()
    {
        if (_llmWikiListBox == null || _services == null) return;

        var workspaceManager = _services.GetRequiredService<IWorkspaceManager>();
        var workspaces = workspaceManager.GetUserWorkspacesAsync().GetAwaiter().GetResult();
        var llmWikiWorkspaces = workspaces.Where(w => w.Type == WorkspaceTypes.LlmWiki).ToList();

        // 统一显示为「知识库」，不在工作区列表中重复展示真实名称
        _llmWikiListBox.ItemsSource = llmWikiWorkspaces
            .Select(w => new LlmWikiRowModel
            {
                WorkspaceId = w.WorkspaceId,
                DisplayName = "知识库",
                Workspace = w,
            })
            .ToList();
        _llmWikiListBox.IsVisible = llmWikiWorkspaces.Count > 0;

        // 移除旧的初始化按钮
        if (_llmWikiListBox.Parent is StackPanel parent)
        {
            var existingBtn = parent.Children.OfType<Button>().FirstOrDefault(b => b.Name == "InitLlmWikiButton");
            if (existingBtn != null) parent.Children.Remove(existingBtn);

            // 仅当尚未初始化知识库时才显示「初始化知识库」按钮
            if (llmWikiWorkspaces.Count == 0)
            {
                var initBtn = new Button
                {
                    Name = "InitLlmWikiButton",
                    Content = new StackPanel
                    {
                        Orientation = Orientation.Horizontal,
                        Spacing = 4,
                        VerticalAlignment = VerticalAlignment.Center,
                        Children =
                        {
                            new TextBlock { Text = "✚", Foreground = Brush.Parse("#CCCCCC") },
                            new TextBlock { Text = "初始化知识库", Foreground = Brush.Parse("#CCCCCC") },
                        }
                    },
                    FontSize = 12,
                    Background = Brushes.Transparent,
                    BorderBrush = Brush.Parse("#3F3F46"),
                    BorderThickness = new Thickness(1),
                    CornerRadius = new CornerRadius(6),
                    Padding = new Thickness(8, 4),
                    Cursor = new Cursor(StandardCursorType.Hand),
                    Margin = new Thickness(16, 8, 16, 0),
                    HorizontalAlignment = HorizontalAlignment.Left,
                };

                initBtn.Click += async (s, e) =>
                {
                    LlmWikiInitRequested?.Invoke(this, EventArgs.Empty);
                };

                parent.Children.Add(initBtn);
            }
        }
    }

    /// <summary>
    /// 删除知识库：先确认，再删除工作区及其会话；删除后「初始化知识库」按钮恢复显示
    /// </summary>
    private async Task DeleteLlmWikiAsync(LlmWikiRowModel model)
    {
        try
        {
            var parentWindow = TopLevel.GetTopLevel(this) as Window;
            if (parentWindow == null) return;

            if (await Dialogs.RejectDeleteIfWorkspaceRunningAsync(parentWindow, WorkspaceRunningProvider, model.WorkspaceId))
            {
                return;
            }

            var confirmed = await Dialogs.ShowConfirmAsync(parentWindow, "删除知识库",
                "确定要删除知识库吗？",
                "删除后将无法恢复，相关的会话、索引与 .luban-agent 配置目录也会被清理；知识库目录里的其它文件保留。",
                "确定删除", danger: true);
            if (confirmed != true) return;

            // 统一走 WorkspaceManager.DeleteWorkspaceAsync（清理会话/消息/worktree + llmwiki_file/llmwiki_chunk 索引
            // + 工作区记录 + .luban-agent 配置目录），取代此前「物理删工作区 + 逐个软删会话」的写法——后者会残留孤儿向量索引。
            await _workspaceManager!.DeleteWorkspaceAsync(model.WorkspaceId);

            // 删掉的正是宿主选中的知识库：清空选中态与当前会话引用（会话已级联删除）
            if (_selection?.WorkspaceId == model.WorkspaceId)
            {
                _selection.Set(null);
                _services?.GetService<ISessionManager>()?.ClearCurrentSession();
            }

            LoadLlmWikiItems();
        }
        catch (Exception ex)
        {
            System.Diagnostics.Debug.WriteLine($"删除知识库失败: {ex.Message}");
            await ShowErrorAsync($"删除知识库失败：{ex.Message}");
        }
    }
}

/// <summary>
/// 会话列表项（简化版）
/// </summary>
public class SessionItem
{
    /// <summary>
    /// 会话标识。
    /// </summary>
    public string SessionId { get; set; } = "";
    /// <summary>
    /// 会话标题（取会话的展示名）。
    /// </summary>
    public string Title { get; set; } = "";
    /// <summary>
    /// 该会话是否正在执行 Agent 回合，用于显示运行中圆点。
    /// </summary>
    public bool IsRunning { get; set; }
    /// <summary>
    /// 是否存在待确认的工具调用，用于显示待确认提醒圆点。
    /// </summary>
    public bool HasPendingConfirm { get; set; }
}

    /// <summary>
    /// LLM Wiki 知识库列表项（侧边栏「LLM Wiki 知识库」分区）
    /// </summary>
    public class LlmWikiRowModel
    {
        /// <summary>
        /// 该知识库对应的工作区标识。
        /// </summary>
        public string WorkspaceId { get; set; } = "";
        /// <summary>
        /// 侧边栏显示名称，固定为「知识库」而不暴露真实工作区名。
        /// </summary>
        public string DisplayName { get; set; } = "知识库";
        /// <summary>
        /// 完整工作区信息，点击条目切换工作区时直接复用。
        /// </summary>
        public WorkspaceInfo? Workspace { get; set; }
    }

    /// <summary>
    /// 插件侧栏入口列表项（侧边栏「插件」分区）；<see cref="Id"/> 即面板注册键（entryId）。
    /// </summary>
    public class PluginSidebarRowModel
    {
        /// <summary>入口 / 面板标识。</summary>
        public string Id { get; set; } = "";

        /// <summary>显示标题。</summary>
        public string Label { get; set; } = "";
    }


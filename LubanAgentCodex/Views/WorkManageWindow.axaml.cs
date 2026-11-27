/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*机器名称：WALLE
*Author：yswenli
*命名空间：LubanAgentCodex.Views
*文件名： WorkManageWindow
*版本号： V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/8/20
*描述：工作区管理窗口，用于管理工作区
*
*****************************************************************************/

namespace LubanAgentCodex.Views;

/// <summary>
/// 工作区管理窗口
/// </summary>
public partial class WorkManageWindow : Window
{
    private readonly IWorkspaceManager _workspaceManager;
    private readonly ISessionManager _sessionManager;
    private readonly IChatSessionService _chatSessions;
    private readonly CodexWorkspaceSelection _selection;
    private readonly Func<string, Task<bool>>? _isWorkspaceRunning;
    private ListBox? _workspaceListBox;
    private Button? _addButton;
    private Button? _switchButton;
    private Button? _deleteButton;
    private Button? _authorizeButton;

    /// <summary>
    /// 初始化工作区管理窗口并加载 XAML 定义，随后异步加载当前用户的全部工作区列表。
    /// </summary>
    /// <param name="services">应用服务容器，用于解析工作区管理器。</param>
    /// <param name="isWorkspaceRunning">查询指定工作区下是否有会话正在运行；null 表示不做运行态判定。</param>
    public WorkManageWindow(DiContainer services, Func<string, Task<bool>>? isWorkspaceRunning = null)
    {
        _workspaceManager = services.GetRequiredService<IWorkspaceManager>();
        _sessionManager = services.GetRequiredService<ISessionManager>();
        _chatSessions = services.GetRequiredService<IChatSessionService>();
        _selection = services.GetRequiredService<CodexWorkspaceSelection>();
        _isWorkspaceRunning = isWorkspaceRunning;
        InitializeComponent();
        LoadWorkspaces();
    }

    private void InitializeComponent()
    {
        AvaloniaXamlLoader.Load(this);
        _workspaceListBox = this.FindControl<ListBox>("WorkspaceListBox");
        _addButton = this.FindControl<Button>("AddButton");
        _switchButton = this.FindControl<Button>("SwitchButton");
        _deleteButton = this.FindControl<Button>("DeleteButton");
        _authorizeButton = this.FindControl<Button>("AuthorizeButton");

        if (_addButton != null) _addButton.Click += OnAdd;
        if (_switchButton != null) _switchButton.Click += OnSwitch;
        if (_deleteButton != null) _deleteButton.Click += OnDelete;
        if (_authorizeButton != null) _authorizeButton.Click += OnAuthorize;
        if (_workspaceListBox != null)
            _workspaceListBox.SelectionChanged += OnSelectionChanged;
    }

    private async void LoadWorkspaces()
    {
        if (_workspaceListBox == null) return;

        var workspaces = await _workspaceManager.GetUserWorkspacesAsync();
        var currentId = _selection.WorkspaceId;

        _workspaceListBox.ItemsSource = workspaces.Select(w => new WorkspaceItem
        {
            WorkspaceId = w.WorkspaceId,
            TypeIcon = w.Type == WorkspaceTypes.LlmWiki ? "📚" : "📁",
            Name = w.Name,
            RootPath = w.RootPath,
            Status = w.WorkspaceId == currentId ? "✓ 当前" : "",
            AuthorizedText = w.IsAuthorized ? "已授权" : "未授权"
        }).ToList();
    }

    private async void OnAdd(object? sender, Avalonia.Interactivity.RoutedEventArgs e)
    {
        try
        {
            var dlg = new NewWorkspaceDialog();
            var ok = await dlg.ShowDialog<bool?>(this);
            if (ok != true) return;

            var ws = await _workspaceManager.CreateWorkspaceAsync(dlg.WorkspacePath!, dlg.WorkspaceName, WorkspaceTypes.Normal);
            LoadWorkspaces();
            await Dialogs.ShowInfoAsync(this, $"已创建工作区: {ws.Name}，可点切换使用");
        }
        catch (Exception ex)
        {
            Logger.Error("WorkManageWindow.OnAdd 异常", ex);
            await Dialogs.ShowErrorAsync(this, ex.Message);
        }
    }

    private async void OnSwitch(object? sender, Avalonia.Interactivity.RoutedEventArgs e)
    {
        if (_workspaceListBox?.SelectedItem is not WorkspaceItem item) return;
        try
        {
            var ws = (await _workspaceManager.GetUserWorkspacesAsync())
                .FirstOrDefault(w => w.WorkspaceId == item.WorkspaceId);
            if (ws is null) return;

            await _selection.SelectAsync(_workspaceManager, _chatSessions, ws);
            LoadWorkspaces();
        }
        catch (Exception ex)
        {
            Logger.Error("WorkManageWindow.OnSwitch 异常", ex);
            await Dialogs.ShowErrorAsync(this, ex.Message);
        }
    }

    private async void OnDelete(object? sender, Avalonia.Interactivity.RoutedEventArgs e)
    {
        if (_workspaceListBox?.SelectedItem is not WorkspaceItem item) return;
        try
        {
            if (await Dialogs.RejectDeleteIfWorkspaceRunningAsync(this, _isWorkspaceRunning, item.WorkspaceId))
            {
                return;
            }

            var ok = await Dialogs.ShowConfirmAsync(this, "删除工作区",
                $"删除 '{item.Name}' 将同时删除其下所有会话和索引，并清理 .luban-agent 配置目录（工作区目录里的其它文件保留），确认？",
                okText: "删除", danger: true);
            if (!ok) return;

            // 统一走 Core 级联删除（物理清理消息/会话/LLM Wiki 索引/.luban-agent 配置），
            // 避免各宿主自行编排导致语义分叉或残留孤儿索引。
            var wasCurrent = _selection.WorkspaceId == item.WorkspaceId;

            await _workspaceManager.DeleteWorkspaceAsync(item.WorkspaceId);

            // 删掉的正是宿主选中的工作区：清空选中态与当前会话引用（会话已级联删除）
            if (wasCurrent)
            {
                _selection.Set(null);
                _sessionManager.ClearCurrentSession();
                await Dialogs.ShowInfoAsync(this, "当前工作区已删除，请切换到其他工作区");
            }

            LoadWorkspaces();
            await Dialogs.ShowInfoAsync(this, "已删除工作区");
        }
        catch (Exception ex)
        {
            Logger.Error("WorkManageWindow.OnDelete 异常", ex);
            await Dialogs.ShowErrorAsync(this, ex.Message);
        }
    }

    private async void OnAuthorize(object? sender, Avalonia.Interactivity.RoutedEventArgs e)
    {
        if (_workspaceListBox?.SelectedItem is not WorkspaceItem item) return;
        try
        {
            var ws = (await _workspaceManager.GetUserWorkspacesAsync())
                .FirstOrDefault(w => w.WorkspaceId == item.WorkspaceId);
            if (ws == null) return;

            if (ws.IsAuthorized)
            {
                await Dialogs.ShowInfoAsync(this, "工作区已授权");
                return;
            }

            var switched = false;
            if (_selection.WorkspaceId != item.WorkspaceId)
            {
                await _selection.SelectAsync(_workspaceManager, _chatSessions, ws);
                switched = true;
            }

            var ok = await _workspaceManager.EnsureAuthorizedAsync(ws);
            LoadWorkspaces();
            if (ok)
                await Dialogs.ShowInfoAsync(this, switched ? "已授权并切换为该工作区" : "工作区已授权");
            else
                await Dialogs.ShowErrorAsync(this, "授权失败");
        }
        catch (Exception ex)
        {
            Logger.Error("WorkManageWindow.OnAuthorize 异常", ex);
            await Dialogs.ShowErrorAsync(this, ex.Message);
        }
    }

    private void OnSelectionChanged(object? sender, SelectionChangedEventArgs e)
    {
        var hasSelection = _workspaceListBox?.SelectedItem != null;
        if (_switchButton != null) _switchButton.IsEnabled = hasSelection;
        if (_deleteButton != null) _deleteButton.IsEnabled = hasSelection;
        if (_authorizeButton != null) _authorizeButton.IsEnabled = hasSelection;
    }
}

/// <summary>
/// 工作区列表项
/// </summary>
public class WorkspaceItem
{
    /// <summary>
    /// 工作区标识。
    /// </summary>
    public string WorkspaceId { get; set; } = "";
    /// <summary>
    /// 工作区类型图标（📚 表示 LLM Wiki 知识库，📁 表示普通目录）。
    /// </summary>
    public string TypeIcon { get; set; } = "";
    /// <summary>
    /// 工作区名称。
    /// </summary>
    public string Name { get; set; } = "";
    /// <summary>
    /// 工作区根目录的绝对路径。
    /// </summary>
    public string RootPath { get; set; } = "";
    /// <summary>
    /// 状态文案：当前工作区显示「✓ 当前」，其余为空串。
    /// </summary>
    public string Status { get; set; } = "";
    /// <summary>
    /// 授权状态文案（「已授权」或「未授权」）。
    /// </summary>
    public string AuthorizedText { get; set; } = "";
}

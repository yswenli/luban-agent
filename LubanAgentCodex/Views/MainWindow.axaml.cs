/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCodex.Views
*文件名：MainWindow.axaml
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/8/20
*描述：外壳主窗口：用内嵌浏览器显示本地宿主托管的 Web 界面
*
*****************************************************************************/

namespace LubanAgentCodex.Views;

/// <summary>
/// 桌面外壳主窗口。
/// </summary>
/// <remarks>
/// 只做三件事：把本地服务地址交给内嵌浏览器、把同源导航留在窗口内、把外链交给系统浏览器。
/// 页面里的登录、会话、设置与插件都由 <c>LubanAgentWebHost</c> 提供，壳不参与业务。
/// </remarks>
public partial class MainWindow : Window
{
    private readonly TaskCompletionSource<bool> _firstLoad =
        new(TaskCreationOptions.RunContinuationsAsynchronously);
    private readonly NativeWebView _browser;
    private Uri? _origin;
    private bool _firstLoadCompleted;
    private string? _lastFailureReason;
    private NavigationFailureWindow? _failureWindow;

    /// <summary>
    /// 创建窗口骨架（供 XAML 加载器/设计器使用）。
    /// </summary>
    /// <remarks>实际启动请用 <see cref="MainWindow(Uri)"/>，否则不会导航到任何页面。</remarks>
    public MainWindow()
    {
        AvaloniaXamlLoader.Load(this);
        _browser = this.FindControl<NativeWebView>("Browser")
                   ?? throw new InvalidOperationException("主窗口缺少内嵌浏览器控件");

        _browser.EnvironmentRequested += OnEnvironmentRequested;
        _browser.NavigationCompleted += OnNavigationCompleted;
        _browser.NewWindowRequested += OnNewWindowRequested;
        _browser.ProcessTerminated += OnProcessTerminated;
    }

    /// <summary>
    /// 窗口显示后把尺寸收进当前显示器工作区。
    /// </summary>
    /// <remarks>
    /// XAML 里的宽高是逻辑像素，在高缩放（如 200%）的小屏上按原值开窗会超出屏幕，
    /// 用户只能看到窗口一角；这里在拿到平台窗口后按工作区上限收缩一次。
    /// </remarks>
    protected override void OnOpened(EventArgs e)
    {
        base.OnOpened(e);
        ClampToWorkingArea();
    }

    /// <summary>
    /// 把窗口尺寸收缩到当前显示器工作区内（只缩不放）。
    /// </summary>
    private void ClampToWorkingArea()
    {
        var screen = Screens.ScreenFromWindow(this) ?? Screens.Primary;
        if (screen is null || screen.Scaling <= 0)
        {
            return;
        }

        // 工作区按设备像素给出，换算成逻辑像素后留一点余量给窗口边框
        var maxWidth = screen.WorkingArea.Width / screen.Scaling - 24;
        var maxHeight = screen.WorkingArea.Height / screen.Scaling - 24;

        if (maxWidth > 0 && Width > maxWidth)
        {
            Width = maxWidth;
        }

        if (maxHeight > 0 && Height > maxHeight)
        {
            Height = maxHeight;
        }
    }

    /// <summary>
    /// 创建主窗口并开始加载本地服务页面。
    /// </summary>
    /// <param name="baseAddress">本地服务基地址，如 <c>https://127.0.0.1:18080</c>。</param>
    public MainWindow(Uri baseAddress)
        : this()
    {
        ArgumentNullException.ThrowIfNull(baseAddress);

        _origin = baseAddress;
        _browser.Source = baseAddress;
    }

    /// <summary>
    /// 首次导航的结果：true 表示加载成功，false 表示失败或浏览器进程退出。
    /// </summary>
    public Task<bool> FirstLoad => _firstLoad.Task;

    /// <summary>
    /// 配置浏览器运行环境：数据目录与开发者工具开关。
    /// </summary>
    private void OnEnvironmentRequested(object? sender, WebViewEnvironmentRequestedEventArgs e)
    {
        var dataDirectory = Path.Combine(AgentHome.Root, "webview");
        e.EnableDevTools = Debugger.IsAttached;

        switch (e)
        {
            case WindowsWebView2EnvironmentRequestedEventArgs windows:
                windows.UserDataFolder = dataDirectory;
                break;

            case GtkWebViewEnvironmentRequestedEventArgs gtk:
                gtk.BaseDataDirectory = dataDirectory;
                gtk.BaseCacheDirectory = Path.Combine(dataDirectory, "cache");
                break;

            case LinuxWpeWebViewEnvironmentRequestedEventArgs wpe:
                wpe.DataDirectory = dataDirectory;
                wpe.CacheDirectory = Path.Combine(dataDirectory, "cache");
                break;
        }
    }

    /// <summary>
    /// 记录导航结果：成功时清掉失败提示，失败时写明原因并弹出重试入口。
    /// </summary>
    private void OnNavigationCompleted(object? sender, WebViewNavigationCompletedEventArgs e)
    {
        if (e.IsSuccess)
        {
            _lastFailureReason = null;
            CloseFailurePrompt();
            Title = "LuBan Agent";
        }
        else
        {
            _lastFailureReason = DescribeFailureReason();
            Title = $"LuBan Agent（界面未加载：{_lastFailureReason}）";
            Logger.Warn($"内嵌浏览器导航失败：{e.Request} {_lastFailureReason}");

            // 首次加载失败时由 App 在关掉闪屏后再弹提示：闪屏置顶，会挡住这个窗口
            if (_firstLoadCompleted)
            {
                ShowFailurePrompt();
            }
        }

        CompleteFirstLoad(e.IsSuccess);
    }

    /// <summary>
    /// 首次加载失败、闪屏已关闭后弹出重试提示。
    /// </summary>
    /// <remarks>加载成功时什么也不做，避免闪屏关闭后闪出一个空提示。</remarks>
    public void PromptRetryIfLoadFailed()
    {
        if (_lastFailureReason is not null)
        {
            ShowFailurePrompt();
        }
    }

    /// <summary>
    /// 重新导航到入口地址，供失败提示里的「重试」使用。
    /// </summary>
    private void Reload()
    {
        try
        {
            if (_origin is null)
            {
                _browser.Refresh();
            }
            else
            {
                _browser.Navigate(_origin);
            }
        }
        catch (Exception ex)
        {
            // 浏览器内核不可用时 Navigate 会直接抛异常，把原因留在提示窗口里
            _lastFailureReason = $"重试失败：{ex.Message}";
            Title = $"LuBan Agent（界面未加载：{_lastFailureReason}）";
            _failureWindow?.SetReason(_lastFailureReason);
            Logger.Error("内嵌浏览器重试失败", ex);
        }
    }

    /// <summary>
    /// 弹出加载失败提示（同一时刻只保留一个）。
    /// </summary>
    private void ShowFailurePrompt()
    {
        if (_origin is null)
        {
            return;
        }

        if (_failureWindow is not null)
        {
            // 已有提示时只更新原因，避免连续失败叠出一堆窗口
            _failureWindow.SetReason(_lastFailureReason ?? "界面未能加载");
            return;
        }

        var window = new NavigationFailureWindow(_lastFailureReason ?? "界面未能加载", Reload);
        window.Closed += (_, _) => _failureWindow = null;
        _failureWindow = window;
        window.Show(this);
    }

    /// <summary>
    /// 页面恢复后关掉失败提示。
    /// </summary>
    private void CloseFailurePrompt()
    {
        var window = _failureWindow;
        _failureWindow = null;
        window?.Close();
    }

    /// <summary>
    /// 描述加载失败的原因，供标题栏与重试提示使用。
    /// </summary>
    /// <remarks>
    /// 导航失败既可能是浏览器内核缺失，也可能是本地服务没起来、端口被占用或证书不受信任；
    /// 事件只给出 <c>IsSuccess</c>，这里按平台给出都能对得上的说法，不把网络问题误报成内核缺失。
    /// </remarks>
    private string DescribeFailureReason()
    {
        var target = _origin?.ToString() ?? "入口地址";

        if (OperatingSystem.IsWindows())
        {
            var info = WebViewAdapterInfo.GetAdapterInfo(WebViewAdapterType.WebView2);
            if (!info.IsInstalled)
            {
                return $"未找到 WebView2 运行时（{info.UnavailableReason}）";
            }

            if (!string.IsNullOrWhiteSpace(info.UnavailableReason))
            {
                return info.UnavailableReason;
            }

            return $"无法打开 {target}（本地服务未就绪、端口被占用或证书不受信任）";
        }

        // 非 Windows 由系统组件承载页面，不能再报「缺少 WebView2」
        return OperatingSystem.IsMacOS()
            ? $"无法打开 {target}（本地服务未就绪，或系统 WKWebView 不可用）"
            : $"无法打开 {target}（本地服务未就绪，或缺少 WebKitGTK 4.1 / WPE WebKit）";
    }

    /// <summary>
    /// 新窗口请求：同源页面改在当前窗口打开，其余交给系统默认浏览器。
    /// </summary>
    private void OnNewWindowRequested(object? sender, WebViewNewWindowRequestedEventArgs e)
    {
        e.Handled = true;
        if (_origin is null || e.Request is not { IsAbsoluteUri: true } target)
        {
            return;
        }

        if (WebUiNavigation.IsSameOrigin(_origin, target))
        {
            _browser.Source = target;
            return;
        }

        WebUiNavigation.TryOpenInSystemBrowser(target);
    }

    /// <summary>
    /// 浏览器渲染进程退出：窗口会变成空白，先记录原因并给出重试入口。
    /// </summary>
    private void OnProcessTerminated(object? sender, WebViewProcessTerminatedEventArgs e)
    {
        _lastFailureReason = $"网页进程已退出（{e.Reason}）";
        Title = $"LuBan Agent（界面未加载：{_lastFailureReason}）";
        Logger.Error($"内嵌浏览器进程退出：{e.Reason}");

        if (_firstLoadCompleted)
        {
            ShowFailurePrompt();
        }

        CompleteFirstLoad(false);
    }

    private void CompleteFirstLoad(bool success)
    {
        if (_firstLoadCompleted)
        {
            return;
        }

        _firstLoadCompleted = true;
        _firstLoad.TrySetResult(success);
    }
}
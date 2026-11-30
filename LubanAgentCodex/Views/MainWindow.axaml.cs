/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentCodex.Views
*文件名： MainWindow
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
        KeyDown += OnKeyDown;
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
    /// 记录首次导航结果，供启动闪屏决定何时关闭。
    /// </summary>
    private void OnNavigationCompleted(object? sender, WebViewNavigationCompletedEventArgs e)
    {
        if (!e.IsSuccess && !_firstLoadCompleted)
        {
            // 加载失败通常是浏览器内核不可用（WebView2 未安装 / 无法创建），把原因带到标题栏便于用户自查
            Title = $"LuBan Agent（界面未加载：{DescribeAdapterState()}，按 F5 重试）";
            Logger.Warn($"内嵌浏览器首次导航失败：{e.Request} {DescribeAdapterState()}");
        }

        CompleteFirstLoad(e.IsSuccess);
    }

    /// <summary>
    /// F5 重新加载当前页面（首次加载失败时的重试入口）。
    /// </summary>
    private void OnKeyDown(object? sender, KeyEventArgs e)
    {
        if (e.Key != Key.F5)
        {
            return;
        }

        e.Handled = true;
        _browser.Refresh();
    }

    /// <summary>
    /// 描述当前浏览器内核的可用性，供失败提示使用。
    /// </summary>
    private static string DescribeAdapterState()
    {
        var info = WebViewAdapterInfo.GetAdapterInfo(WebViewAdapterType.WebView2);
        if (!info.IsInstalled)
        {
            return $"未找到 WebView2 运行时（{info.UnavailableReason}）";
        }

        return string.IsNullOrWhiteSpace(info.UnavailableReason)
            ? "浏览器内核异常"
            : info.UnavailableReason;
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
    /// 浏览器渲染进程退出：窗口会变成空白，先把首次加载判定收尾并在标题栏给出提示。
    /// </summary>
    private void OnProcessTerminated(object? sender, WebViewProcessTerminatedEventArgs e)
    {
        CompleteFirstLoad(false);
        Title = "LuBan Agent（网页进程已退出，请重新启动程序）";
        Logger.Error($"内嵌浏览器进程退出：{e.Reason}");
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
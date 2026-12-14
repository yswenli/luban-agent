/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCodex
*文件名：App.axaml
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/8/20
*描述：Avalonia 外壳应用：拉起或接管本地 Agent 服务，再用内嵌浏览器打开其 Web 界面
*
*****************************************************************************/

namespace LubanAgentCodex;

/// <summary>
/// Avalonia 应用程序：只做启动编排，界面本身由本地宿主托管。
/// </summary>
public class App : Application
{
    private AgentClientConnection? _connection;

    /// <summary>
    /// 初始化应用程序
    /// </summary>
    public override void Initialize()
    {
        AvaloniaXamlLoader.Load(this);

        // 注册 Avalonia UI 线程异常处理
        Dispatcher.UIThread.UnhandledException += OnUIThreadUnhandledException;
    }

    /// <summary>
    /// UI 线程未处理异常处理
    /// </summary>
    private void OnUIThreadUnhandledException(object? sender, DispatcherUnhandledExceptionEventArgs e)
    {
        Logger.Error("UIThread", e.Exception);
        e.Handled = true;
    }

    /// <summary>
    /// 框架初始化完成后的处理
    /// </summary>
    public override async void OnFrameworkInitializationCompleted()
    {
        if (ApplicationLifetime is IClassicDesktopStyleApplicationLifetime desktop)
        {
            // 连接释放与宿主生命周期无关：宿主常驻，壳退出只释放 HttpClient
            desktop.Exit += OnDesktopExit;

            // 1) 立即显示启动闪屏，居中展示启动图
            var splash = new SplashWindow();
            splash.Show();

            // 让闪屏有机会完成首帧渲染，再开始耗时初始化
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);

            try
            {
                // 2) 连接本地 Agent 服务：已有实例直接接管，没有才拉起子进程
                splash.SetStatus("正在连接本地 Agent 服务…");
                _connection = await AgentClientHostBuilder.ConnectAsync(new AgentClientOptions
                {
                    // 宿主按相对路径解析工作区等输入，两边同目录才一致
                    WorkingDirectory = Directory.GetCurrentDirectory(),
                    // 非 Windows 上宿主自签证书进不了系统信任链，内嵌浏览器只会显示证书错误；
                    // 壳拉起宿主时改用明文 HTTP，让本机回环地址可以正常打开
                    UseHttp = !OperatingSystem.IsWindows()
                });

                // 3) 内嵌浏览器打开宿主托管的 Web 界面（未登录时由页面自己显示登录页）
                splash.SetStatus("正在打开界面…");
                var mainWindow = new MainWindow(_connection.BaseAddress);
                desktop.MainWindow = mainWindow;
                mainWindow.Show();

                if (await WaitForFirstLoadAsync(mainWindow, TimeSpan.FromSeconds(30)))
                {
                    // 4) 页面已就绪：标记完成，短暂停留后关闭闪屏
                    splash.MarkReady();
                    await Task.Delay(400);
                    splash.Close();
                }
                else
                {
                    // 加载失败：闪屏置顶会挡住重试提示，先关闪屏再由主窗口弹「重试」
                    splash.Close();
                    mainWindow.PromptRetryIfLoadFailed();
                }
            }
            catch (Exception ex)
            {
                // 启动失败：记录日志，先给出可读错误窗口，再关闭闪屏，避免进程无窗口静默退出
                Logger.Error("Startup", ex);
                await DisconnectAsync();

                var errorWindow = new StartupErrorWindow(ex);
                desktop.MainWindow = errorWindow;
                errorWindow.Show();
                splash.Close();
            }
        }

        base.OnFrameworkInitializationCompleted();
    }

    /// <summary>
    /// 等待页面首次导航结束；超时按失败处理，避免闪屏一直挂着。
    /// </summary>
    private static async Task<bool> WaitForFirstLoadAsync(MainWindow window, TimeSpan timeout)
    {
        var completed = await Task.WhenAny(window.FirstLoad, Task.Delay(timeout)).ConfigureAwait(true);
        return completed == window.FirstLoad && await window.FirstLoad.ConfigureAwait(true);
    }

    /// <summary>
    /// 退出钩子：释放到 Agent 服务的连接（宿主继续常驻，用 <c>LubanAgentWebHost --stop</c> 停止）。
    /// </summary>
    private void OnDesktopExit(object? sender, ControlledApplicationLifetimeExitEventArgs e)
    {
        try
        {
            _connection?.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
        catch (Exception ex)
        {
            Logger.Warn($"释放 Agent 服务连接失败：{ex.Message}");
        }
        finally
        {
            _connection = null;
        }
    }

    private async Task DisconnectAsync()
    {
        if (_connection is null)
        {
            return;
        }

        try
        {
            await _connection.DisposeAsync();
        }
        catch (Exception ex)
        {
            Logger.Warn($"释放 Agent 服务连接失败：{ex.Message}");
        }
        finally
        {
            _connection = null;
        }
    }
}
/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCodex.Views
*文件名：StartupErrorWindow
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：启动失败时的兜底窗口（纯代码，不依赖 XAML）
*
*****************************************************************************/

namespace LubanAgentCodex.Views;

/// <summary>
/// 启动失败提示窗口。
/// </summary>
/// <remarks>
/// 启动链路失败时闪屏关掉就没有窗口了，进程会直接退出；这里给一个可读的错误窗口，
/// 让用户能看到原因并复制完整异常，而不是只留下一瞬闪过的启动图。
/// </remarks>
public sealed class StartupErrorWindow : Window
{
    /// <summary>创建提示窗口。</summary>
    /// <param name="error">导致启动失败的异常。</param>
    public StartupErrorWindow(Exception error)
    {
        ArgumentNullException.ThrowIfNull(error);

        Title = "LuBan Agent 启动失败";
        Width = 640;
        Height = 460;
        MinWidth = 480;
        MinHeight = 320;
        WindowStartupLocation = WindowStartupLocation.CenterScreen;
        Background = new SolidColorBrush(Color.Parse("#0B1220"));

        var textBrush = new SolidColorBrush(Color.Parse("#D6E4F5"));
        var hintBrush = new SolidColorBrush(Color.Parse("#8FA3BF"));

        var header = new StackPanel
        {
            Spacing = 8,
            Children =
            {
                new TextBlock
                {
                    Text = "无法启动 LuBan Agent",
                    FontSize = 18,
                    FontWeight = FontWeight.SemiBold,
                    Foreground = Brushes.White
                },
                new TextBlock
                {
                    Text = error.Message,
                    TextWrapping = TextWrapping.Wrap,
                    Foreground = textBrush
                },
                new TextBlock
                {
                    Text = "常见原因：本地服务端口被占用；宿主未能拉起"
                           + "（可在终端执行 LubanAgentWebHost --token 查看入口状态）。",
                    TextWrapping = TextWrapping.Wrap,
                    FontSize = 12,
                    Foreground = hintBrush
                }
            }
        };

        var details = new TextBox
        {
            Text = error.ToString(),
            IsReadOnly = true,
            AcceptsReturn = true,
            TextWrapping = TextWrapping.Wrap,
            FontSize = 12,
            Background = new SolidColorBrush(Color.Parse("#111A2B")),
            Foreground = hintBrush
        };

        var closeButton = new Button
        {
            Content = "关闭",
            HorizontalAlignment = Avalonia.Layout.HorizontalAlignment.Right,
            Padding = new Thickness(20, 6)
        };
        closeButton.Click += (_, _) => Close();

        var grid = new Grid
        {
            RowDefinitions = new RowDefinitions("Auto,*,Auto"),
            RowSpacing = 12
        };
        Grid.SetRow(header, 0);
        Grid.SetRow(details, 1);
        Grid.SetRow(closeButton, 2);
        grid.Children.Add(header);
        grid.Children.Add(details);
        grid.Children.Add(closeButton);

        Content = new Border { Padding = new Thickness(24), Child = grid };
    }
}
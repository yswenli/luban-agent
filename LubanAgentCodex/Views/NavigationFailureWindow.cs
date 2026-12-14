/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCodex.Views
*文件名：NavigationFailureWindow
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：网页加载失败时的重试提示窗口（纯代码，不依赖 XAML）
*
*****************************************************************************/

namespace LubanAgentCodex.Views;

/// <summary>
/// 网页加载失败提示窗口：说明原因并提供重试入口。
/// </summary>
/// <remarks>
/// 内嵌浏览器是原生子窗口，键盘焦点在网页里，窗口级的 F5 收不到按键，
/// 所以失败后必须有一个可点击的入口，否则用户只能重启程序。
/// </remarks>
public sealed class NavigationFailureWindow : Window
{
    private readonly TextBlock _reasonText;

    /// <summary>创建提示窗口。</summary>
    /// <param name="reason">加载失败的原因。</param>
    /// <param name="retry">点击「重试」时执行的动作。</param>
    public NavigationFailureWindow(string reason, Action retry)
    {
        ArgumentNullException.ThrowIfNull(retry);

        Title = "LuBan Agent";
        Width = 520;
        Height = 290;
        MinWidth = 420;
        MinHeight = 240;
        CanResize = false;
        ShowInTaskbar = false;
        WindowStartupLocation = WindowStartupLocation.CenterOwner;
        Background = new SolidColorBrush(Color.Parse("#0B1220"));

        var textBrush = new SolidColorBrush(Color.Parse("#D6E4F5"));
        var hintBrush = new SolidColorBrush(Color.Parse("#8FA3BF"));

        var header = new TextBlock
        {
            Text = "界面未能加载",
            FontSize = 18,
            FontWeight = FontWeight.SemiBold,
            Foreground = Brushes.White
        };

        _reasonText = new TextBlock
        {
            Text = reason,
            TextWrapping = TextWrapping.Wrap,
            Foreground = textBrush
        };

        var hint = new TextBlock
        {
            Text = "点「重试」重新加载；仍失败时在终端执行 LubanAgentWebHost --token，"
                   + "确认本地服务正在运行。重试成功后本窗口会自动关闭。",
            TextWrapping = TextWrapping.Wrap,
            FontSize = 12,
            Foreground = hintBrush
        };

        var retryButton = new Button
        {
            Content = "重试",
            Padding = new Thickness(20, 6),
            IsDefault = true
        };
        retryButton.Click += (_, _) => retry();

        var closeButton = new Button
        {
            Content = "关闭",
            Padding = new Thickness(20, 6)
        };
        closeButton.Click += (_, _) => Close();

        var buttons = new StackPanel
        {
            Orientation = Avalonia.Layout.Orientation.Horizontal,
            HorizontalAlignment = Avalonia.Layout.HorizontalAlignment.Right,
            Spacing = 8,
            Children = { retryButton, closeButton }
        };

        var body = new StackPanel
        {
            Spacing = 12,
            Children = { header, _reasonText, hint }
        };

        var grid = new Grid
        {
            RowDefinitions = new RowDefinitions("*,Auto"),
            RowSpacing = 16
        };
        Grid.SetRow(body, 0);
        Grid.SetRow(buttons, 1);
        grid.Children.Add(body);
        grid.Children.Add(buttons);

        Content = new Border { Padding = new Thickness(24), Child = grid };
    }

    /// <summary>重试后仍有失败时，更新窗口里显示的原因。</summary>
    /// <param name="reason">新的失败原因。</param>
    public void SetReason(string reason) => _reasonText.Text = reason;
}